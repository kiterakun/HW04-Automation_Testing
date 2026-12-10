# BUG-014 — Xoá danh mục còn sản phẩm tham chiếu → sản phẩm mồ côi

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-014` |
| FR | `FR-14 — Quản lý Danh mục (CRUD)` |
| Test case | `tc_15` |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | **critical** (toàn vẹn dữ liệu: sản phẩm trỏ tới danh mục không còn tồn tại) |
| Status | open |
| GitHub issue | [#14](https://github.com/kiterakun/HW04-Automation_Testing/issues/14) |
| Screenshot | `reports/screenshots/fr14-tc_15.png` |

## Precondition

- DB seed: danh mục `Điện thoại` (id=1) có 2 sản phẩm tham chiếu (`category_id=1`) — test lấy id động từ `GET /api/products[0].category_id`, không hardcode.
- Token admin hợp lệ.

## Steps to reproduce

1. `GET /api/products` → lấy `category_id` của sản phẩm đầu tiên.
2. `DELETE /api/categories/<category_id>` bằng token admin.
3. `GET /api/products` lần nữa → kiểm tra còn sản phẩm nào giữ `category_id` vừa xoá không.

## Expected

Hệ thống **chặn xoá** (400/409) hoặc xử lý tham chiếu (gán lại danh mục) — tuyệt đối không để sản phẩm trỏ tới danh mục đã biến mất.

## Actual

```
Error: không được để sản phẩm mồ côi
expect(received).toHaveLength(expected)
Expected length: 0   Received length: 2  (qua assertion đầu tiên, trước assert status)
```

DELETE trả **200 "Category deleted"**; sau đó `GET /api/products` vẫn thấy các sản phẩm giữ `category_id` đã xoá (dangling reference).

Mã nguồn: `backend/server.js:269` — DELETE không kiểm tra sản phẩm tham chiếu, không có FK constraint/`ON DELETE` trong `database.js:23-27,63-71`.

## Bằng chứng

- Screenshot: `reports/screenshots/fr14-tc_15.png`
- HTML report: `reports/fr-14-category-management/*/index.html` (stamp `Run by: 23120341`), annotation `defect: BUG-014`
- Assertion fail: `tests/fr-14-category-management/fr-14-category-management.spec.ts:118` — `await expect(dangling, 'không được để sản phẩm mồ côi').toHaveLength(0)` (đặt **trước** assert status — human review finding F7)

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Đây là bug được phát hiện sớm nhất nhờ thứ tự assertion đúng của human review: nếu assert status (400 vs 200) chạy trước, bằng chứng mất dữ liệu này sẽ không bao giờ được thực thi.
