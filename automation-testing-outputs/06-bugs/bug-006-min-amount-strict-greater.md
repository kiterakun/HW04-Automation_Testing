# BUG-006 — Ngưỡng min_order_amount dùng `>` thay vì `>=` (loại đúng biên)

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-006` |
| FR | `FR-09 — Mã Giảm Giá (Discount Coupons)` |
| Test case | `tc_09` (SAVE10 @300.000), `tc_16` (BIGBUY @500.000), `tc_25` (BVA SAVE10), `tc_26` (BVA BIGBUY) |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | major (từ chối hợp lệ ngay tại ngưỡng tối thiểu — đúng điểm biên quan trọng nhất) |
| Status | open |
| GitHub issue | [#6](https://github.com/kiterakun/HW04-Automation_Testing/issues/6) |
| Screenshot | `reports/screenshots/fr09-tc_09.png`, `fr09-tc_16.png` |

## Precondition

- User mới đăng ký (chưa dùng mã). Coupon `SAVE10` (min 300.000) / `BIGBUY` (min 500.000).

## Steps to reproduce

1. `POST /api/apply-coupon {"code":"SAVE10","total_amount":300000}` → ghi status.
2. `POST /api/apply-coupon {"code":"BIGBUY","total_amount":500000}`.
3. Lặp lại quanh biên: 299.999 (min−1), 300.001 (min+1) cho SAVE10; 499.999/500.001 cho BIGBUY (tc_25/tc_26 — các điểm này **đều pass**, chỉ điểm đúng-min fail).

## Expected

SRS FR-09 điều kiện C3: `total >= min_order_amount` → total đúng **bằng** min phải **thành công** (200, giảm 30.000/50.000).

## Actual

```
Expected: 200    Received: 400   ("Đơn hàng chưa đủ giá trị tối thiểu …")
```

Mã nguồn: `backend/server.js:379` — `if (total_amount > coupon.min_order_amount)` (so sánh strict). Các điểm `min+1` đều pass, chứng tỏ lỗi nằm đúng toán tử, không phải dữ liệu.

## Bằng chứng

- Screenshot: `reports/screenshots/fr09-tc_09.png`, `fr09-tc_16.png`
- HTML report: `reports/fr-09-discount-coupons/*/index.html` (stamp `Run by: 23120341`), annotation `defect: BUG-006`
- Assertion fail: `tests/fr-09-discount-coupons/fr-09-discount-coupons.spec.ts` — `expect(res.status()).toBe(exp.status)` trong `assertApiResult`

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Đây là case "expected theo SRS" kinh điển: sửa expected cho khớp implementation (= 400) sẽ che mất defect, nên suite giữ nguyên 200.
