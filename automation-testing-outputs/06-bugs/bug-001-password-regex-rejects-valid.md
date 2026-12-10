# BUG-001 — Mật khẩu hợp lệ theo FR-01 bị regex frontend từ chối

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-001` |
| FR | `FR-03 — Quên mật khẩu & Đặt lại mật khẩu` |
| Test case | `tc_03`, `tc_07`, `tc_08`, `tc_13` |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | **critical** (chặn hoàn toàn luồng đổi mật khẩu) |
| Status | open |
| GitHub issue | [#1](https://github.com/kiterakun/HW04-Automation_Testing/issues/1) |
| Screenshot | `reports/screenshots/fr03-tc_03.png`, `fr03-tc_07.png`, `fr03-tc_08.png`, `fr03-tc_13.png` |

## Precondition

- Backend :3000 + Web :5173 chạy, DB seed sạch.
- User `test@eshop.com` tồn tại; đã lấy được OTP.

## Steps to reproduce

1. Mở `http://localhost:5173/forgot-password`, nhập `test@eshop.com`, bấm **Lấy mã OTP**.
2. Nhập OTP hiển thị trên màn hình.
3. Nhập mật khẩu mới `Abc1234!` (8 ký tự, hoa/thường/số/đặc biệt — thoả FR-01) → bấm **Đặt lại mật khẩu**.
4. Lặp lại với `Abc12345!` (9 ký tự) và `NewPass123!`.

## Expected

Theo SRS FR-01: mật khẩu ≥ 8 ký tự, có ≥1 hoa, ≥1 thường, ≥1 số, ≥1 ký tự đặc biệt (`@ $ ! % * ? &`) → **đổi mật khẩu thành công**, redirect `/login`.

## Actual

Alert **"Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT."** → không đổi được mật khẩu.

Nguyên nhân trong mã nguồn: `frontend-web/src/pages/ForgotPassword.jsx:26`

```js
const flawedStrongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\s)[A-Za-z\d\s]{8,}$/;
```

Regex yêu cầu **khoảng trắng** (`\s`) và **chỉ cho phép** `[A-Za-z\d\s]` → không có ký tự đặc biệt. Thông báo lỗi lại nói ngược lại (yêu cầu ký tự đặc biệt).

## Bằng chứng

- Screenshot: `reports/screenshots/fr03-tc_03.png` (và tc_07/08/13)
- HTML report: `reports/fr-03-forgot-reset-password/{chromium,firefox,webkit}/index.html` (stamp `Run by: 23120341 | Run at: 2026-12-09T…Z`)
- Assertion fail: `tests/fr-03-forgot-reset-password/fr-03-forgot-reset-password.spec.ts` — `expect(message).toContain(exp.visible_text)`
- Report annotation gắn kèm `defect: BUG-001` trên từng test.

## Phân loại

- [x] Fail do defect của SUT (đây là bug)
- [ ] Fail do script/selector/wait

## Ghi chú

- `tc_04` (OTP sai) dùng `NewPass 123` để lỗi OTP không bị bug này che khuất — đó là lý do data tc_04 khác tc_03.
- Impact: người dùng thật **không thể** đổi mật khẩu bằng mật khẩu đúng chuẩn bảo mật; mật khẩu "qua cửa" được (vd `NewPass 123`) lại không đạt yêu cầu bảo mật của SRS.
