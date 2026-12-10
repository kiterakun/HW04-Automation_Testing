# BUG-011 — Tên danh mục dạng số (sai kiểu) vẫn được chấp nhận

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-011` |
| FR | `FR-14 — Quản lý Danh mục (CRUD)` |
| Test case | `tc_08` |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | minor (dữ liệu bẩn; không crash nhưng vi phạm miền giá trị của tên) |
| Status | open |
| GitHub issue | [#11](https://github.com/kiterakun/HW04-Automation_Testing/issues/11) |
| Screenshot | `reports/screenshots/fr14-tc_08.png` |

## Precondition

- Token admin hợp lệ.

## Steps to reproduce

1. `POST /api/categories {"name":12345}` (số, không phải chuỗi).

## Expected

**400**, từ chối — tên phải là chuỗi ký tự.

## Actual

**200** `"Category created"` (Expected: 400) → `12345` được lưu thẳng vào cột TEXT, GET trả về dạng số.

Mã nguồn: cùng route với BUG-010 (`backend/server.js:249-251`) — không kiểm tra `typeof name === 'string'`; SQLite linh hoạt kiểu dữ liệu.

## Bằng chứng

- Screenshot: `reports/screenshots/fr14-tc_08.png`
- HTML report: `reports/fr-14-category-management/*/index.html` (stamp `Run by: 23120341`), annotation `defect: BUG-011`
- Assertion fail: `tests/fr-14-category-management/fr-14-category-management.spec.ts:87` — `assertApiResult` kiểm status 400

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Tách riêng khỏi BUG-010 vì nguyên nhân là thiếu kiểm tra kiểu, không phải thiếu kiểm tra rỗng.
