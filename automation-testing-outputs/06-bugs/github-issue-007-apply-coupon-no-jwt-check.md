<!-- Nội dung sẵn để paste vào GitHub Issue. Không tự publish khi chưa có xác nhận. -->

## Title

`[BUG-007] FR-09: /api/apply-coupon does not verify JWT (anonymous request succeeds)`

## Body

**Describe the bug**
Endpoint áp mã giảm giá không kiểm tra JWT theo SRS C4. Request không token hoặc token rác vẫn áp dụng mã thành công.

**Steps to reproduce**
1. `POST /api/apply-coupon {"code":"SAVE10","total_amount":500000,"user_id":2}` — không header `Authorization`.
2. Gửi lại với `Authorization: Bearer abc.xyz.123`.

**Expected behavior**
HTTP 401, không áp dụng mã.

**Actual behavior**
HTTP 200 `success:true` ở cả hai trường hợp. Mã nguồn: `server.js:363` không dùng middleware `authenticateToken`; thiếu `user_id` còn bỏ qua kiểm tra giới hạn lượt dùng C5.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
`![BUG-007](reports/screenshots/fr09-tc_12.png)`

> Khi tạo issue trên GitHub, upload file ảnh thật và thay đường dẫn trên bằng URL ảnh của issue.

**Test case**
`tc_12`, `tc_13` trong `tests/data/fr-09-discount-coupons.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-007-apply-coupon-no-jwt-check.md`.

## Checklist trước khi publish

- [ ] Screenshot thật, chụp từ lần chạy (không tạo bằng AI).
- [ ] Đã đính kèm file ảnh vào issue.
- [ ] Người dùng đã xác nhận tạo issue.
