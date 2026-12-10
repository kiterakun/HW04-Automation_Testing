# BUG-013 — DELETE id không tồn tại trả 200 "Category deleted" thay vì 404

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-013` |
| FR | `FR-14 — Quản lý Danh mục (CRUD)` |
| Test case | `tc_14` (9999), `tc_22` (0), `tc_23` (−1), `tc_24` (max+1) |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | major (API "nói dối" — client tưởng đã xoá thành công) |
| Status | open |
| GitHub issue | [#13](https://github.com/kiterakun/HW04-Automation_Testing/issues/13) |
| Screenshot | `reports/screenshots/fr14-tc_14.png`, `fr14-tc_22.png`, `fr14-tc_23.png`, `fr14-tc_24.png` |

## Precondition

- Token admin hợp lệ. Các id dùng trong test đều **không tồn tại** trong DB.

## Steps to reproduce

1. `DELETE /api/categories/9999` bằng token admin → ghi status/message.
2. Lặp lại với id `0`, `-1`, và `max+1` (lấy max hiện tại + 1 từ GET).

## Expected

**404 Not Found** — không xoá được gì thì phải báo rõ cho client.

## Actual

Cả bốn đều **200** `{"message":"Category deleted"}` (Expected: 404).

Mã nguồn: `backend/server.js:269` — handler DELETE không kiểm tra `this.changes` sau `db.run(DELETE …)`; khác với `/api/reset-password` (đã kiểm tra `this.changes === 0`).

## Bằng chứng

- Screenshot: `reports/screenshots/fr14-tc_14.png` (và tc_22/23/24). Ảnh tc_24 chụp ở lần chạy bổ sung với `max=3 → DELETE /4`; assertion matrix dùng `id=15` cố định — cả hai đều 200 thay vì 404 nên cùng một defect.
- HTML report: `reports/fr-14-category-management/*/index.html` (stamp `Run by: 23120341`), annotation `defect: BUG-013`
- Assertion fail: `tests/fr-14-category-management/fr-14-category-management.spec.ts` — `assertApiResult` kiểm status 404

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Là lỗi "success lie" đặc trưng của REST API — đặc biệt nguy hiểm khi client dùng kết quả DELETE để cập nhật UI.
