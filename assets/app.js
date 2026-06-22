(() => {
  "use strict";
  const data = window.DASHBOARD_DATA;
  const fmt = new Intl.NumberFormat("vi-VN");
  const money = value => `${fmt.format(Math.round(value || 0))}đ`;
  const compactMoney = value => {
    const abs = Math.abs(value || 0);
    const sign = value < 0 ? "-" : "";
    if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toLocaleString("vi-VN",{maximumFractionDigits:2})} triệu`;
    if (abs >= 1_000) return `${sign}${(abs / 1_000).toLocaleString("vi-VN",{maximumFractionDigits:1})} nghìn`;
    return `${sign}${fmt.format(abs)}đ`;
  };
  const dateVN = iso => {
    const [y,m,d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };
  const el = id => document.getElementById(id);
  const escapeHtml = text => String(text ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));

  function hydrateSummary() {
    const s = data.summary;
    el("heroBenefit").textContent = money(s.netBenefit);
    el("heroOrders").textContent = fmt.format(s.totalOrders);
    el("heroUnits").textContent = fmt.format(s.totalUnits);
    el("heroCompletion").textContent = `${s.completionRate}%`;
    el("benefitPerOrder").textContent = money(s.avgBenefitPerOrder);
    el("kpiTotalOrders").textContent = fmt.format(s.totalOrders);
    el("kpiStatusBreakdown").textContent = `${s.completedOrders} hoàn thành · ${s.cancelledOrders} hủy`;
    el("kpiGrossFbs").textContent = money(s.grossFbs);
    el("kpiInfraRefund").textContent = money(s.infraRefund);
    el("kpiNetFbs").textContent = money(s.netFbs);
    el("kpiSelfPack").textContent = money(s.selfPack);
    el("kpiNetBenefit").textContent = money(s.netBenefit);
    el("completionBadge").textContent = `${s.completionRate}% hoàn thành`;
    el("donutTotal").textContent = fmt.format(s.totalOrders);
    el("failedDeliveryOrders").textContent = `${s.failedDeliveryCancelledOrders} đơn`;
    el("returnedOrders").textContent = `${s.returnedOrders} đơn`;
    el("qualifyingLossOrders").textContent = `${s.qualifyingLossOrders} đơn`;
    el("avoidedLoss").textContent = money(s.avoidedLoss);

    const ratio = Math.min(100, Math.max(0, s.netBenefit / s.selfScenario * 100));
    el("benefitRing").style.background = `conic-gradient(#55d7a7 0 ${ratio}%, rgba(255,255,255,.14) ${ratio}% 100%)`;
  }

  function renderCostBars() {
    const s = data.summary;
    const rows = [
      { label:"FBS gross", sub:"Trước hoàn phí", value:s.grossFbs, cls:"blue" },
      { label:"FBS ròng", sub:"Sau hoàn hạ tầng", value:s.netFbs, cls:"green" },
      { label:"Shop tự đóng", sub:"Chỉ phí bao bì", value:s.selfPack, cls:"slate" },
      { label:"Shop + thiệt hại", sub:"Chỉ hủy giao thất bại + trả/hoàn", value:s.selfScenario, cls:"orange" }
    ];
    const max = Math.max(...rows.map(r => r.value));
    el("costBars").innerHTML = rows.map(r => `
      <div class="cost-row">
        <div class="cost-label"><strong>${r.label}</strong><span>${r.sub}</span></div>
        <div class="bar-track"><div class="bar-fill ${r.cls}" style="width:${Math.max(1,r.value/max*100)}%"></div></div>
        <div class="cost-value">${money(r.value)}</div>
      </div>`).join("");
    el("costInsight").innerHTML = `Sau hoàn phí hạ tầng, FBS thấp hơn chi phí tự đóng <b>${money(s.savingAfterInfra)}</b>. Chỉ <b>${s.qualifyingLossOrders} đơn</b> đủ điều kiện tính 18.900đ, tạo khoản tránh thiệt hại <b>${money(s.avoidedLoss)}</b> và tổng lợi ích ròng <b>${money(s.netBenefit)}</b>.`;
  }

  function renderStatusDonut() {
    const s = data.summary;
    const completed = s.completedOrders / s.totalOrders * 100;
    const cancelled = s.cancelledOrders / s.totalOrders * 100;
    el("statusDonut").style.background = `conic-gradient(#0f9d72 0 ${completed}%, #dc4c64 ${completed}% ${completed+cancelled}%, #efb24d ${completed+cancelled}% 100%)`;
    const statuses = [
      ["Hoàn thành", s.completedOrders, "#0f9d72"],
      ["Đã hủy", s.cancelledOrders, "#dc4c64"],
      ["Có trả/hoàn*", s.returnedOrders, "#efb24d"]
    ];
    el("statusLegend").innerHTML = statuses.map(([name,value,color]) => `
      <div class="legend-item">
        <span class="legend-dot" style="background:${color}"></span>
        <span>${name}</span>
        <strong>${fmt.format(value)}</strong>
      </div>`).join("") + `<small style="color:var(--muted)">* Trả/hoàn là tập con của đơn hoàn thành.</small>`;
  }

  const tooltip = el("chartTooltip");
  function showTooltip(evt, html) {
    tooltip.innerHTML = html;
    tooltip.style.left = `${evt.clientX}px`;
    tooltip.style.top = `${evt.clientY}px`;
    tooltip.classList.add("show");
  }
  function hideTooltip(){ tooltip.classList.remove("show"); }

  let dailyMetric = "benefit";
  const metricMap = {
    benefit: { label:"Lợi ích FBS", format:money, color:"#2457d6" },
    orders: { label:"Số đơn", format:v=>`${fmt.format(v)} đơn`, color:"#7657d8" },
    netFbs: { label:"Chi phí FBS ròng", format:money, color:"#0f9d72" }
  };

  function renderDailyChart(metric = dailyMetric) {
    dailyMetric = metric;
    const target = el("dailyChart");
    const rows = data.daily;
    const W = 1120, H = 320, pad = {l:62,r:20,t:20,b:42};
    const values = rows.map(r => metric === "orders" ? r.totalOrders : r[metric]);
    let min = Math.min(...values, 0), max = Math.max(...values, 0);
    if (min === max) max = min + 1;
    const spread = max - min;
    min -= spread * .08; max += spread * .08;
    const x = i => pad.l + i * ((W-pad.l-pad.r)/(rows.length-1));
    const y = v => pad.t + (max-v)/(max-min)*(H-pad.t-pad.b);
    const points = rows.map((r,i)=>`${x(i)},${y(values[i])}`).join(" ");
    const area = `${pad.l},${y(0)} ${points} ${x(rows.length-1)},${y(0)}`;
    const ticks = 5;
    let grid = "", labels = "";
    for(let i=0;i<=ticks;i++){
      const v = min + (max-min)*(ticks-i)/ticks;
      const yy = pad.t + i*(H-pad.t-pad.b)/ticks;
      grid += `<line x1="${pad.l}" y1="${yy}" x2="${W-pad.r}" y2="${yy}" class="grid-line"/>`;
      labels += `<text x="${pad.l-10}" y="${yy+3}" text-anchor="end" class="axis-label">${metric==="orders"?Math.round(v):compactMoney(v)}</text>`;
    }
    const xLabels = rows.map((r,i) => i%5===0 || i===rows.length-1 ? `<text x="${x(i)}" y="${H-14}" text-anchor="middle" class="axis-label">${r.date.slice(8,10)}/05</text>` : "").join("");
    const zeroLine = min < 0 && max > 0 ? `<line x1="${pad.l}" y1="${y(0)}" x2="${W-pad.r}" y2="${y(0)}" class="chart-zero"/>` : "";
    const dots = rows.map((r,i)=>`<circle class="chart-dot" data-index="${i}" cx="${x(i)}" cy="${y(values[i])}" r="4.5"/>`).join("");
    target.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${metricMap[metric].label}">
        <defs><linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${metricMap[metric].color}" stop-opacity=".45"/><stop offset="100%" stop-color="${metricMap[metric].color}" stop-opacity="0"/></linearGradient></defs>
        ${grid}${labels}${zeroLine}
        <polygon points="${area}" class="chart-area"/>
        <polyline points="${points}" class="chart-line" style="stroke:${metricMap[metric].color}"/>
        ${dots}${xLabels}
      </svg>`;
    target.querySelectorAll(".chart-dot").forEach(dot => {
      dot.style.stroke = metricMap[metric].color;
      dot.addEventListener("mousemove", evt => {
        const r = rows[Number(dot.dataset.index)];
        const value = metric==="orders" ? r.totalOrders : r[metric];
        showTooltip(evt, `<b>${dateVN(r.date)}</b><br>${metricMap[metric].label}: ${metricMap[metric].format(value)}<br>Hoàn thành: ${r.completed} · Hủy giao thất bại: ${r.failedDeliveryCancelled} · Trả/hoàn: ${r.returned}`);
      });
      dot.addEventListener("mouseleave", hideTooltip);
    });
  }

  function renderGroups() {
    el("groupCards").innerHTML = data.groups.map(g => `
      <div class="group-card">
        <div class="group-card-top">
          <div><h4>${escapeHtml(g.group)}</h4><span class="order-count">${g.orders} đơn · ${g.units} sản phẩm</span></div>
          <div class="group-benefit ${g.benefit<0?"negative":""}">${g.benefit>=0?"+":""}${money(g.benefit)}</div>
        </div>
        <div class="mini-stats">
          <div><span>FBS ròng</span><strong>${money(g.netFbs)}</strong></div>
          <div><span>Tự đóng + rủi ro</span><strong>${money(g.selfScenario)}</strong></div>
          <div><span>Hủy giao thất bại / trả</span><strong>${g.failedDeliveryCancelled} / ${g.returned}</strong></div>
        </div>
      </div>`).join("");
  }

  function renderProducts() {
    const rows = data.products.slice(0,8);
    const max = Math.max(...rows.map(r=>r.completedUnits));
    el("productBars").innerHTML = rows.map(r=>`
      <div class="hbar-row" title="${escapeHtml(r.name)}">
        <div class="hbar-label">${escapeHtml(r.shortName)}</div>
        <div class="hbar-track"><div class="hbar-fill" style="width:${r.completedUnits/max*100}%"></div></div>
        <div class="hbar-value">${r.completedUnits}</div>
      </div>`).join("");
  }

  function renderParameters() {
    el("parameterGrid").innerHTML = data.parameters.map(p=>`
      <div class="parameter-item">
        <span>${escapeHtml(p.name)}</span>
        <strong>${money(p.value)}</strong>
        <small>${escapeHtml(p.unit)}${p.note?` · ${escapeHtml(p.note)}`:""}</small>
      </div>`).join("");
    el("rulesList").innerHTML = data.rules.map(r=>`<li>${escapeHtml(r)}</li>`).join("");
    el("feeTableBody").innerHTML = data.feeTable.map(r=>`
      <tr class="${["S","L"].includes(r.size)?"selected-fee":""}">
        <td><strong>${r.size}</strong>${["S","L"].includes(r.size)?' <span class="badge success">Sử dụng</span>':""}</td>
        <td class="align-right">${money(r.bagFirst)}</td>
        <td class="align-right">${money(r.bagNext)}</td>
        <td class="align-right">${money(r.boxFirst)}</td>
        <td class="align-right">${money(r.boxNext)}</td>
      </tr>`).join("");
  }

  function renderSources() {
    el("sourceCards").innerHTML = data.meta.sources.map((s,i)=>`
      <article class="source-card">
        <div class="file-icon">${i===1?"ODS":"XLS"}</div>
        <strong>${escapeHtml(s.file)}</strong>
        <p>${escapeHtml(s.description)}</p>
        <a href="data/source_files/${encodeURIComponent(s.file)}" download>Tải file nguồn →</a>
      </article>`).join("");
  }

  let filteredOrders = [...data.orders];
  let page = 1;
  let pageSize = 25;
  let sortKey = "dateTime";
  let sortDir = "asc";

  function statusClass(o) {
    return o.cancelled ? "cancelled" : "completed";
  }
  function statusLabel(o) {
    return o.cancelled ? "Đã hủy" : "Hoàn thành";
  }
  function applyFilters() {
    const q = el("searchInput").value.trim().toLowerCase();
    const status = el("statusFilter").value;
    const group = el("groupFilter").value;
    const from = el("dateFrom").value;
    const to = el("dateTo").value;
    filteredOrders = data.orders.filter(o => {
      const queryOk = !q || o.orderId.toLowerCase().includes(q) || o.productSearch.includes(q);
      const statusOk = status==="all" || (status==="completed"&&o.completed) || (status==="cancelled"&&o.cancelled) || (status==="returned"&&o.returned) || (status==="lossEligible"&&o.qualifyingLoss);
      const groupOk = group==="all" || o.group===group;
      const dateOk = (!from || o.date>=from) && (!to || o.date<=to);
      return queryOk && statusOk && groupOk && dateOk;
    });
    sortOrders();
    page = 1;
    renderTable();
  }
  function sortOrders() {
    filteredOrders.sort((a,b)=>{
      const av=a[sortKey], bv=b[sortKey];
      if(av===bv) return 0;
      const result = av > bv ? 1 : -1;
      return sortDir==="asc" ? result : -result;
    });
  }
  function renderTable() {
    const pages = Math.max(1, Math.ceil(filteredOrders.length/pageSize));
    if(page>pages) page=pages;
    const start=(page-1)*pageSize;
    const rows=filteredOrders.slice(start,start+pageSize);
    el("ordersBody").innerHTML = rows.length ? rows.map(o=>`
      <tr>
        <td>${dateVN(o.date)}<br><span style="color:var(--muted)">${o.dateTime.slice(11)}</span></td>
        <td><strong>${escapeHtml(o.orderId)}</strong></td>
        <td><span class="status-chip ${statusClass(o)} ${o.returned?"returned":""}">${statusLabel(o)}${o.returned?" · Trả/hoàn":""}</span></td>
        <td><span class="group-chip">${escapeHtml(o.group)}</span></td>
        <td class="align-right">${o.totalQty}</td>
        <td class="align-right">${money(o.grossFbs)}</td>
        <td class="align-right">${money(o.netFbs)}</td>
        <td class="align-right">${money(o.selfScenario)}</td>
        <td class="align-right ${o.benefit>=0?"money-positive":"money-negative"}">${o.benefit>=0?"+":""}${money(o.benefit)}</td>
        <td><button class="row-action" data-order="${escapeHtml(o.orderId)}">Xem</button></td>
      </tr>`).join("") : `<tr><td colspan="10" style="text-align:center;padding:34px;color:var(--muted)">Không có đơn phù hợp bộ lọc.</td></tr>`;
    el("resultCount").textContent = `${fmt.format(filteredOrders.length)} đơn`;
    el("pageInfo").textContent = `Trang ${page}/${pages} · Dòng ${filteredOrders.length?start+1:0}–${Math.min(start+pageSize,filteredOrders.length)}`;
    el("prevPage").disabled = page<=1;
    el("nextPage").disabled = page>=pages;
    document.querySelectorAll(".row-action").forEach(btn=>btn.addEventListener("click",()=>openOrder(btn.dataset.order)));
  }

  function openOrder(orderId) {
    const o = data.orders.find(x=>x.orderId===orderId);
    if(!o) return;
    el("modalTitle").textContent = o.orderId;
    const metrics = [
      ["Ngày đặt",o.dateTime],["Trạng thái",statusLabel(o)+(o.returned?" · Có trả/hoàn":"")],
      ["Lý do hủy",o.cancelReason||"—"],["Chịu phí 18.900đ",o.qualifyingLoss?"Có":"Không"],
      ["Nhóm đơn",o.group],["Số sản phẩm",o.totalQty],
      ["Phí FBS gross",money(o.grossFbs)],["Hoàn hạ tầng",money(o.infraRefund)],
      ["Chi phí FBS ròng",money(o.netFbs)],["Lợi ích FBS",(o.benefit>=0?"+":"")+money(o.benefit)]
    ];
    el("modalContent").innerHTML = `
      <div class="modal-grid">${metrics.map(([a,b])=>`<div class="modal-metric"><span>${a}</span><strong>${escapeHtml(b)}</strong></div>`).join("")}</div>
      <h4>Sản phẩm trong đơn</h4>
      <div class="item-list">${o.items.map(item=>`
        <div class="item-row">
          <div><strong>${escapeHtml(item.name)}</strong><span>SKU: ${escapeHtml(item.sku)} · Phân loại: ${escapeHtml(item.variant)}${item.returnedQuantity?` · Hoàn: ${item.returnedQuantity}`:""}</span></div>
          <div class="qty">×${item.quantity}</div>
        </div>`).join("") || "<p>Không có chi tiết sản phẩm.</p>"}</div>
      ${o.note?`<div class="source-note"><b>Ghi chú:</b> ${escapeHtml(o.note)}</div>`:""}`;
    el("orderModal").classList.add("open");
    el("orderModal").setAttribute("aria-hidden","false");
  }
  function closeModal() {
    el("orderModal").classList.remove("open");
    el("orderModal").setAttribute("aria-hidden","true");
  }

  function csvCell(v) {
    const s=String(v??"").replace(/"/g,'""');
    return `"${s}"`;
  }
  function downloadCsv(filename, rows) {
    const csv="\uFEFF"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n");
    const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;a.download=filename;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),500);
  }
  function exportFiltered() {
    const rows=[["Ngày đặt","Mã đơn","Trạng thái","Lý do hủy","Trả/hoàn","Hủy giao thất bại","Chịu phí 18.900đ","Nhóm","SL Size S","SL Size L","Tổng SP","FBS gross","Hoàn hạ tầng","FBS ròng","Tự đóng","Thiệt hại tránh được","Kịch bản tự đóng","Lợi ích FBS"]];
    filteredOrders.forEach(o=>rows.push([o.dateTime,o.orderId,statusLabel(o),o.cancelReason,o.returned?"Có":"Không",o.failedDeliveryCancel?"Có":"Không",o.qualifyingLoss?"Có":"Không",o.group,o.qtyS,o.qtyL,o.totalQty,o.grossFbs,o.infraRefund,o.netFbs,o.selfPack,o.avoidedLoss,o.selfScenario,o.benefit]));
    downloadCsv("don_hang_fbs_da_loc_thang_05_2026.csv",rows);
  }
  function exportSummary() {
    const s=data.summary;
    downloadCsv("tom_tat_fbs_thang_05_2026.csv",[
      ["Chỉ số","Giá trị"],
      ["Tổng đơn FBS",s.totalOrders],["Đơn hoàn thành",s.completedOrders],["Tổng đơn hủy",s.cancelledOrders],["Hủy do giao hàng thất bại",s.failedDeliveryCancelledOrders],["Đơn hủy không đủ điều kiện",s.nonQualifyingCancelledOrders],["Đơn trả/hoàn",s.returnedOrders],["Đơn chịu phí 18.900đ",s.qualifyingLossOrders],
      ["Tổng sản phẩm",s.totalUnits],["Phí FBS gross",s.grossFbs],["Hoàn phí hạ tầng",s.infraRefund],["Chi phí FBS ròng",s.netFbs],
      ["Chi phí tự đóng",s.selfPack],["Khoản tránh thiệt hại",s.avoidedLoss],["Chi phí kịch bản tự đóng",s.selfScenario],["Lợi ích ròng FBS",s.netBenefit]
    ]);
  }

  function bindEvents() {
    document.querySelectorAll(".chart-toggle button").forEach(btn=>btn.addEventListener("click",()=>{
      document.querySelectorAll(".chart-toggle button").forEach(x=>x.classList.remove("active"));
      btn.classList.add("active"); renderDailyChart(btn.dataset.metric);
    }));
    ["searchInput","statusFilter","groupFilter","dateFrom","dateTo"].forEach(id=>{
      el(id).addEventListener(id==="searchInput"?"input":"change",applyFilters);
    });
    el("resetFilters").addEventListener("click",()=>{
      el("searchInput").value="";el("statusFilter").value="all";el("groupFilter").value="all";
      el("dateFrom").value="2026-05-01";el("dateTo").value="2026-05-31";applyFilters();
    });
    el("pageSize").addEventListener("change",()=>{pageSize=Number(el("pageSize").value);page=1;renderTable();});
    el("prevPage").addEventListener("click",()=>{if(page>1){page--;renderTable();}});
    el("nextPage").addEventListener("click",()=>{const pages=Math.ceil(filteredOrders.length/pageSize);if(page<pages){page++;renderTable();}});
    document.querySelectorAll("th[data-sort]").forEach(th=>th.addEventListener("click",()=>{
      const key=th.dataset.sort;
      if(sortKey===key) sortDir=sortDir==="asc"?"desc":"asc"; else {sortKey=key;sortDir="asc";}
      sortOrders();page=1;renderTable();
    }));
    el("exportFiltered").addEventListener("click",exportFiltered);
    el("exportSummary").addEventListener("click",exportSummary);
    el("closeModal").addEventListener("click",closeModal);
    el("orderModal").addEventListener("click",e=>{if(e.target===el("orderModal"))closeModal();});
    document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
    el("menuButton").addEventListener("click",()=>el("sidebar").classList.toggle("open"));
    document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>el("sidebar").classList.remove("open")));
    el("themeToggle").addEventListener("click",()=>{
      const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
      document.documentElement.dataset.theme=next;
      try { localStorage.setItem("fbs-theme",next); } catch (_) {}
      renderDailyChart(dailyMetric);
    });
    window.addEventListener("resize",()=>renderDailyChart(dailyMetric));
  }

  function init() {
    let theme = null;
    try { theme = localStorage.getItem("fbs-theme"); } catch (_) {}
    if(theme) document.documentElement.dataset.theme=theme;
    hydrateSummary();
    renderCostBars();
    renderStatusDonut();
    renderDailyChart();
    renderGroups();
    renderProducts();
    renderParameters();
    renderSources();
    applyFilters();
    bindEvents();
  }
  init();
})();
