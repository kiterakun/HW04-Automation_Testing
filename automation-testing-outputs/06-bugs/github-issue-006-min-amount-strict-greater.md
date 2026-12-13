<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/6 bằng gh issue create. -->

## Title

`[BUG-006] FR-09: min_order_amount uses > instead of >=, rejecting exact-threshold orders`

## Body

**Describe the bug**
`POST /api/apply-coupon` từ chối đơn hàng có tổng **đúng bằng** `min_order_amount`. Mã nguồn dùng toán tử strict `>` tại `server.js:379`.

**Steps to reproduce**
1. `POST /api/apply-coupon {"code":"SAVE10","total_amount":300000,"user_id":<valid>}`.
2. `POST /api/apply-coupon {"code":"BIGBUY","total_amount":500000,"user_id":<valid>}`.

**Expected behavior**
HTTP 200 — SRS C3 cho phép `total >= min_order_amount` (SAVE10 giảm 30.000; BIGBUY giảm 50.000).

**Actual behavior**
HTTP 400 "Đơn hàng chưa đủ giá trị tối thiểu …". Các điểm `min-1` bị từ chối đúng, `min+1` được chấp nhận — chỉ điểm đúng-min bị loại sai.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
![BUG-006](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr09-tc_09.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_09`, `tc_16`, `tc_25`, `tc_26` trong `tests/data/fr-09-discount-coupons.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-006-min-amount-strict-greater.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/6
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
