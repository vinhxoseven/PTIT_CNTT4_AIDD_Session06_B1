# AGENTS.md — Quy ước dự án Đặt phòng họp

Tham chiếu giao diện mẫu tại `docs/design/rooms.png` và `docs/design/my-bookings.png`.

## Các quyết định bắt buộc (12)

1. **Màu chủ đạo `#b3121b`:** Nút chính (nền `#b3121b`, chữ trắng), mục đang chọn trên thanh điều hướng (chữ và gạch chân `#b3121b`), tiêu đề ứng dụng `"Đặt phòng họp"`, và nút `"Hủy lịch"` (viền và chữ `#b3121b`, nền trắng) đều dùng màu đỏ `#b3121b`.
2. **Định dạng ngày `DD/MM/YYYY` trên giao diện:** Mọi ngày hiển thị cho người dùng (nhãn ngày, thẻ lịch) viết dạng `DD/MM/YYYY` (ví dụ `14/12/2026`); dữ liệu gửi API và lưu trong SQLite vẫn giữ chuẩn `YYYY-MM-DD` (ví dụ `2026-12-14`).
3. **Danh sách trình bày bằng thẻ (card), không dùng bảng:** Cả màn `"Phòng họp"` và `"Lịch của tôi"` hiển thị danh sách bằng lưới thẻ (responsive cho màn hình nhỏ), không dùng phần tử `<table>`.
4. **Hủy lịch bằng đổi trạng thái, không xóa bản ghi:** Khi hủy lịch, cập nhật trạng thái bản ghi trong SQLite thành đã hủy (không `DELETE`). Lịch đã hủy vẫn hiện ở `"Lịch của tôi"` với trạng thái `"Đã hủy"`, không còn chặn đặt trùng giờ ở `POST /api/bookings` và không còn tính là khung giờ đã đặt ở màn `"Phòng họp"`.
5. **Xác nhận trước khi hủy lịch:** Khi bấm `"Hủy lịch"`, phải hỏi xác nhận người dùng bằng tiếng Việt trước khi gửi yêu cầu hủy; nếu người dùng chọn hủy bỏ/không đồng ý thì giữ nguyên trạng thái `"Đã đặt"`.
6. **Giao diện và thông báo hoàn toàn bằng tiếng Việt:** Mọi tiêu đề, nhãn, nút bấm, hộp thoại xác nhận, trạng thái và thông báo lỗi/thành công hiển thị cho người dùng đều viết bằng tiếng Việt.
7. **Không thêm, sửa, xóa phòng họp:** Danh sách phòng do hành chính quản lý cố định; không tạo nút, form hay API để thêm, sửa hoặc xóa phòng.
8. **Một người dùng duy nhất là `Nam`, không đăng nhập:** Không làm màn hình đăng nhập hay chức năng đổi người dùng; màn `"Lịch của tôi"` chỉ hiển thị các lịch của `Nam` (`owner = 'Nam'`), không hiển thị lịch của người khác (như `Hà`).
9. **Không chép dữ liệu giả từ mockup:** Chỉ dùng dữ liệu thật từ SQLite (`server/db.js`); không chép các bản ghi minh họa trong ảnh thiết kế (như `"Ôn tập sprint"`) vào code hay database.
10. **Thanh điều hướng 3 mục, giữ nguyên màn cũ:** Thanh điều hướng trên cùng gồm tiêu đề `"Đặt phòng họp"` và 3 mục: `"Đặt phòng"` (giữ nguyên chức năng đặt phòng có sẵn), `"Phòng họp"`, `"Lịch của tôi"`.
11. **Nội dung màn `"Phòng họp"` (xem `docs/design/rooms.png`):** Có bộ chọn ngày; mỗi thẻ phòng hiển thị tên phòng, `Sức chứa: <N> người`, các khung giờ đang được đặt trong ngày (`HH:MM–HH:MM đã đặt`) hoặc `Còn trống cả ngày`, và nút `"Đặt phòng này"` chuyển sang màn `"Đặt phòng"` với phòng và ngày đã chọn sẵn.
12. **Nội dung màn `"Lịch của tôi"` (xem `docs/design/my-bookings.png`):** Mỗi thẻ lịch hiển thị tiêu đề cuộc họp, tên phòng, thời gian dạng `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` màu xanh nhạt / `Đã hủy` màu xám nhạt), và chỉ hiển thị nút `"Hủy lịch"` khi trạng thái là `Đã đặt`.
