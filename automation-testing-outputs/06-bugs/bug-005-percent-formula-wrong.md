# BUG-005 — Công thức giảm giá percent sai → discount âm, final tiền tỷ

| Trường | Giá trị |
|---|---|
| Bug ID | `BUG-005` |
| FR | `FR-09 — Mã Giảm Giá (Discount Coupons)` |
| Test case | `tc_01` (UI), `tc_22` (API, user mới), `tc_23` (checkout tích hợp) |
| Browser | chromium, firefox, webkit (cả 3) |
| Môi trường | Windows, Node v24.10.0, @playwright/test 1.58.2, commit `82c87b8` |
| Severity | **blocker** (sai tiền nghiêm trọng: đơn 500.000 bị áp mã thành 5.000.000) |
| Status | open |
| GitHub issue | [#5](https://github.com/kiterakun/HW04-Automation_Testing/issues/5) |
| Screenshot | `reports/screenshots/fr09-tc_01.png` |

## Precondition

- DB seed: `SAVE10` = 10% off, min 300.000, max 1 lần/người, hạn 2099-12-31.
- User đăng nhập (`test@eshop.com` cho tc_01/tc_23; user mới đăng ký cho tc_22), chưa dùng SAVE10.

## Steps to reproduce

1. Đăng nhập, vào Checkout, nhập tổng `500000`, mã `SAVE10`, bấm **Áp dụng** (tc_01).
2. Gọi API `POST /api/apply-coupon {"code":"SAVE10","total_amount":500000,"user_id":<mới>}` (tc_22).
3. Áp mã cho giỏ 500.000 rồi thanh toán, xem tổng trong lịch sử đơn (tc_23).

## Expected

SRS FR-09: `discount = total × discount_value / 100 = 50.000`, `final = 450.000` → UI hiện "Tiết kiệm: 50.000 ₫ / Thành tiền: 450.000 ₫".

## Actual

```
discount_amount = -4500000   (Expected: 50000)
final_amount    =  5000000   (Expected: 450000)
UI: "Tiết kiệm: -4,500,000 ₫"  (Expected: "50.000 ₫")
```

Mã nguồn: `backend/server.js:399-406`

```js
discount_amount = Math.floor(total_amount * (1 - coupon.discount_value)); // 500000 * (1 - 10) = -4.500.000
```

Công thức đúng phải là `total * discount_value / 100`. Hệ quả lan tới đơn hàng: tc_23 lưu `total_amount = 5.000.000` vào đơn.

## Bằng chứng

- Screenshot: `reports/screenshots/fr09-tc_01.png`
- HTML report: `reports/fr-09-discount-coupons/*/index.html` (stamp `Run by: 23120341`), annotation `defect: BUG-005`
- Assertion fail: `tests/fr-09-discount-coupons/fr-09-discount-coupons.spec.ts` — `expect.soft(body.discount_amount).toBe(exp.discount_amount)` + DOM "Tiết kiệm:"

## Phân loại

- [x] Fail do defect của SUT
- [ ] Fail do script

## Ghi chú

Kế thừa trực tiếp từ phân tích BVA của đồ án trước (BUG-001 theo cách đánh số cũ). Tự động hoá xác nhận lại trên đủ 3 browser.
