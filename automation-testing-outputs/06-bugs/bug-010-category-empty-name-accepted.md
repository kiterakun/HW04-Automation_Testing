# BUG-010 — Danh mục tên rỗng/thiếu/khoảng trắng vẫn được tạo (thiếu validation)

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-010` |
| FR | `FR-14 — Quản lý Danh mục (CRUD)` |
| Test case | `tc_03` (`{name:""}`), `tc_04` (thiếu field), `tc_05` (`{name:"   "}`), `tc_19` (BVA min−1) |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | major (vi phạm trực tiếp FR-14 "Tên danh mục là bắt buộc, không được để trống") |
| Status | open |
| GitHub issue | [#10](https://github.com/kiterakun/HW04-Automation_Testing/issues/10) |
| Screenshot | `reports/screenshots/fr14-tc_03.png`, `fr14-tc_04.png`, `fr14-tc_05.png`, `fr14-tc_19.png` |

## Precondition

- Token admin hợp lệ.

## Steps to reproduce

1. `POST /api/categories {"name":""}` bằng token admin → ghi status.
2. `POST /api/categories {}` (thiếu field name).
3. `POST /api/categories {"name":"   "}` (chỉ khoảng trắng).

## Expected

**400**, từ chối tạo — tên bắt buộc, không rỗng sau khi trim.

## Actual

Cả ba đều **200** `"Category created"` (Expected: 400) → danh mục rỗng/thiếu/khoảng trắng được lưu vào DB.

Mã nguồn: `backend/server.js:249-251` (route `POST /api/categories`) — không validate `name`; `backend/database.js:23-26` cột `name TEXT` cho phép NULL.

## Bằng chứng

- Screenshot: `reports/screenshots/fr14-tc_03.png` (và tc_04/05/19)
- HTML report: `reports/fr-14-category-management/*/index.html` (stamp `Run by: 23120341`), annotation `defect: BUG-010`
- Assertion fail: `tests/fr-14-category-management/fr-14-category-management.spec.ts:87` — `assertApiResult` kiểm status 400

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Đây là kế thừa BUG-01/BUG-02 của phân tích Domain trước đây — automation chỉ tái xác nhận bằng bằng chứng chạy thật.
