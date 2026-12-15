# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Kiểm thử bản hiện tại của `ex09/app` theo đủ 3 tiêu chí của spec cũ `docs/specs/duration-limit.md` (đặt 2h / 2h01p, đặt 15p / 14p, và đổi giờ thành `08:00–12:00`). | Chạy server API và web, kiểm tra Tiêu chí 1 & 2 qua `POST /api/bookings` (đạt: `120p -> 201`, `121p -> 400`, `15p -> 201`, `14p -> 400`), và phát hiện **Tiêu chí 3 không đạt**: `PATCH /api/bookings/1/reschedule` cho đổi `"Họp nhóm tuần"` (`Phòng Sen`) lên `08:00–12:00` (`200 OK`) do endpoint đổi giờ không gọi `checkDuration`. Lưu bằng chứng tại `evidence/before-old-spec-check.txt` và `evidence/before-reschedule-bug.png`. | Xem kết quả HTTP và ảnh chụp thẻ `"Họp nhóm tuần"` bị đổi thành `08:00–12:00`, đối chiếu trực tiếp với `server/index.js`. |
| 2 | Sửa `docs/specs/duration-limit.md` theo `docs/change-request.md` (Phòng Mai tối đa 4 tiếng, 2 phòng kia 2 tiếng, giữ nguyên lịch đã đặt), chốt thêm các trường hợp tin nhắn chưa nói rõ, rồi lập lại `docs/plans/duration-limit.md` bao gồm cả việc sửa lỗi thiếu kiểm tra ở `reschedule`. | Cập nhật `app/docs/specs/duration-limit.md` (bổ sung 3 trường hợp chốt: lịch cũ không tự sửa nhưng khi đổi giờ phải theo luật mới; Phòng Mai 4h áp dụng cả đặt mới và đổi giờ; `roomId` lạ trả `400`) và lập lại `app/docs/plans/duration-limit.md` gồm 3 task có file sửa, kết quả mong đợi và cách kiểm cụ thể. | Đọc đối chiếu spec mới và plan mới với `docs/change-request.md` và lỗi Tiêu chí 3 phát hiện ở bước 1 trước khi cho sửa code. |
| 3 | Thực hiện sửa code theo `docs/plans/duration-limit.md` và `docs/specs/duration-limit.md` mới, chạy unit test cho `server/duration.js` và `npm run build`. | Sửa `server/duration.js` (`checkDuration(startTime, endTime, roomName)` hỗ trợ 240 phút cho `Phòng Mai`, 120 phút cho các phòng khác, báo lỗi rõ giới hạn) và `server/index.js` (kiểm phòng tồn tại + `checkDuration` cho cả `POST /api/bookings` và `PATCH /api/bookings/:id/reschedule`). Unit test và `npm run build` đều pass. | Reset `server/data.db`, mở `http://localhost:5190/` và tự thử trên trình duyệt: đặt mới Phòng Mai 4h (`201`), đặt mới Phòng Mai 4h01p (`400`), đổi giờ Phòng Sen 2h01p (`400`, lịch cũ còn nguyên `09:00–10:00`), đổi giờ Phòng Mai 4h (`200`), và kiểm tra dữ liệu bằng `npm run show:bookings`. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Chuyện gì xảy ra với các lịch dài đã đặt trước khi đổi quy tắc | Không tự động xóa/sửa trong DB; nhưng nếu người dùng chủ động **đổi giờ** lịch đó thì giờ mới phải tuân theo giới hạn hiện hành của phòng. | Đúng ý chị Linh ("Mấy lịch đã đặt rồi thì thôi, đừng đụng vào") nhưng không để lọt trường hợp lợi dụng đổi giờ tạo lịch vượt mức mới. |
| Phòng Mai tối đa 4 giờ có áp dụng khi **đổi giờ** không | Áp dụng cho cả **đặt mới** và **đổi giờ**. | Giữ nhất quán giữa đặt mới và đổi giờ trên cùng một phòng, tránh tình huống đặt 2h xong không đổi lên 4h được ở Phòng Mai. |
| Thông báo lỗi khi vượt giới hạn ở Phòng Mai vs hai phòng kia | Phòng Mai báo `"Phòng Mai chỉ cho đặt tối đa 4 giờ"`; Phòng Sen và Phòng Trúc báo `"Mỗi lịch dài tối đa 2 giờ"`. | Thực hiện đúng hành vi trong spec ("hiện lời báo nói rõ giới hạn") để người dùng biết ngay mức tối đa của phòng đang chọn. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- **Lệch gì:** Ở bản dựng sẵn `ex09/app` trước khi có yêu cầu thay đổi, `PATCH /api/bookings/:id/reschedule` trong `server/index.js` đã **bỏ sót hoàn toàn** việc gọi `checkDuration`, dù spec cũ ghi rõ áp dụng khi đặt mới và đổi giờ, khiến Tiêu chí 3 của spec cũ bị lỗi.
- **Phát hiện bằng cách nào:** Thực hiện bước 1 kiểm bản hiện tại trước khi đổi yêu cầu — thử đổi giờ `"Họp nhóm tuần"` (`Phòng Sen`) sang `08:00–12:00` (4 giờ) trên trình duyệt thì thấy trả `200 OK` (`evidence/before-reschedule-bug.png`).
- **Đã xử lý và kiểm lại ra sao:** Đưa việc bổ sung kiểm tra thời lượng cho `PATCH /api/bookings/:id/reschedule` vào `Task 2` của plan mới, sửa trong `server/index.js` cùng quy tắc mới theo phòng, rồi kiểm lại trên trình duyệt và `npm run show:bookings` (`evidence/after-sen-reschedule-rejected.png`, `evidence/after-show-bookings.txt`): đổi giờ Phòng Sen `2 giờ 1 phút` bị từ chối `400` và giữ nguyên lịch cũ `09:00–10:00`.
