<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/2 bằng gh issue create. -->

## Title

`[BUG-002] FR-03: Reset form missing "Confirm new password" field required by SRS`

## Body

**Describe the bug**
Form bước 2 chỉ có một ô mật khẩu; SRS FR-03 yêu cầu cả ô xác nhận và kiểm tra khớp.

**Steps to reproduce**
1. Vào `/forgot-password` → lấy OTP → quan sát form bước 2.

**Expected behavior**
Có nhãn "Xác nhận mật khẩu mới" và 2 ô `input[type=password]`; gửi khi hai ô không khớp phải bị từ chối.

**Actual behavior**
`getByText('Xác nhận mật khẩu mới')` count = 0; chỉ có 1 ô mật khẩu.

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
![BUG-002](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr03-tc_10.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_10` trong `tests/data/fr-03-forgot-reset-password.json`

**Additional context**
Xem `automation-testing-outputs/06-bugs/bug-002-missing-confirm-password-field.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/2
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
