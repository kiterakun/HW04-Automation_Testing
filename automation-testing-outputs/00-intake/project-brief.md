# Project brief — Automation testing

| Trường | Giá trị |
|---|---|
| Người thực hiện | `23120341` |
| Ngày bắt đầu | `2026-12-09 16:55` |
| SUT | EShop — repo local `D:/save/Learn/Test/HW04/eshop-sut`; Backend `http://localhost:3000`; Web `http://localhost:5173`; Admin `http://localhost:5174` |
| Stack | Playwright + TypeScript |
| Reporter | Playwright HTML reporter |
| Browser | chromium, firefox, webkit |
| Repo git chứa script | `D:/save/Learn/Test/HW04/HW04-Automation_Testing` (đang ở nhánh `master`, chưa có commit) |
| Ghi chú chung | Cách tiếp cận **hybrid**: happy path thao tác UI thật, case biên/negative gọi API qua Playwright `request`. User xác nhận sẽ để skill khởi động server ở Bước 5. `[StudentID]` được thay bằng `23120341` khi stamp report. |

## FR cần automate

| FR ID | Tên FR | Pool/nhóm | Nguồn FR | Nguồn test case | Số case hiện có | Đã xác nhận |
|---|---|---|---|---|---|---|
| FR-03 | Quên mật khẩu & Đặt lại mật khẩu (2 bước) | A | `2026.HW04.Automation Testing_En.md` + `eshop-sut/README.md` | `forgot-reset-password-feature/` (Domain 5 + BVA 3); bổ sung 6 case từ SRS + source code | 8 → 14 | ☑ |
| FR-09 | Mã Giảm Giá (Discount Coupons) | B | `2026.HW04.Automation Testing_En.md` + `eshop-sut/README.md` | `discount-coupons-feature/` (Domain 24 + BVA 4) | 28 | ☑ |
| FR-14 | Quản lý Danh mục (Category CRUD) | C | `2026.HW04.Automation Testing_En.md` + `eshop-sut/README.md` | `category-management-feature/` (Domain 18 + BVA 8) | 26 | ☑ |

> Cả 3 FR đều thuộc Pool A/B/C đúng yêu cầu "một FR mỗi pool". Không khoá vào HW02: nguồn case là các thư mục `*-feature/` có sẵn trong workspace, đã đối chiếu với SRS và mã nguồn SUT.

## Cấu hình đã chốt

- Số FR: 3 (FR-03, FR-09, FR-14)
- Số case mục tiêu mỗi FR: ≥ 12 (FR-03 = 14 sau bổ sung; FR-09 = 28; FR-14 = 26)
- Số lần chạy dự kiến: 3 FR × 3 browser = 9
- Yêu cầu stamp report: `Run by: 23120341` + ISO timestamp
- Số commit test-script mục tiêu: ≥ 8 (kế hoạch 9)
- AI Audit: **không nằm trong skill này** — người dùng tự chạy skill audit riêng khi cần

## Điểm đặc biệt đã phát hiện (cần phản ánh trong test design)

- **FR-03**: SRS quy định OTP 6 chữ số, implementation sinh 4 chữ số (`server.js:72`) và UI ghi "Mã OTP (4 số)"; SRS yêu cầu trường Xác nhận mật khẩu nhưng UI không có; regex mật khẩu ở `ForgotPassword.jsx:26` yêu cầu khoảng trắng và **cấm ký tự đặc biệt**, trái ngược thông báo lỗi và SRS; backend không kiểm tra hạn OTP (SEC-07).
- **FR-09**: SRS dùng `>=` cho ngưỡng `min_order_amount`, implementation dùng `>` (`server.js:379`); công thức percent sai dẫn đến `final_amount` âm; endpoint không kiểm tra JWT.
- **FR-14**: backend không validate tên rỗng/kiểu dữ liệu và không kiểm tra `role = 'admin'` trên POST/PUT/DELETE; DELETE id không tồn tại trả 200 thay vì 404.

## Cây output dự kiến

```text
automation-testing-outputs/
├── PROGRESS.md
├── 00-intake/project-brief.md
├── 01-test-design/<fr-slug>-test-design.md
├── 04-review/review-and-gap-analysis.md
├── 05-runs/run-manifest.md
└── 06-bugs/bug-*.md, github-issue-*.md
HW04-Automation_Testing/
├── tests/<fr-slug>/<fr-slug>.spec.ts
├── tests/data/<fr-slug>.json
└── reports/<fr-slug>/<browser>/
```

> Docs được đặt **trong repo** để mọi bước đều có commit truy vết được (kể cả commit chỉ đổi doc), thống nhất với `references/commit-discipline.md`.

## Lịch sử xác nhận

| Ngày | Người xác nhận | Nội dung |
|---|---|---|
| `2026-12-09 16:55` | Chủ sở hữu mã `23120341` | FR list (FR-03/09/14), nguồn case, bổ sung 6 case FR-03, hybrid UI+API, StudentID, repo `HW04-Automation_Testing`, tự khởi động server, commit từng bước |
