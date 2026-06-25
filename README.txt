WEBSITE DASHBOARD ĐƠN HÀNG SHOPEE THÁNG 05/2026 - BẢN HAI TAB
================================================================

CÁCH MỞ
1. Giải nén toàn bộ folder.
2. Mở file MO_DASHBOARD.bat trên Windows, hoặc mở trực tiếp index.html.
3. Website chạy offline, không cần Internet và không cần cài thêm thư viện.

TAB 1 - PHÂN TÍCH CHI PHÍ FBS
- Giữ nguyên dashboard FBS đã cập nhật.
- 544 đơn FBS, phân tích phí đóng hộp, hoàn phí hạ tầng và lợi ích ròng.
- Chỉ tính thiệt hại 18.900đ cho hủy giao hàng thất bại hoặc đơn trả/hoàn.
- Có bảng chi tiết đơn, bộ lọc, xuất CSV, tham số và biểu phí nguồn.

TAB 2 - TỔNG THỂ TẤT CẢ ĐƠN HÀNG
- Tổng hợp 732 đơn tháng 05/2026: 544 đơn FBS và 188 đơn thường.
- KPI tổng đơn, đơn hoàn thành, sản phẩm bán, giá trị đơn hoàn thành, AOV và phí sàn.
- So sánh FBS với đơn thường về tỷ lệ hoàn thành, GMV, AOV, sản phẩm/đơn,
  trả/hoàn, phí sàn và thời gian hoàn thành.
- Biểu đồ xu hướng theo ngày cho số đơn, giá trị đơn và số sản phẩm.
- Top sản phẩm bán chạy theo số lượng hoặc giá trị, có tách FBS và đơn thường.
- Cơ cấu sản phẩm mèo/chó, Keos/Keos+, top tỉnh thành và insight tự động.
- Bảng toàn bộ mã đơn, bộ lọc theo loại xử lý, trạng thái, danh mục, ngày và từ khóa.
- Xem chi tiết từng đơn và xuất dữ liệu đang lọc thành CSV.

NGUYÊN TẮC DỮ LIỆU TAB TỔNG THỂ
- Doanh thu/GMV lấy từ cột “Tổng giá trị đơn hàng (VND)” ở cấp mã đơn.
- Đơn nhiều dòng sản phẩm chỉ tính giá trị đơn và phí sàn một lần.
- GMV, sản lượng và phí sàn tổng hợp chỉ tính đơn hoàn thành.
- Phí sàn = Phí cố định + Phí Dịch Vụ + Phí xử lý giao dịch.
- Giá trị xếp hạng sản phẩm = Giá ưu đãi × Số lượng; có thể khác GMV sau voucher.

CẤU TRÚC FOLDER
- index.html: trang dashboard chính.
- assets/styles.css: giao diện chung.
- assets/app.js: logic tab phân tích FBS.
- assets/all_orders.js: logic tab tổng thể đơn hàng.
- data/data.js: dữ liệu phân tích FBS.
- data/all_orders_data.js: dữ liệu tổng thể 732 đơn.
- data/source_files/: các file Excel/ODS nguồn và báo cáo cập nhật.
- preview/: ảnh xem trước hai tab.

SỐ LIỆU TỔNG QUAN TAB MỚI
- Tổng đơn: 732
- Đơn hoàn thành: 647
- Đơn hủy: 85
- FBS: 544 đơn
- Đơn thường: 188 đơn
- Sản phẩm trên đơn hoàn thành: 926
- Giá trị đơn hoàn thành: 98.348.480đ


CẬP NHẬT CÔNG THỨC TỶ LỆ PHÍ SÀN
================================
Tỷ lệ phí sàn không còn được tính trên số tiền thu được.

Công thức áp dụng:
Tỷ lệ phí sàn =
(Phí cố định + Phí Dịch Vụ + Phí xử lý giao dịch)
/
[Tổng (Giá gốc × Số lượng) - Tổng số tiền được người bán trợ giá]

Kết quả tháng 05/2026:
- Toàn bộ đơn hoàn thành: 27,73%
- Đơn FBS: 28,84%
- Đơn thường: 26,88%
