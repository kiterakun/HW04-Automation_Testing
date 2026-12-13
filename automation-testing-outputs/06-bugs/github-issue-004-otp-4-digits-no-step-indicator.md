<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/4 bằng gh issue create. -->

## Title

`[BUG-004] FR-03/SEC-07: OTP has only 4 digits and no step indicator`

## Body

**Describe the bug**
`POST /api/forgot-password` sinh OTP 4 chữ số (`server.js:72`) thay vì 6 chữ số theo SEC-07; UI không có Step Indicator "Bước 1 / 2".

**Steps to reproduce**
1. `POST /api/forgot-password {"email":"test@eshop.com"}` → đọc resetToken.
2. Mở `/forgot-password` → tìm "Bước 1 / 2".

**Expected behavior**
OTP 6 chữ số (`/^\d{6}$/`); UI hiển thị chỉ báo bước.

**Actual behavior**
`resetToken` = "1264" (length 4); không tìm thấy text "Bước 1 / 2".

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
![BUG-004](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr03-tc_14.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_14` trong `tests/data/fr-03-forgot-reset-password.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-004-otp-4-digits-no-step-indicator.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/4
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
