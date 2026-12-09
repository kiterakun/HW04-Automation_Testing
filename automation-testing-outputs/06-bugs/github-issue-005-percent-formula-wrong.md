<!-- Nội dung sẵn để paste vào GitHub Issue. Không tự publish khi chưa có xác nhận. -->

## Title

`[BUG-005] FR-09: Percent coupon formula is wrong (negative discount, final 10x)`

## Body

**Describe the bug**
`server.js:399-406` tính `total * (1 - discount_value)` cho coupon percent → discount âm hàng triệu, final gấp 10 lần tổng đơn.

**Steps to reproduce**
1. `POST /api/apply-coupon {"code":"SAVE10","total_amount":500000,"user_id":<valid>}`.

**Expected behavior**
`discount_amount = 50000`, `final_amount = 450000`.

**Actual behavior**
`discount_amount = -4500000`, `final_amount = 5000000`; UI hiện "Tiết kiệm: -4,500,000 ₫". Đơn checkout lưu total 5.000.000.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
`![BUG-005](reports/screenshots/fr09-tc_01.png)`

> Khi tạo issue trên GitHub, upload file ảnh thật và thay đường dẫn trên bằng URL ảnh của issue.

**Test case**
`tc_01`, `tc_22`, `tc_23` trong `tests/data/fr-09-discount-coupons.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-005-percent-formula-wrong.md`.

## Checklist trước khi publish

- [ ] Screenshot thật, chụp từ lần chạy (không tạo bằng AI).
- [ ] Đã đính kèm file ảnh vào issue.
- [ ] Người dùng đã xác nhận tạo issue.
