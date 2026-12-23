# Quy ước dự án Đặt phòng họp

Tham chiếu bố cục hai màn mới tại `docs/design/rooms.png` và `docs/design/my-bookings.png`. Chỉ dùng ảnh làm tham khảo bố cục, không chép dữ liệu mẫu trong ảnh vào ứng dụng.

## Các quyết định bắt buộc

1. **Màu chủ đạo `#b3121b`:** Tên ứng dụng trên thanh điều hướng, nút chính (`Đặt phòng`, `Đặt phòng này`), viền/chữ nút `Hủy lịch` và mục điều hướng đang chọn (chữ kèm gạch chân) dùng màu đỏ `#b3121b`.
2. **Thanh điều hướng 3 màn:** Thanh điều hướng trên cùng gồm 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`, đánh dấu rõ mục đang chọn và giữ nguyên khả năng hoạt động của màn `Đặt phòng` hiện có.
3. **Định dạng ngày `dd/mm/yyyy` khi hiển thị:** Mọi ngày hiển thị cho người dùng (bộ chọn ngày ở `Phòng họp`, ngày trên thẻ `Lịch của tôi`) dùng định dạng `dd/mm/yyyy` (ví dụ `14/12/2026`). Dữ liệu lưu trong SQLite và gửi/nhận qua API giữ nguyên `YYYY-MM-DD` (ví dụ `2026-12-14`).
4. **Danh sách dạng thẻ, không dùng bảng:** Danh sách phòng ở `Phòng họp` và danh sách lịch ở `Lịch của tôi` phải trình bày bằng thẻ (card) đáp ứng tốt trên màn hình nhỏ, không dùng `<table>`.
5. **Màn `Phòng họp` hiển thị tình trạng theo ngày:** Có bộ chọn ngày; mỗi thẻ phòng hiển thị tên phòng, `Sức chứa: X người`, các khung giờ đang được đặt trong ngày đó (không tính lịch đã hủy) hoặc `Còn trống cả ngày`, và nút `Đặt phòng này` chuyển sang màn `Đặt phòng` với phòng và ngày đã chọn sẵn.
6. **Hủy lịch đổi trạng thái, không xóa bản ghi:** Khi hủy lịch, cập nhật trạng thái bản ghi trong DB thành đã hủy (không xóa dòng khỏi bảng `bookings`). Lịch đã hủy không còn chặn đặt phòng trùng giờ và vẫn hiển thị ở `Lịch của tôi` với nhãn trạng thái `Đã hủy` (ẩn nút `Hủy lịch`).
7. **Xác nhận trước khi hủy lịch:** Bấm nút `Hủy lịch` phải hiện hộp thoại hỏi xác nhận bằng tiếng Việt trước khi gọi API hủy; nếu người dùng không đồng ý thì giữ nguyên trạng thái `Đã đặt`.
8. **Toàn bộ giao diện và thông báo bằng tiếng Việt:** Mọi nhãn, trạng thái (`Đã đặt`, `Đã hủy`), hộp thoại xác nhận và thông báo phản hồi cho người dùng đều viết bằng tiếng Việt.
9. **Không quản lý (CRUD) phòng họp:** Ứng dụng chỉ xem danh sách phòng có sẵn từ DB, không thêm nút hay API tạo mới, sửa hoặc xóa phòng họp.
10. **Một người dùng duy nhất `Nam`, không đăng nhập, không chép dữ liệu mockup:** Chưa làm đăng nhập; màn `Lịch của tôi` chỉ lấy và hiển thị các lịch của `Nam` từ DB thật, không đưa dữ liệu giả trong ảnh thiết kế (ví dụ "Ôn tập sprint") vào DB hoặc giao diện.
