# BUG-012 — POST/PUT/DELETE categories không kiểm tra role admin

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-012` |
| FR | `FR-14 — Quản lý Danh mục (CRUD)` (+ FR-12/SEC-03) |
| Test case | `tc_11` (POST user), `tc_13` (DELETE user), `tc_17` (PUT user) |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | **critical** (phá vỡ kiểm soát truy cập; user thường sửa/xoá dữ liệu quản trị) |
| Status | open |
| GitHub issue | [#12](https://github.com/kiterakun/HW04-Automation_Testing/issues/12) |
| Screenshot | `reports/screenshots/fr14-tc_11.png`, `fr14-tc_13.png`, `fr14-tc_17.png` |

## Precondition

- Token của user thường `test@eshop.com` (role=`user`).
- Danh mục tồn tại (id động từ GET).

## Steps to reproduce

1. Đăng nhập user thường lấy token.
2. `POST /api/categories {"name":"User Token Cat"}` bằng token đó.
3. `DELETE /api/categories/<id>` và `PUT /api/categories/<id> {"name":"Hacked"}` bằng token đó.

## Expected

**403** — FR-12/SEC-03 yêu cầu `role === 'admin'` trên mọi API ảnh hưởng dữ liệu (`POST/PUT/DELETE /api/categories`).

## Actual

Cả ba đều **200** (Expected: 403) → user thường **tạo, sửa và xoá** được danh mục.

Mã nguồn: `backend/server.js:249,269` — route POST/PUT/DELETE chỉ kiểm tra "có token" (hoặc không kiểm tra role), thiếu `req.user.role === 'admin'`.

## Bằng chứng

- Screenshot: `reports/screenshots/fr14-tc_11.png` (và tc_13/tc_17)
- HTML report: `reports/fr-14-category-management/*/index.html` (stamp `Run by: 23120341`), annotation `defect: BUG-012`
- Assertion fail: `tests/fr-14-category-management/fr-14-category-management.spec.ts` — `assertApiResult` kiểm status 403

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

`tc_17` khôi phục tên gốc trong `finally` để không phá seed. PUT là tham chiếu ngoài SRS FR-14 nhưng vẫn dùng để chứng minh SEC-03.
