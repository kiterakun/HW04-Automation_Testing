<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/3 bằng gh issue create. -->

## Title

`[BUG-003] FR-03: Email input uses type="text" instead of type="email"`

## Body

**Describe the bug**
Ô email ở `/forgot-password` dùng `type="text"` (`ForgotPassword.jsx:50`), vi phạm FR-22 (validate HTML5 format).

**Steps to reproduce**
1. Mở `/forgot-password`.
2. Kiểm tra attribute của input đầu tiên.

**Expected behavior**
`type="email"`; `input[type="email"]` count = 1.

**Actual behavior**
`type="text"`; `input[type="email"]` count = 0.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
![BUG-003](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr03-tc_11.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_11` trong `tests/data/fr-03-forgot-reset-password.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-003-email-input-type-text.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/3
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
