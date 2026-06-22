WEBSITE DASHBOARD FBS THÁNG 05/2026
=====================================

Cách mở:
1. Giải nén toàn bộ folder.
2. Mở file index.html bằng Google Chrome, Microsoft Edge hoặc Firefox.
3. Website chạy offline, không cần cài đặt và không cần Internet.

Cấu trúc:
- index.html: trang dashboard chính.
- assets/styles.css: giao diện.
- assets/app.js: logic biểu đồ, lọc, bảng và xuất CSV.
- data/data.js: dữ liệu đã trích xuất từ các file Excel/ODS.
- data/source_files/: ba file nguồn ban đầu.

Chức năng:
- KPI tổng quan chi phí FBS.
- So sánh FBS gross, FBS ròng, tự đóng và tự đóng + rủi ro.
- Biểu đồ theo ngày.
- Phân tích theo Size S, Size L và Mixed S+L.
- Top sản phẩm hoàn thành qua FBS.
- Lọc, sắp xếp, phân trang và xem chi tiết 544 mã đơn.
- Xuất tóm tắt hoặc dữ liệu đang lọc ra CSV.
- Chuyển giao diện sáng/tối.

Lưu ý:
- PiShip được đặt bằng 0 theo yêu cầu.
- Đơn trả/hoàn là tập con của đơn hoàn thành.
- Website sử dụng giả định tính toán từ báo cáo Excel đi kèm.
