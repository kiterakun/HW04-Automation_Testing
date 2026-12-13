<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/8 bằng gh issue create. -->

## Title

`[BUG-008] FR-09: Expired coupon below threshold reports wrong error`

## Body

**Describe the bug**
Coupon đã hết hạn nhưng tổng đơn dưới ngưỡng lại báo "chưa đủ giá trị tối thiểu" thay vì "mã đã hết hạn", gây hiểu lầm nguyên nhân bị từ chối.

**Steps to reproduce**
1. `POST /api/apply-coupon {"code":"EXPIRED","total_amount":50000,"user_id":<valid>}`.

**Expected behavior**
HTTP 400 với thông báo "Mã giảm giá đã hết hạn" (C2).

**Actual behavior**
HTTP 400 với thông báo "Đơn hàng chưa đủ giá trị tối thiểu 100,000 ₫ để áp dụng mã này". Mã nguồn kiểm tra hết hạn trong nhánh `total > min` tại `server.js:379-384`.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
![BUG-008](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr09-tc_18.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_18` trong `tests/data/fr-09-discount-coupons.json` (đối chứng `tc_19` pass với thông báo hết hạn đúng)

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-008-expired-error-priority.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/8
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
