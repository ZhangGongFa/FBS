(() => {
  "use strict";
  const all = window.ALL_ORDERS_DATA;
  if (!all) return;

  const fmt = new Intl.NumberFormat("vi-VN");
  const money = value => `${fmt.format(Math.round(Number(value) || 0))}đ`;
  const compactMoney = value => {
    const n = Number(value) || 0;
    const abs = Math.abs(n);
    const sign = n < 0 ? "-" : "";
    if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toLocaleString("vi-VN", {maximumFractionDigits: 2})} tỷ`;
    if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toLocaleString("vi-VN", {maximumFractionDigits: 2})} triệu`;
    if (abs >= 1_000) return `${sign}${(abs / 1_000).toLocaleString("vi-VN", {maximumFractionDigits: 1})} nghìn`;
    return `${sign}${fmt.format(abs)}đ`;
  };
  const percent = value => `${Number(value || 0).toLocaleString("vi-VN", {maximumFractionDigits: 2})}%`;
  const dateVN = iso => {
    if (!iso) return "—";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };
  const el = id => document.getElementById(id);
  const escapeHtml = text => String(text ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
  const signed = (value, formatter = v => fmt.format(v)) => `${value > 0 ? "+" : ""}${formatter(value)}`;

  function setView(view) {
    const isFbs = view === "fbs";
    el("fbsView").hidden = !isFbs;
    el("allOrdersView").hidden = isFbs;
    el("tabFbs").classList.toggle("active", isFbs);
    el("tabAllOrders").classList.toggle("active", !isFbs);
    el("tabFbs").setAttribute("aria-selected", String(isFbs));
    el("tabAllOrders").setAttribute("aria-selected", String(!isFbs));
    el("fbsSideNav").classList.toggle("hidden", !isFbs);
    el("allSideNav").classList.toggle("hidden", isFbs);
    el("exportSummary").classList.toggle("hidden", !isFbs);
    el("exportAllSummary").classList.toggle("hidden", isFbs);
    el("topbarEyebrow").textContent = isFbs ? "Báo cáo vận hành & chi phí" : "Báo cáo bán hàng & hiệu quả vận hành";
    el("topbarTitle").textContent = isFbs ? "Dashboard FBS tháng 05/2026 - Cập nhật" : "Tổng thể tất cả đơn hàng tháng 05/2026";
    el("sidebarScopeDesc").textContent = isFbs ? "Chỉ lấy đơn có “Shopee xử lý” = Yes." : "Bao gồm toàn bộ đơn FBS và đơn hàng thường.";
    document.title = isFbs ? "Dashboard FBS tháng 05/2026 - Cập nhật" : "Tổng thể đơn hàng Shopee tháng 05/2026";
    window.scrollTo({top: 0, behavior: "smooth"});
    if (!isFbs) setTimeout(() => renderAllDailyChart(allDailyMetric), 30);
  }

  function hydrateAllSummary() {
    const s = all.summary;
    const fbs = all.comparison.find(x => x.channel === "FBS");
    const regular = all.comparison.find(x => x.channel === "Đơn thường");
    el("allHeroGmv").textContent = money(s.gmv);
    el("allHeroOrders").textContent = fmt.format(s.orders);
    el("allHeroUnits").textContent = fmt.format(s.units);
    el("allHeroCompletion").textContent = percent(s.completionRate);
    el("allHeroAov").textContent = compactMoney(s.aov);
    el("allKpiOrders").textContent = fmt.format(s.orders);
    el("allKpiOrderMix").textContent = `${fbs.orders} FBS · ${regular.orders} đơn thường`;
    el("allKpiCompleted").textContent = fmt.format(s.completed);
    el("allKpiCompletionRate").textContent = `${percent(s.completionRate)} tổng đơn`;
    el("allKpiUnits").textContent = fmt.format(s.units);
    el("allKpiGmv").textContent = money(s.gmv);
    el("allKpiAov").textContent = money(s.aov);
    el("allKpiFees").textContent = money(s.platformFees);
    el("allKpiFeeRate").textContent = `${percent(s.feeRate)} trên giá gốc sau KM người bán`;
    el("allCompletionBadge").textContent = `${percent(s.completionRate)} hoàn thành`;
    el("allDonutTotal").textContent = fmt.format(s.orders);
    el("allCancelledOrders").textContent = `${s.cancelled} đơn`;
    el("allReturnedOrders").textContent = `${s.returned} đơn`;
    el("allUnitsPerOrder").textContent = s.unitsPerOrder.toLocaleString("vi-VN", {maximumFractionDigits: 2});
    el("allDeliveryDays").textContent = s.avgDeliveryDays == null ? "—" : `${s.avgDeliveryDays.toLocaleString("vi-VN", {maximumFractionDigits: 2})} ngày`;
    const ratio = Math.max(0, Math.min(100, s.completionRate));
    el("allCompletionRing").style.background = `conic-gradient(#85f0c7 0 ${ratio}%, rgba(255,255,255,.14) ${ratio}% 100%)`;
  }

  function renderChannelComparison() {
    const fbs = all.comparison.find(x => x.channel === "FBS");
    const regular = all.comparison.find(x => x.channel === "Đơn thường");
    el("channelCards").innerHTML = [fbs, regular].map(x => `
      <div class="channel-card ${x.channel === "FBS" ? "fbs" : "regular"}">
        <div class="channel-card-head"><h4>${x.channel}</h4><span>${x.orders} đơn</span></div>
        <div class="channel-card-value">${money(x.gmv)}</div>
        <div class="channel-card-meta">${x.completed} hoàn thành · AOV ${money(x.aov)} · ${x.units} sản phẩm</div>
      </div>`).join("");

    const rows = [
      {label:"Tổng đơn", a:fbs.orders, b:regular.orders, fmt:v=>fmt.format(v)},
      {label:"Tỷ lệ hoàn thành", a:fbs.completionRate, b:regular.completionRate, fmt:percent, decimals:true},
      {label:"Giá trị đơn hoàn thành", a:fbs.gmv, b:regular.gmv, fmt:money},
      {label:"Giá trị trung bình đơn", a:fbs.aov, b:regular.aov, fmt:money},
      {label:"Sản phẩm / đơn", a:fbs.unitsPerOrder, b:regular.unitsPerOrder, fmt:v=>Number(v).toLocaleString("vi-VN",{maximumFractionDigits:2})},
      {label:"Tỷ lệ trả/hoàn", a:fbs.returnRate, b:regular.returnRate, fmt:percent, decimals:true},
      {label:"Phí sàn / (giá gốc − KM người bán)", a:fbs.feeRate, b:regular.feeRate, fmt:percent, decimals:true},
      {label:"Thời gian hoàn thành TB", a:fbs.avgDeliveryDays, b:regular.avgDeliveryDays, fmt:v=>v == null ? "—" : `${Number(v).toLocaleString("vi-VN",{maximumFractionDigits:2})} ngày`, decimals:true}
    ];
    el("channelComparisonBody").innerHTML = rows.map(r => {
      const diff = Number(r.a || 0) - Number(r.b || 0);
      const diffText = r.label.includes("Tỷ lệ") || r.label.includes("Phí sàn")
        ? signed(diff, v => `${Math.abs(v).toLocaleString("vi-VN",{maximumFractionDigits:2})} điểm %`)
        : r.label.includes("ngày") || r.label.includes("Sản phẩm")
          ? signed(diff, v => Math.abs(v).toLocaleString("vi-VN",{maximumFractionDigits:2}))
          : signed(diff, v => r.fmt(Math.abs(v)));
      return `<tr><td>${r.label}</td><td class="align-right">${r.fmt(r.a)}</td><td class="align-right">${r.fmt(r.b)}</td><td class="align-right ${diff >= 0 ? "comparison-positive" : "comparison-negative"}">${diffText}</td></tr>`;
    }).join("");

    const fbsShare = fbs.orders / all.summary.orders * 100;
    el("fulfillmentDonut").style.background = `conic-gradient(#2457d6 0 ${fbsShare}%, #ef8b2c ${fbsShare}% 100%)`;
    el("fulfillmentLegend").innerHTML = `
      <div class="legend-item"><span class="legend-dot" style="background:#2457d6"></span><span>FBS</span><strong>${fbs.orders} · ${percent(fbsShare)}</strong></div>
      <div class="legend-item"><span class="legend-dot" style="background:#ef8b2c"></span><span>Đơn thường</span><strong>${regular.orders} · ${percent(100-fbsShare)}</strong></div>
      <div class="legend-item"><span class="legend-dot" style="background:#0f9d72"></span><span>Hoàn thành</span><strong>${all.summary.completed}</strong></div>
      <div class="legend-item"><span class="legend-dot" style="background:#dc4c64"></span><span>Đã hủy</span><strong>${all.summary.cancelled}</strong></div>`;
  }

  const tooltip = el("chartTooltip");
  function showTooltip(evt, html) {
    tooltip.innerHTML = html;
    tooltip.style.left = `${evt.clientX}px`;
    tooltip.style.top = `${evt.clientY}px`;
    tooltip.classList.add("show");
  }
  function hideTooltip(){ tooltip.classList.remove("show"); }

  let allDailyMetric = "orders";
  const allMetricMap = {
    orders: {label:"Số đơn", fbsKey:"fbsOrders", regularKey:"regularOrders", format:v=>`${fmt.format(v)} đơn`},
    gmv: {label:"Giá trị đơn hoàn thành", fbsKey:"fbsGmv", regularKey:"regularGmv", format:money},
    units: {label:"Sản phẩm hoàn thành", fbsKey:"fbsUnits", regularKey:"regularUnits", format:v=>`${fmt.format(v)} SP`}
  };

  function renderAllDailyChart(metric = allDailyMetric) {
    allDailyMetric = metric;
    const target = el("allDailyChart");
    if (!target) return;
    const cfg = allMetricMap[metric];
    const rows = all.daily;
    const W = 1120, H = 320, pad = {l:62,r:22,t:20,b:42};
    const fbsValues = rows.map(r => Number(r[cfg.fbsKey] || 0));
    const regularValues = rows.map(r => Number(r[cfg.regularKey] || 0));
    let max = Math.max(...fbsValues, ...regularValues, 1) * 1.1;
    const x = i => pad.l + i * ((W-pad.l-pad.r)/(rows.length-1));
    const y = v => pad.t + (max-v)/max*(H-pad.t-pad.b);
    const baseline = H-pad.b;
    const fbsPoints = rows.map((r,i)=>`${x(i)},${y(fbsValues[i])}`).join(" ");
    const regularPoints = rows.map((r,i)=>`${x(i)},${y(regularValues[i])}`).join(" ");
    const fbsArea = `${pad.l},${baseline} ${fbsPoints} ${x(rows.length-1)},${baseline}`;
    const regularArea = `${pad.l},${baseline} ${regularPoints} ${x(rows.length-1)},${baseline}`;
    let grid="", labels="";
    for(let i=0;i<=5;i++){
      const value=max*(5-i)/5;
      const yy=pad.t+i*(H-pad.t-pad.b)/5;
      grid += `<line x1="${pad.l}" y1="${yy}" x2="${W-pad.r}" y2="${yy}" class="grid-line"/>`;
      labels += `<text x="${pad.l-10}" y="${yy+3}" text-anchor="end" class="axis-label">${metric==="gmv"?compactMoney(value):Math.round(value)}</text>`;
    }
    const xLabels=rows.map((r,i)=>i%5===0||i===rows.length-1?`<text x="${x(i)}" y="${H-14}" text-anchor="middle" class="axis-label">${r.date.slice(8,10)}/05</text>`:"").join("");
    const fbsDots=rows.map((r,i)=>`<circle class="dual-dot-fbs all-chart-dot" data-series="fbs" data-index="${i}" cx="${x(i)}" cy="${y(fbsValues[i])}" r="4.3"/>`).join("");
    const regularDots=rows.map((r,i)=>`<circle class="dual-dot-regular all-chart-dot" data-series="regular" data-index="${i}" cx="${x(i)}" cy="${y(regularValues[i])}" r="4.3"/>`).join("");
    target.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${cfg.label}">
      <defs>
        <linearGradient id="allFbsGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2457d6"/><stop offset="100%" stop-color="#2457d6" stop-opacity="0"/></linearGradient>
        <linearGradient id="allRegularGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ef8b2c"/><stop offset="100%" stop-color="#ef8b2c" stop-opacity="0"/></linearGradient>
      </defs>${grid}${labels}<polygon points="${fbsArea}" class="dual-area-fbs"/><polygon points="${regularArea}" class="dual-area-regular"/>
      <polyline points="${fbsPoints}" class="dual-line-fbs"/><polyline points="${regularPoints}" class="dual-line-regular"/>${fbsDots}${regularDots}${xLabels}</svg>`;
    target.querySelectorAll(".all-chart-dot").forEach(dot=>{
      dot.addEventListener("mousemove",evt=>{
        const row=rows[Number(dot.dataset.index)];
        showTooltip(evt, `<b>${dateVN(row.date)}</b><br>FBS: ${cfg.format(row[cfg.fbsKey])}<br>Đơn thường: ${cfg.format(row[cfg.regularKey])}<br>Tổng: ${cfg.format(Number(row[cfg.fbsKey])+Number(row[cfg.regularKey]))}`);
      });
      dot.addEventListener("mouseleave",hideTooltip);
    });
  }

  let productMetric = "units";
  function renderAllProducts(metric = productMetric) {
    productMetric = metric;
    const rows = [...all.products].sort((a,b)=>Number(b[metric])-Number(a[metric])).slice(0,10);
    const max = Math.max(...rows.map(r=>Number(r[metric])),1);
    el("allProductBars").innerHTML=rows.map((r,index)=>{
      const fbsValue=metric==="units"?r.fbsUnits:r.fbsRevenue;
      const regularValue=metric==="units"?r.regularUnits:r.regularRevenue;
      const total=Number(r[metric]);
      const valueText=metric==="units"?`${fmt.format(total)} SP`:money(total);
      return `<div class="stacked-product-row" title="${escapeHtml(r.name)}">
        <div class="stacked-product-label"><strong>${index+1}. ${escapeHtml(r.shortName)}</strong><span>${r.orders} đơn · ${escapeHtml(r.brand)} · ${escapeHtml(r.category)}</span></div>
        <div class="stacked-track"><div class="stacked-part fbs" style="width:${fbsValue/max*100}%" title="FBS: ${metric==="units"?fmt.format(fbsValue):money(fbsValue)}"></div><div class="stacked-part regular" style="width:${regularValue/max*100}%" title="Đơn thường: ${metric==="units"?fmt.format(regularValue):money(regularValue)}"></div></div>
        <div class="stacked-product-value">${valueText}</div>
      </div>`;
    }).join("");
  }

  function renderMix() {
    const renderRows=(rows,brand=false)=>{
      const total=rows.reduce((sum,r)=>sum+r.units,0)||1;
      return rows.map(r=>`<div class="mix-row"><div class="mix-row-label">${escapeHtml(r.name)}</div><div class="mix-row-track"><div class="mix-row-fill ${brand?"brand":""}" style="width:${r.units/total*100}%"></div></div><div class="mix-row-value">${r.units} SP</div></div>`).join("");
    };
    el("categoryMix").innerHTML=renderRows(all.categories);
    el("brandMix").innerHTML=renderRows(all.brands,true);
  }

  function renderProvinces() {
    const rows=all.provinces.slice(0,10);
    const max=Math.max(...rows.map(r=>r.completed),1);
    el("provinceRanking").innerHTML=rows.map((r,i)=>`<div class="rank-row"><div class="rank-number">${i+1}</div><div class="rank-name" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</div><div class="rank-track"><div class="rank-fill" style="width:${r.completed/max*100}%"></div></div><div class="rank-value">${r.completed} đơn</div></div>`).join("");
  }

  function renderInsights() {
    const s=all.summary;
    const fbs=all.comparison.find(x=>x.channel==="FBS");
    const regular=all.comparison.find(x=>x.channel==="Đơn thường");
    const topProduct=all.products[0];
    const topProvince=all.provinces[0];
    const completionGap=fbs.completionRate-regular.completionRate;
    const aovRatio=fbs.aov?regular.aov/fbs.aov:0;
    const insights=[
      ["Tỷ trọng FBS",percent(s.fbsShare),`${fbs.orders}/${s.orders} đơn được Shopee xử lý.`],
      ["Hiệu quả hoàn thành",`${completionGap>=0?"+":""}${completionGap.toLocaleString("vi-VN",{maximumFractionDigits:2})} điểm %`,completionGap>=0?"FBS có tỷ lệ hoàn thành cao hơn đơn thường.":"Đơn thường có tỷ lệ hoàn thành cao hơn FBS."],
      ["Giá trị đơn thường",`${aovRatio.toLocaleString("vi-VN",{maximumFractionDigits:2})}× AOV FBS`, `AOV đơn thường ${money(regular.aov)}, FBS ${money(fbs.aov)}.`],
      ["Sản phẩm dẫn đầu",`${topProduct.units} sản phẩm`,topProduct.shortName],
      ["Thị trường lớn nhất",`${topProvince.completed} đơn`,`${topProvince.name} · ${money(topProvince.gmv)} giá trị hoàn thành.`],
      ["Tỷ lệ phí sàn",percent(s.feeRate),`Tính trên giá gốc sau KM người bán · FBS ${percent(fbs.feeRate)} · Đơn thường ${percent(regular.feeRate)}.`]
    ];
    el("allInsights").innerHTML=insights.map(([k,v,p])=>`<div class="insight-card"><span class="insight-kicker">${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong><p>${escapeHtml(p)}</p></div>`).join("");
    el("allMethodNote").innerHTML=`<b>Phương pháp:</b> ${escapeHtml(all.meta.note)}`;
  }

  let filteredAllOrders=[...all.orders];
  let allPage=1, allPageSize=25, allSortKey="dateTime", allSortDir="asc";
  function allStatusLabel(o){ return o.cancelled?"Đã hủy":"Hoàn thành"; }
  function allStatusClass(o){ return o.cancelled?"cancelled":"completed"; }
  function applyAllFilters(){
    const q=el("allSearchInput").value.trim().toLowerCase();
    const fulfillment=el("allFulfillmentFilter").value;
    const status=el("allStatusFilter").value;
    const category=el("allCategoryFilter").value;
    const from=el("allDateFrom").value;
    const to=el("allDateTo").value;
    filteredAllOrders=all.orders.filter(o=>{
      const queryOk=!q||o.orderId.toLowerCase().includes(q)||o.productSearch.includes(q)||o.province.toLowerCase().includes(q);
      const fulfillmentOk=fulfillment==="all"||o.fulfillment===fulfillment;
      const statusOk=status==="all"||(status==="completed"&&o.completed)||(status==="cancelled"&&o.cancelled)||(status==="returned"&&o.returned);
      const categoryOk=category==="all"||o.category===category;
      const dateOk=(!from||o.date>=from)&&(!to||o.date<=to);
      return queryOk&&fulfillmentOk&&statusOk&&categoryOk&&dateOk;
    });
    sortAllOrders(); allPage=1; renderAllOrdersTable();
  }
  function sortAllOrders(){
    filteredAllOrders.sort((a,b)=>{
      const av=a[allSortKey]??"",bv=b[allSortKey]??"";
      if(av===bv)return 0;
      const result=av>bv?1:-1;
      return allSortDir==="asc"?result:-result;
    });
  }
  function renderAllOrdersTable(){
    const pages=Math.max(1,Math.ceil(filteredAllOrders.length/allPageSize));
    if(allPage>pages)allPage=pages;
    const start=(allPage-1)*allPageSize;
    const rows=filteredAllOrders.slice(start,start+allPageSize);
    el("allOrdersBody").innerHTML=rows.length?rows.map(o=>`<tr>
      <td>${dateVN(o.date)}<br><span style="color:var(--muted)">${escapeHtml(o.dateTime.slice(11))}</span></td>
      <td><strong>${escapeHtml(o.orderId)}</strong></td>
      <td><span class="channel-chip ${o.fulfillment==="FBS"?"fbs":"regular"}">${escapeHtml(o.fulfillment)}</span></td>
      <td><span class="status-chip ${allStatusClass(o)} ${o.returned?"returned":""}">${allStatusLabel(o)}${o.returned?" · Trả/hoàn":""}</span></td>
      <td><span class="category-chip">${escapeHtml(o.category)}</span></td>
      <td class="align-right">${o.quantity}</td>
      <td class="align-right">${money(o.orderValue)}</td>
      <td class="align-right">${o.completed?money(o.platformFees):'<span class="order-value-muted">—</span>'}</td>
      <td>${escapeHtml(o.province)}</td>
      <td><button class="row-action all-row-action" data-all-order="${escapeHtml(o.orderId)}">Xem</button></td>
    </tr>`).join(""):`<tr><td colspan="10" style="text-align:center;padding:34px;color:var(--muted)">Không có đơn phù hợp bộ lọc.</td></tr>`;
    el("allResultCount").textContent=`${fmt.format(filteredAllOrders.length)} đơn`;
    el("allPageInfo").textContent=`Trang ${allPage}/${pages} · Dòng ${filteredAllOrders.length?start+1:0}–${Math.min(start+allPageSize,filteredAllOrders.length)}`;
    el("allPrevPage").disabled=allPage<=1;
    el("allNextPage").disabled=allPage>=pages;
    document.querySelectorAll(".all-row-action").forEach(btn=>btn.addEventListener("click",()=>openAllOrder(btn.dataset.allOrder)));
  }

  function openAllOrder(orderId){
    const o=all.orders.find(x=>x.orderId===orderId);
    if(!o)return;
    el("modalTitle").textContent=o.orderId;
    const metrics=[
      ["Ngày đặt",o.dateTime],["Loại xử lý",o.fulfillment],["Trạng thái",allStatusLabel(o)+(o.returned?" · Có trả/hoàn":"")],
      ["Danh mục",o.category],["Số sản phẩm",o.quantity],["Giá trị đơn",money(o.orderValue)],
      ["Tổng giá gốc",o.completed?money(o.originalValue):"—"],["KM người bán",o.completed?money(o.sellerDiscount):"—"],
      ["Mẫu số tính phí",o.completed?money(o.feeBase):"—"],["Tổng phí sàn",o.completed?money(o.platformFees):"—"],
      ["Tỷ lệ phí",o.completed?percent(o.feeRate):"—"],
      ["Tỉnh/thành",o.province],["Thời gian hoàn thành",o.deliveryDays==null?"—":`${o.deliveryDays.toLocaleString("vi-VN",{maximumFractionDigits:2})} ngày`],
      ["Thanh toán",o.paymentMethod||"—"],["Đơn vị vận chuyển",o.carrier||"—"]
    ];
    el("modalContent").innerHTML=`<div class="modal-grid">${metrics.map(([a,b])=>`<div class="modal-metric"><span>${escapeHtml(a)}</span><strong>${escapeHtml(b)}</strong></div>`).join("")}</div>
      <h4>Sản phẩm trong đơn</h4><div class="item-list">${o.items.map(item=>`<div class="item-row"><div><strong>${escapeHtml(item.name)}</strong><span>SKU: ${escapeHtml(item.sku||"—")} · Phân loại: ${escapeHtml(item.variant)} · Đơn giá: ${money(item.unitPrice)}${item.returnedQuantity?` · Hoàn: ${item.returnedQuantity}`:""}</span></div><div class="qty">×${item.quantity}</div></div>`).join("")}</div>
      ${o.cancelReason?`<div class="source-note"><b>Lý do hủy:</b> ${escapeHtml(o.cancelReason)}</div>`:""}
      ${o.returnStatus?`<div class="source-note"><b>Trạng thái trả/hoàn:</b> ${escapeHtml(o.returnStatus)}</div>`:""}`;
    el("orderModal").classList.add("open");
    el("orderModal").setAttribute("aria-hidden","false");
  }

  function csvCell(value){ return `"${String(value??"").replace(/"/g,'""')}"`; }
  function downloadCsv(filename,rows){
    const csv="\uFEFF"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n");
    const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);
  }
  function exportAllSummary(){
    const s=all.summary,f=all.comparison[0],r=all.comparison[1];
    downloadCsv("tong_quan_tat_ca_don_hang_thang_05_2026.csv",[
      ["Chỉ số","Tất cả","FBS","Đơn thường"],
      ["Tổng đơn",s.orders,f.orders,r.orders],["Đơn hoàn thành",s.completed,f.completed,r.completed],["Đơn hủy",s.cancelled,f.cancelled,r.cancelled],
      ["Tỷ lệ hoàn thành",s.completionRate,f.completionRate,r.completionRate],["Sản phẩm hoàn thành",s.units,f.units,r.units],
      ["Giá trị đơn hoàn thành",s.gmv,f.gmv,r.gmv],["Giá trị trung bình đơn",s.aov,f.aov,r.aov],
      ["Tổng giá gốc",s.originalValue,f.originalValue,r.originalValue],["Khuyến mãi người bán",s.sellerDiscount,f.sellerDiscount,r.sellerDiscount],["Mẫu số tính tỷ lệ phí",s.feeBase,f.feeBase,r.feeBase],["Tổng phí sàn",s.platformFees,f.platformFees,r.platformFees],["Tỷ lệ phí sàn = phí / mẫu số",s.feeRate,f.feeRate,r.feeRate],
      ["Đơn trả/hoàn",s.returned,f.returned,r.returned],["Thời gian hoàn thành TB",s.avgDeliveryDays,f.avgDeliveryDays,r.avgDeliveryDays]
    ]);
  }
  function exportAllFiltered(){
    const rows=[["Ngày đặt","Mã đơn","Loại xử lý","Trạng thái","Trả/hoàn","Danh mục","Số SP","Giá trị đơn","Tổng giá gốc","Khuyến mãi người bán","Mẫu số tính phí","Phí cố định","Phí dịch vụ","Phí giao dịch","Tổng phí sàn","Tỷ lệ phí","Tỉnh/thành","Thời gian hoàn thành (ngày)"]];
    filteredAllOrders.forEach(o=>rows.push([o.dateTime,o.orderId,o.fulfillment,allStatusLabel(o),o.returned?"Có":"Không",o.category,o.quantity,o.orderValue,o.originalValue,o.sellerDiscount,o.feeBase,o.fixedFee,o.serviceFee,o.transactionFee,o.platformFees,o.feeRate,o.province,o.deliveryDays??""]));
    downloadCsv("tat_ca_don_hang_da_loc_thang_05_2026.csv",rows);
  }

  function bindAllEvents(){
    el("tabFbs").addEventListener("click",()=>setView("fbs"));
    el("tabAllOrders").addEventListener("click",()=>setView("all"));
    document.querySelectorAll("#allSideNav .nav-link").forEach(link=>link.addEventListener("click",()=>{
      document.querySelectorAll("#allSideNav .nav-link").forEach(x=>x.classList.remove("active"));
      link.classList.add("active");el("sidebar").classList.remove("open");
    }));
    document.querySelectorAll(".all-chart-toggle button").forEach(btn=>btn.addEventListener("click",()=>{
      document.querySelectorAll(".all-chart-toggle button").forEach(x=>x.classList.remove("active"));btn.classList.add("active");renderAllDailyChart(btn.dataset.allMetric);
    }));
    document.querySelectorAll(".product-toggle button").forEach(btn=>btn.addEventListener("click",()=>{
      document.querySelectorAll(".product-toggle button").forEach(x=>x.classList.remove("active"));btn.classList.add("active");renderAllProducts(btn.dataset.productMetric);
    }));
    ["allSearchInput","allFulfillmentFilter","allStatusFilter","allCategoryFilter","allDateFrom","allDateTo"].forEach(id=>el(id).addEventListener(id==="allSearchInput"?"input":"change",applyAllFilters));
    el("resetAllFilters").addEventListener("click",()=>{
      el("allSearchInput").value="";el("allFulfillmentFilter").value="all";el("allStatusFilter").value="all";el("allCategoryFilter").value="all";el("allDateFrom").value="2026-05-01";el("allDateTo").value="2026-05-31";applyAllFilters();
    });
    el("allPageSize").addEventListener("change",()=>{allPageSize=Number(el("allPageSize").value);allPage=1;renderAllOrdersTable();});
    el("allPrevPage").addEventListener("click",()=>{if(allPage>1){allPage--;renderAllOrdersTable();}});
    el("allNextPage").addEventListener("click",()=>{const pages=Math.ceil(filteredAllOrders.length/allPageSize);if(allPage<pages){allPage++;renderAllOrdersTable();}});
    document.querySelectorAll("th[data-all-sort]").forEach(th=>th.addEventListener("click",()=>{const key=th.dataset.allSort;if(allSortKey===key)allSortDir=allSortDir==="asc"?"desc":"asc";else{allSortKey=key;allSortDir="asc";}sortAllOrders();allPage=1;renderAllOrdersTable();}));
    el("exportAllSummary").addEventListener("click",exportAllSummary);
    el("exportAllFiltered").addEventListener("click",exportAllFiltered);
    el("themeToggle").addEventListener("click",()=>{if(!el("allOrdersView").hidden)setTimeout(()=>renderAllDailyChart(allDailyMetric),0);});
    window.addEventListener("resize",()=>{if(!el("allOrdersView").hidden)renderAllDailyChart(allDailyMetric);});
  }

  function init(){
    hydrateAllSummary();renderChannelComparison();renderAllDailyChart();renderAllProducts();renderMix();renderProvinces();renderInsights();applyAllFilters();bindAllEvents();
  }
  init();
})();
