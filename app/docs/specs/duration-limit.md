# Spec: Giới hạn thời lượng một lịch (Cập nhật theo yêu cầu đổi giữa chừng)

## Vấn đề
Có người giữ phòng cả ngày rồi chỉ dùng một tiếng, nhưng riêng **Phòng Mai** thường dùng cho đào tạo nên cần thời lượng tối đa dài hơn hai phòng còn lại.

## Phạm vi
- Làm:
  - Thời lượng tối thiểu của mọi phòng: **15 phút**.
  - Thời lượng tối đa theo phòng: **Phòng Mai tối đa 4 giờ (240 phút)**; **Phòng Sen và Phòng Trúc tối đa 2 giờ (120 phút)**.
  - Áp dụng đồng nhất cho cả **đặt mới** (`POST /api/bookings`) và **đổi giờ** (`PATCH /api/bookings/:id/reschedule`).
- Không làm: hạn mức theo người; tự động xóa/cắt ngắn các lịch đã đặt từ trước.

## Hành vi
- Lịch quá ngắn (< 15 phút) hoặc vượt quá giới hạn tối đa của phòng tương ứng thì không lưu, trả HTTP `400` kèm lời báo nói rõ giới hạn (`"Mỗi lịch cần dài ít nhất 15 phút"`, `"Mỗi lịch dài tối đa 2 giờ"`, hoặc `"Phòng Mai chỉ cho đặt tối đa 4 giờ"`).
- Khi đổi giờ bị từ chối, lịch cũ giữ nguyên (không bị đánh dấu hủy, không tạo dòng mới).

## Trường hợp chốt bổ sung (tin nhắn chưa nói rõ)
1. **Lịch dài đã đặt từ trước:** Không tự động sửa hay hủy các lịch cũ đã tồn tại trong `data.db`. Tuy nhiên, nếu người dùng chủ động bấm **Đổi giờ** lịch đó, khung giờ mới phải tuân theo giới hạn hiện hành của phòng (4 giờ với Phòng Mai, 2 giờ với Phòng Sen/Trúc).
2. **Đổi giờ trên Phòng Mai:** Quy tắc tối đa 4 giờ áp dụng cho cả **đặt mới** và **đổi giờ** trên Phòng Mai.
3. **`roomId` không tồn tại:** Nếu `POST /api/bookings` gửi `roomId` không có trong bảng `rooms`, trả HTTP `400` (`"Thông tin chưa hợp lệ"`).

## Tiêu chí nghiệm thu
1. **Phòng Mai — đặt mới 4 giờ** (`08:00–12:00`): thành công (`201`), lưu vào DB; đặt mới **4 giờ 1 phút** (`08:00–12:01`): bị từ chối (`400`, `"Phòng Mai chỉ cho đặt tối đa 4 giờ"`).
2. **Phòng Mai — đổi giờ thành 4 giờ** (`13:00–17:00`): thành công (`200`); đổi giờ thành **4 giờ 1 phút** (`13:00–17:01`): bị từ chối (`400`), lịch cũ giữ nguyên.
3. **Phòng Sen / Phòng Trúc — đặt mới 2 giờ** (`09:00–11:00`): thành công (`201`); đặt mới **2 giờ 1 phút** (`09:00–11:01`): bị từ chối (`400`, `"Mỗi lịch dài tối đa 2 giờ"`).
4. **Phòng Sen — đổi giờ thành 2 giờ 1 phút** (`09:00–11:01`): bị từ chối (`400`, `"Mỗi lịch dài tối đa 2 giờ"`), lịch cũ giữ nguyên (`cancelled_at = null`).
5. **Biên tối thiểu 15 phút (mọi phòng):** đặt `09:00–09:15` thành công (`201`); đặt hoặc đổi giờ `09:00–09:14` bị từ chối (`400`, `"Mỗi lịch cần dài ít nhất 15 phút"`).
