# Test design — `FR-03 — Quên mật khẩu & Đặt lại mật khẩu`

| Trường | Giá trị |
|---|---|
| FR ID | `FR-03` (Pool A) |
| Tên FR | Quên mật khẩu & Đặt lại mật khẩu (2 bước) |
| SUT / trang | `http://localhost:5173/forgot-password` + API `POST /api/forgot-password`, `POST /api/reset-password` |
| Nguồn case | `forgot-reset-password-feature/domain-testing/test-cases.md` (5), `forgot-reset-password-feature/bva/test-cases.md` (3), bổ sung 6 case từ `eshop-sut/README.md` FR-03/FR-22/SEC-07 + source code (đã được chủ sở hữu xác nhận) |
| Người xác nhận | `23120341` |
| Ngày xác nhận | `2026-12-09 16:55` |
| File spec dự kiến | `tests/fr-03-forgot-reset-password/fr-03-forgot-reset-password.spec.ts` |
| File data dự kiến | `tests/data/fr-03-forgot-reset-password.json` |

## Danh sách test case (14)

| ID | Loại | Precondition | Steps | Expected (theo SRS) | Data key | Nguồn |
|---|---|---|---|---|---|---|
| TC-01 | positive | `test@eshop.com` tồn tại | 1. Vào `/forgot-password`<br>2. Nhập email, bấm "Lấy mã OTP" | Chuyển bước 2; hiển thị "Mã OTP của bạn là: <6 chữ số>"; Step Indicator "Bước 2 / 2" | `tc_01` | DT-01 + SRS FR-03 |
| TC-02 | negative | Không có | Nhập `notfound@eshop.com`, bấm "Lấy mã OTP" | Alert "Lỗi: User not found"; ở lại bước 1 | `tc_02` | DT-02 |
| TC-03 | positive | Đã lấy OTP ở TC-01 | Nhập OTP đúng, mật khẩu mới `NewPass123!`, xác nhận khớp, submit | Alert "Đổi mật khẩu thành công!"; redirect `/login`; đăng nhập được bằng mật khẩu mới | `tc_03` | DT-03 |
| TC-04 | negative | Có OTP | Nhập OTP sai `9999`, mật khẩu hợp lệ | Alert "Mã OTP không đúng hoặc có lỗi xảy ra."; không redirect | `tc_04` | DT-04 |
| TC-05 | negative | Có OTP | Nhập `Ab1!` (4 ký tự) | Cảnh báo mật khẩu yếu; từ chối submit | `tc_05` | DT-05 |
| TC-06 | edge | Có OTP | Mật khẩu 7 ký tự `Abc12!` (min−1) | Từ chối: chưa đạt 8 ký tự | `tc_06` | BVA-01 |
| TC-07 | edge | Có OTP | Mật khẩu 8 ký tự `Abc1234!` (min) — chuẩn SRS FR-01 | Chấp nhận, đổi mật khẩu thành công | `tc_07` | BVA-02 |
| TC-08 | edge | Có OTP | Mật khẩu 9 ký tự `Abc12345!` (min+1) — chuẩn SRS FR-01 | Chấp nhận, đổi mật khẩu thành công | `tc_08` | BVA-03 |
| TC-09 | negative | User B có OTP riêng; user A có OTP khác | Gửi `email = B`, `resetToken = OTP của A` tới `/api/reset-password` | 400 "Invalid token or email"; mật khẩu B không đổi (OTP chỉ hợp lệ cho email đã yêu cầu) | `tc_09` | EXT-01 — SRS FR-03 |
| TC-10 | negative | Có OTP | Form bước 2 phải có ô "Xác nhận mật khẩu mới"; nhập giá trị không khớp | Có ô xác nhận; hệ thống từ chối khi hai ô không khớp | `tc_10` | EXT-02 — SRS FR-03, FR-22 |
| TC-11 | negative | Không có | (a) email `not-an-email`; (b) email `""` | Trường email có `type="email"` và chặn định dạng sai/rỗng trước khi submit | `tc_11` | EXT-03 — SRS FR-22 |
| TC-12 | negative | Đã đổi mật khẩu thành công ở TC-03 | Dùng lại OTP cũ của TC-03 lần nữa | 400 "Invalid token or email" (OTP vô hiệu hoá sau khi dùng) | `tc_12` | EXT-04 — SEC-07 |
| TC-13 | negative | Có OTP | Mật khẩu `StrongP@ss1` (11 ký tự, có hoa/thường/số/đặc biệt, không có khoảng trắng) | Chấp nhận theo SRS FR-01 (ký tự đặc biệt `@` hợp lệ) | `tc_13` | EXT-05 — SRS FR-01 + source `ForgotPassword.jsx:26` |
| TC-14 | edge | Chưa yêu cầu OTP | Quan sát bước 1 và OTP sau khi yêu cầu | Bước 1 hiển thị "Bước 1 / 2"; bước 2 hiển thị "Bước 2 / 2"; OTP đúng **6 chữ số** | `tc_14` | EXT-06 — SRS FR-03, SEC-07 |

## Coverage summary

| Loại | Số case | Tỷ lệ |
|---|---|---|
| Positive | 2 (TC-01, 03) | 2/14 |
| Negative | 8 (TC-02, 04, 05, 09, 10, 11, 12, 13) | 8/14 |
| Edge | 4 (TC-06, 07, 08, 14) | 4/14 |
| **Tổng** | **14** | 100% |

> TC-07/08/14 vừa là edge vừa là positive; được đếm vào edge để tránh đụng loại.

## Assertion dự kiến

| Kiểu assertion | Dùng cho case | Ghi chú |
|---|---|---|
| DOM state (`toHaveText` / `toBeVisible` / `toHaveAttribute`) | TC-01, 02, 10, 11, 14 | Kiểm tra message OTP, alert lỗi, ô xác nhận, `type` của email, step indicator |
| Collection / count (`toHaveCount` / `toContainText`) | TC-01, 10, 14 | Đếm số bước/ô input, tìm text indicator trong danh sách node |
| Network response (`expect(response).toBeOK()` / `status()` / payload) | TC-03, 09, 12, 13 | Kiểm tra status 200/400 và thông báo lỗi từ API |
| URL / state (`toHaveURL`) | TC-03 | Redirect về `/login` |

## Nguồn & xác nhận

- [x] Đã đọc SUT/docs/source cho FR này (`server.js:68-98`, `ForgotPassword.jsx`).
- [x] Đã đối chiếu case với tài liệu trước — không chép máy móc; 6 case mới được suy ra từ SRS.
- [x] Chủ sở hữu mã `23120341` đã xác nhận bổ sung 6 case (xem project brief).

## Ghi chú đặc biệt

- Expected result luôn theo **SRS**, không chỉnh theo implementation — các case TC-07, 08, 10, 11, 13, 14 dự kiến **FAIL** và sẽ trở thành bug ở Bước 6.
- Implementation sinh OTP 4 chữ số (`server.js:72`) trong khi SRS/SEC-07 yêu cầu 6; không có hạn OTP; không có ô xác nhận mật khẩu; regex mật khẩu `ForgotPassword.jsx:26` yêu cầu `\s` và cấm ký tự đặc biệt.
- TC-03/TC-12 đổi mật khẩu thật của user test → cần khôi phục `Test1234!` hoặc re-seed DB giữa các lần chạy. Script sẽ gọi API reset về mật khẩu gốc ở `afterAll`.
- TC-09 cần 2 user (seed `test@eshop.com` + `admin@eshop.com`) và OTP của từng user; setup bằng API.
