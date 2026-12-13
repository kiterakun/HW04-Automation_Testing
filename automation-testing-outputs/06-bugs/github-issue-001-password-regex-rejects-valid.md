<!-- Đã publish: https://github.com/kiterakun/HW04-Automation_Testing/issues/1 bằng gh issue create. -->

## Title

`[BUG-001] FR-03: Password reset rejects valid FR-01 passwords (regex requires space, forbids special chars)`

## Body

**Describe the bug**
Mật khẩu đúng chuẩn SRS FR-01 (≥8 ký tự, hoa/thường/số/ký tự đặc biệt) bị frontend từ chối khi đặt lại mật khẩu. Regex tại `ForgotPassword.jsx:26` yêu cầu khoảng trắng và chỉ cho phép `[A-Za-z\d\s]`.

**Steps to reproduce**
1. Vào `/forgot-password`, nhập `test@eshop.com`, bấm Lấy mã OTP.
2. Nhập OTP hiển thị, mật khẩu mới `Abc1234!`, bấm Đặt lại mật khẩu.

**Expected behavior**
Đổi mật khẩu thành công, redirect `/login`.

**Actual behavior**
Alert: "Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT."

**Environment**
- Browser: chromium / firefox / webkit
- OS: Windows 11
- Playwright: 1.58.2
- Commit: 82c87b8
- Run by: 23120341 — 2026-12-09T12:33:50Z

**Screenshot**
![BUG-001](https://raw.githubusercontent.com/kiterakun/HW04-Automation_Testing/master/reports/screenshots/fr03-tc_03.png)

> Ảnh defect thật chụp từ request/DOM trong lần chạy Playwright; host tại raw.githubusercontent.com — không phải ảnh do AI tạo.

**Test case**
`tc_03`, `tc_07`, `tc_08`, `tc_13` trong `tests/data/fr-03-forgot-reset-password.json`

**Additional context**
HTML report đã stamp `Run by: 23120341` tại `reports/fr-03-forgot-reset-password/*/index.html`; xem `automation-testing-outputs/06-bugs/bug-001-password-regex-rejects-valid.md`.

## Checklist trước khi publish

- [x] Published: https://github.com/kiterakun/HW04-Automation_Testing/issues/1
- [x] Đã đính kèm ảnh defect thật (raw.githubusercontent.com).
- [x] Người dùng đã xác nhận tạo issue.
