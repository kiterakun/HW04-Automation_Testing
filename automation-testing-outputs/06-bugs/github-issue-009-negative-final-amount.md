<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/9 bằng gh issue create. -->

## Title

`[BUG-009] FR-09: Fixed coupon larger than order returns negative final_amount`

## Body

**Describe the bug**
Coupon fixed có giá trị lớn hơn tổng đơn trả `final_amount` âm vì server không clamp tại `server.js:403-406`.

**Steps to reproduce**
1. Admin tạo coupon fixed `FIXBIG…` với `discount_value=500000`, `min_order_amount=0`.
2. `POST /api/apply-coupon {"code":"FIXBIG…","total_amount":100000,"user_id":2}`.

**Expected behavior**
Không trả final âm: từ chối mã hoặc giảm tối đa bằng total (`final_amount = 0`).

**Actual behavior**
HTTP 200 với `discount_amount=500000`, `final_amount=-400000`.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
![BUG-009](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr09-tc_21.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_21` trong `tests/data/fr-09-discount-coupons.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-009-negative-final-amount.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/9
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
