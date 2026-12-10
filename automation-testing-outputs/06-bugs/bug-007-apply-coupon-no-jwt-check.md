# BUG-007 — `/api/apply-coupon` không kiểm tra JWT (ẩn danh vẫn áp được mã)

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-007` |
| FR | `FR-09 — Mã Giảm Giá (Discount Coupons)` |
| Test case | `tc_12` (không token), `tc_13` (token rác) |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | **critical** (vượt qua điều kiện C4 của SRS; lỗ hổng auth) |
| Status | open |
| GitHub issue | [#7](https://github.com/kiterakun/HW04-Automation_Testing/issues/7) |
| Screenshot | `reports/screenshots/fr09-tc_12.png`, `fr09-tc_13.png` |

## Precondition

- Không cần đăng nhập. Mã `SAVE10` còn hạn trên DB seed.

## Steps to reproduce

1. `POST /api/apply-coupon {"code":"SAVE10","total_amount":500000}` — **không** header `Authorization`.
2. Gửi lại với `Authorization: Bearer abc.xyz.123`.

## Expected

SRS FR-09 điều kiện C4: đã đăng nhập (JWT hợp lệ) → **401**, không áp dụng mã.

## Actual

Cả hai lần đều **200** `success:true` (Expected: 401). Mã nguồn: `backend/server.js:363` — endpoint `app.post("/api/apply-coupon", …)` không dùng middleware `authenticateToken` và không verify JWT; khi thiếu `user_id` nó bỏ qua cả điều kiện C5 (đếm lượt dùng `server.js:386,391`).

## Bằng chứng

- Screenshot: `reports/screenshots/fr09-tc_12.png`, `fr09-tc_13.png`
- HTML report: `reports/fr-09-discount-coupons/*/index.html` (stamp `Run by: 23120341`), annotation `defect: BUG-007`
- Assertion fail: `tests/helpers.ts:68` — `expect(res.status()).toBe(expected.status)`, data `tc_12/tc_13.status = 401`

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Đây là finding F10 của human review: trước khi sửa, `tc_13` không hề gửi token nên trùng `tc_12`. Hiện tại token **được truyền** (kể cả token rác) — cả hai đều 200 nên đây là defect thật, không phải lỗi test.
