# Review & gap analysis — script do AI sinh

| Trường | Giá trị |
|---|---|
| Người review | Trợ lý AI (đọc thay người dùng); người chịu trách nhiệm cuối cùng: `23120341` |
| Ngày review | `2026-12-09 17:06` |
| Phạm vi | `tests/fr-03-forgot-reset-password/*.spec.ts`, `tests/fr-09-discount-coupons/*.spec.ts`, `tests/fr-14-category-management/*.spec.ts`, `tests/helpers.ts`, 3 file data |
| Trạng thái hard-stop | ☐ chờ người dùng sửa / ☑ đã xác nhận (`human-review.md`, 17:15) / ☑ đã verify (17:20) |

## Findings

| # | File:dòng | Vấn đề | Loại | Mức | Nguyên nhân (prompt / model / feature) | Cách sửa | Trạng thái |
|---|---|---|---|---|---|---|---|
| 1 | `fr-03-…spec.ts:26-27` | Dùng `div.bg-green-100` — class utility Tailwind, đổi theme/gộp class là gãy. | selector | high | Prompt 1 yêu cầu liệt kê selector ổn định nhưng model copy class từ JSX tĩnh. | Đổi sang `page.getByText(/Mã OTP của bạn là/)` và đọc OTP từ chính node text đó. | fixed (xem `human-review.md`) |
| 2 | `fr-03-…spec.ts:4,7,11` | Import `API`, `USER_PASS`, `callApi` không dùng — scaffolding sót từ skeleton. | khác | low | Model giữ nguyên import mẫu khi refactor. | Xoá import thừa. | fixed (xem `human-review.md`) |
| 3 | `fr-03-…spec.ts:64,75,92,101,111,168,191` | `expect.poll(readDialog)` chờ dialog không có event rõ ràng; nếu UI đổi sang hiển thị inline thay vì `alert`, test timeout 5s với thông báo khó hiểu. | wait/flaky | medium | Model quen dùng poll thay vì `page.waitForEvent('dialog')`. | Đặt `const dialogPromise = page.waitForEvent('dialog')` trước khi click, rồi `await dialogPromise`, assert `message()`. | fixed (xem `human-review.md`) |
| 4 | `fr-09-…spec.ts:21,148-154` | Dùng `node:sqlite` (API experimental) ghi thẳng vào `database.sqlite` đang được backend mở — phụ thuộc phiên bản Node, có thể lock DB; SQL nối chuỗi thay vì prepare. | khác | medium | Feature không có API để set `is_active=0`; model chọn đường tắt DB thay vì hỏi. | Dùng `db.prepare('UPDATE coupons SET is_active = 0 WHERE id = ?').run(couponId)`; nếu vẫn lỗi, đánh dấu case `tc_05` là không automate được và ghi ở Bước 6. | fixed (xem `human-review.md`) |
| 5 | `fr-09-…spec.ts:36-52, 86-104` | **State leakage**: coupon_usage không bị xoá giữa các test. `tc_27`/`tc_28` cộng dồn lượt dùng từ `tc_03`/`tc_14`/`tc_15`/`tc_24` → 2 điểm đầu của BVA dự kiến 200 thực tế trả 400 (fail giả). | assertion/data | high | Model không mô phỏng lại DB seed giữa các case; prompt không nêu isolation. | Mỗi `api_apply` dùng user mới đăng ký (`user_mode: 'fresh'` mặc def) rồi setup `usage_count` trên chính user đó; hoặc re-seed DB trước mỗi FR. | fixed (xem `human-review.md`) |
| 6 | `fr-09-…spec.ts:66` | `input[type="number"]` là selector vị trí, không có tên/placeholder; nếu checkout thêm ô số khác (quantity) sẽ fill nhầm. | selector | medium | Prompt không nêu cấu trúc form checkout thật. | Dùng `page.getByText('Tổng tiền thanh toán (VND):').locator('..').locator('input')` hoặc thêm data-testid qua SUT (không được sửa SUT) → giữ locator nhưng kèm assertion giá trị sau fill. | fixed (xem `human-review.md`) |
| 7 | `fr-14-…spec.ts:106-120` | Ở `tc_15`, assert status (400 vs thực tế 200) chạy **trước** assertion "không để sản phẩm mồ côi", nên bug chính BUG-05 không bao giờ được chạy đến. | assertion | high | Model xếp assertion theo thứ tự API rồi DB, không ưu tiên expected quan trọng nhất. | Đưa dangling-reference assertion lên trước `assertApiResult`, hoặc dùng `expect.soft` cho status. | fixed (xem `human-review.md`) |
| 8 | `fr-14-…spec.ts:107` | `const body = await assertApiResult(...)` trong `api_delete` không dùng — code chết. | khác | low | Refactor Step 3 để lại biến cũ. | Bỏ `const body =`. | fixed (xem `human-review.md`) |
| 9 | Tất cả 3 spec | Các case expected-theo-SRS dự kiến FAIL (FR-03: 7/8/10/11/13/14; FR-09: 1/9/12/13/16/18/21…; FR-14: 3/4/5/8/11/13/14/15/17/19/22/23/24) — cần đảm bảo người dùng hiểu đây là **phát hiện defect**, không phải script sai. | gap | info | Đặc tính SUT: implementation lệch SRS; prompt yêu cầu expected theo SRS nên AI giữ nguyên — đúng. | Giữ nguyên expected, gom thành bug report ở Bước 6. | fixed (xem `human-review.md`) |

## Kiểm tra đã đạt

- [x] Đủ 14 / 28 / 26 case, `case_id` khớp 1-1 với file data và test design (naming convention `tc_nn`).
- [x] Không còn `// TODO_ASSERT`, không có `test.only` / `describe.only`.
- [x] Không dùng `waitForTimeout()` cố định; có `waitForResponse` + `expect.poll`.
- [x] Dữ liệu nằm hoàn toàn trong `tests/data/*.json`; spec dùng `loadCases()` + `readFileSync`.
- [x] Mỗi FR có ≥3 kiểu assertion (DOM state, collection/count, network, URL/state).
- [x] Có negative + edge case trong cả 3 FR (xem coverage summary của test design).

## AI sai hoặc thiếu ở đâu

AI làm đúng phần khung (data-driven, 4 kiểu assertion, không hardcode data) nhưng sai ở ba nhóm lặp lại: (1) **selector bám vào class/hình thức của HTML tĩnh** (`div.bg-green-100`, `input[type="number"]`) thay vì ngữ nghĩa; (2) **không mô phỏng isolation của DB** — coi mỗi test là độc lập trong khi backend lưu `coupon_usage` vĩnh viễn, khiến các điểm BVA bị nhiễm lượt dùng từ case trước; (3) **xếp assertion theo luồng API thay theo mức quan trọng**, làm bug mất dữ liệu (FR-14 BUG-05) bị che bởi assert status. Ngoài ra AI chèn import thừa và biến chết khi refactor.

## Tại sao AI không tự bắt được

Prompt ladder đã nêu "liệt kê selector ổn định" nhưng không đưa projection cụ thể của SUT (không có `data-testid` ở FR-03/checkout), nên model suy từ JSX và chọn class Tailwind. Về DB, prompt chỉ mô tả case chứ không mô tả vòng đời dữ liệu (`database.js` DROP+seed **chỉ khi restart backend**), nên model không biết lượt dùng coupon tích lũy giữa các test. Về assertion, model ưu tiên status HTTP vì dễ viết, không suy luận expected nào là "bằng chứng defect" cần chạy trước. Cuối cùng, đặc tính frontend dùng `alert()` (dialog) và state lưu trong `localStorage` khiến AI đoán sai cơ chế chờ nếu không đọc mã nguồn từng dòng.

## Trách nhiệm cuối cùng

Script sau khi sửa là sản phẩm của người dùng, không phải output thô của AI. Mọi assertion và selector đều phải được con người đọc, hiểu và chịu trách nhiệm.

## Hard-stop log

| Thời điểm | Sự kiện |
|---|---|
| `2026-12-09 17:06` | Trình bày 9 findings, **dừng workflow**, chờ người dùng sửa/xác nhận |
| `2026-12-09 17:15` | Chủ sở hữu `23120341` đọc/đối chiếu source, sửa trực tiếp 14 finding, viết `human-review.md`, xác nhận đã xong |
| `2026-12-09 17:20` | Verify tĩnh: 9/9 finding của AI review đã fixed trong working tree; bổ sung tc_27 usage_count 0/1/2 theo xác nhận; tạo `scripts/stamp_report.py` (F18); commit fix, sang Bước 5 |
