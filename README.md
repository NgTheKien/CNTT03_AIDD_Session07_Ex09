# CNTT03 - AIDD Session 07 - Ex09: Yêu cầu đổi giữa chừng

Tuân thủ đúng thứ tự bắt buộc: **Kiểm bản hiện tại → Sửa spec → Lập lại plan → Sửa code → Kiểm theo spec mới**.

## 1. Kết quả kiểm bản hiện tại theo spec cũ (`evidence/spec-before.md`)

| Tiêu chí spec cũ | Kết quả | Bằng chứng |
|---|---|---|
| 1. Đặt `09:00–11:00` thành công; đặt `09:00–11:01` bị từ chối | **Đạt** (`201` / `400`) | [before-old-spec-check.txt](evidence/before-old-spec-check.txt) |
| 2. Đặt `09:00–09:15` thành công; đặt `09:00–09:14` bị từ chối | **Đạt** (`201` / `400`) | [before-old-spec-check.txt](evidence/before-old-spec-check.txt) |
| 3. Đổi giờ một lịch thành `08:00–12:00` bị từ chối, lịch cũ giữ nguyên | **Không đạt** (`PATCH /api/bookings/1/reschedule` trả `200 OK`, đổi `Phòng Sen` lên `08:00–12:00` do thiếu gọi `checkDuration`) | [before-reschedule-bug.png](evidence/before-reschedule-bug.png) |

## 2. Kết quả kiểm thử theo spec mới (`app/docs/specs/duration-limit.md`)

| Phòng | Thao tác | Thời lượng | Phải thấy | Thấy | Bằng chứng |
|---|---|---|---|---|---|
| Phòng Mai | Đặt mới | 4 giờ (`08:00–12:00`) | Thành công | **Đạt** — `POST /api/bookings` → `201`, hiện `"Đã đặt phòng"`, dòng `id=4` trong `show:bookings` | [after-mai-4h-book.png](evidence/after-mai-4h-book.png), [after-show-bookings.txt](evidence/after-show-bookings.txt) |
| Phòng Mai | Đặt mới | 4 giờ 1 phút (`13:00–17:01`) | Từ chối | **Đạt** — `POST /api/bookings` → `400`, hiện `"Phòng Mai chỉ cho đặt tối đa 4 giờ"` | UI & Network |
| Phòng Sen | Đổi giờ | 2 giờ 1 phút (`09:00–11:01`) | Từ chối, lịch cũ còn | **Đạt** — `PATCH /api/bookings/1/reschedule` → `400`, lỗi `"Mỗi lịch dài tối đa 2 giờ"`, thẻ & DB giữ nguyên `09:00–10:00` (`cancelled_at = null`) | [after-sen-reschedule-rejected.png](evidence/after-sen-reschedule-rejected.png), [after-show-bookings.txt](evidence/after-show-bookings.txt) |
| Phòng Mai | Đổi giờ | 4 giờ (`13:00–17:00`) | Thành công | **Đạt** — `PATCH /api/bookings/2/reschedule` → `200`, thẻ cập nhật `13:00–17:00`, DB hủy `id=2` và tạo `id=5` | [after-show-bookings.txt](evidence/after-show-bookings.txt) |

## 3. Cấu trúc thư mục

- `app/` — Sản phẩm đã cập nhật spec mới ([duration-limit.md](app/docs/specs/duration-limit.md)), plan mới ([duration-limit.md](app/docs/plans/duration-limit.md)) và mã nguồn đã sửa (`server/duration.js`, `server/index.js`).
- [ai-log.md](ai-log.md) — Nhật ký giao việc theo mẫu Session 07.
- `evidence/` — Spec/plan cũ, ảnh chụp và log trước/sau khi sửa.
