# Human review — script automation do AI sinh (FR-03 / FR-09 / FR-14)

| Trường | Giá trị |
|---|---|
| Người review | Chủ sở hữu mã `23120341` (đọc, đối chiếu mã nguồn SUT, sửa trực tiếp) |
| Ngày review | `2026-12-09 17:15` |
| Đối tượng review | `tests/fr-03-forgot-reset-password/*.spec.ts`, `tests/fr-09-discount-coupons/*.spec.ts`, `tests/fr-14-category-management/*.spec.ts`, `tests/helpers.ts`, `tests/data/*.json`, `playwright.config.ts` |
| Tài liệu tham chiếu | `review-and-gap-analysis.md` (9 findings, ở trạng thái `pending`), `01-test-design/*.md`, `00-intake/project-brief.md`, mã nguồn SUT (`server.js`, `ForgotPassword.jsx`, `Checkout.jsx`, `database.js`) |
| Mức độ xác minh | **Static review + sửa code**. Chưa chạy runtime ở bước này (server chưa khởi động, chưa cài `node_modules`) → xác minh bằng execution ở Bước 5 là bắt buộc. |
| Trách nhiệm | Script cuối cùng là sản phẩm của `23120341`, không phải output thô của AI. |

---

## 1. Kết luận ngắn

AI dựng đúng khung **data-driven + 4 kiểu assertion + hybrid UI/API**, nhưng sai ở bốn nhóm: (1) selector bám class/form của HTML tĩnh thay vì ngữ nghĩa; (2) **giả định mỗi test độc lập** trong khi SUT lưu `coupon_usage` vĩnh viễn và một case xoá sạch `categories`; (3) assertion được xếp theo *thứ tự gọi API* thay vì theo *mức độ là bằng chứng defect*; (4) "đủ 3 kiểu assertion" được hiểu thành *thêm assertion cho đủ số lượng*, dẫn tới assertion rỗng/không liên quan.

Tôi đã **sửa trực tiếp 14 finding** (9 của AI review + 5 phát hiện mới) và **chấp nhận 3 tech debt có kiểm soát**. Một gap **blocking nằm ngoài 3 spec** là chưa có `scripts/stamp_report.py` để ghi `Run by: 23120341` + ISO timestamp vào HTML report — phải xử lý trước Bước 5.

---

## 2. Findings và fix đã áp dụng

### 2.1 Xác nhận lại các finding của AI review (đều đã sửa)

| # | Vị trí (trước sửa) | Vấn đề | Loại / Mức | Nguyên nhân | Fix đã áp dụng | Trạng thái |
|---|---|---|---|---|---|---|
| F1 | `fr-03.spec.ts:26-27,53` | `div.bg-green-100` — class utility Tailwind, đổi theme là gãy | selector / high | Prompt yêu cầu "liệt kê selector ổn định" nhưng không đưa projection DOM của SUT → model copy class từ JSX (`ForgotPassword.jsx:65`) | `page.getByText(/Mã OTP của bạn là/)`; đọc OTP từ `textContent()` của chính node đó | ✅ fixed |
| F2 | `fr-03.spec.ts:4,7,11,15` | Import thừa `API`, `USER_PASS`, `callApi`, `ADMIN_*`, `captureDialog` | khác / low | Model giữ import skeleton sau khi refactor | Xoá toàn bộ import không dùng | ✅ fixed |
| F3 | `fr-03.spec.ts:60,73,90,99,108,166,189` | `expect.poll(readDialog)` đọc biến closure, không có event rõ ràng → timeout 5s khó hiểu nếu UI đổi sang inline message | wait / medium | Model quen poll thay vì `page.waitForEvent('dialog')` | Helper `submitAndReadDialog()` đăng ký `waitForEvent` **trước** click, rồi `accept()` và assert `dialog.message()` | ✅ fixed |
| F4 | `fr-09.spec.ts:148-154` | `node:sqlite` ghi thẳng `database.sqlite`, nối chuỗi SQL, không dọn coupon khi assertion fail | khác / medium | Không có API set `is_active=0`; model chọn đường tắt DB thay vì hỏi | `db.prepare('UPDATE coupons SET is_active = 0 WHERE id = ?').run(couponId)` + `DELETE` coupon trong `finally` | ✅ fixed (còn prerequisite Node ≥ 22 — xem §5) |
| F5 | `fr-09.spec.ts:36-52,86-104` | **State leakage**: `coupon_usage` cộng dồn; các điểm BVA `usage_count: 0` trả 400 thay vì 200 | data/assertion / high | Prompt mô tả case nhưng không mô tả vòng đời dữ liệu (seed DB **chỉ khi restart backend**, `server.js:388` đếm usage theo `user_id`) | `setupUser()` mặc định đăng ký **user mới cho mỗi point**; data đổi `"user_mode": "user"` → `"fresh"` (21 chỗ), bỏ `user_id: 2` | ✅ fixed |
| F6 | `fr-09.spec.ts:66` | `input[type="number"]` — selector vị trí, dễ fill nhầm nếu checkout thêm ô số | selector / medium | Prompt không đưa cấu trúc form checkout thật | `page.getByText('Tổng tiền thanh toán (VND):').locator('..').locator('input')` | ✅ fixed |
| F7 | `fr-14.spec.ts:107,115-120` | Ở `tc_15`, assert status (400 vs 200) chạy trước assert "không để sản phẩm mồ côi" → BUG-05 bị che | assertion / high | Model xếp assertion theo luồng API (status rồi DB), không theo mức quan trọng | Đưa assertion dangling-reference **lên trước** `assertApiResult` | ✅ fixed |
| F8 | `fr-14.spec.ts:107` | `const body = await assertApiResult(...)` không dùng | khác / low | Sót biến sau refactor Step 3 | Bỏ `const body =` | ✅ fixed |
| F9 | Cả 3 spec | Nhiều case expected-theo-SRS sẽ FAIL — đây là **phát hiện defect**, không phải script sai | gap / info | Implementation lệch SRS; prompt yêu cầu expected theo SRS → AI giữ nguyên (đúng) | Giữ expected, gom thành bug report ở Bước 6 | ✅ confirmed (xem §3) |

### 2.2 Finding mới do human review phát hiện (AI review bỏ sót)

| # | Vị trí | Vấn đề | Loại / Mức | Nguyên nhân | Fix đã áp dụng | Trạng thái |
|---|---|---|---|---|---|---|
| F10 | `fr-09.spec.ts:88,95-99` | `setupUser()` trả `token` nhưng lời gọi `/api/apply-coupon` **không truyền token**. Hệ quả: `user_mode: 'malformed'` (`tc_13`) không bao giờ được gửi tới server → test trùng hẳn với `tc_12` (`none`), dù server `apply-coupon` vốn không check JWT (`server.js:363`) | assertion validity / high | Prompt mô tả "các chế độ auth" trừu tượng; model coi `token` là biến trang trí, không trace luồng request | Truyền `token` vào `callApi(..., token)` | ✅ fixed |
| F11 | `fr-14.spec.ts:142-150` (`tc_18 api_empty_list`) | Case xoá **toàn bộ** category seed rồi **không khôi phục**. Hệ quả: (a) không chạy lại được (tc_02 `min_count:3` fail ở lần 2); (b) `tc_25 id_mode:'max'` → `Math.max(...[]) = -Infinity`; (c) `api_update` hardcode `id=2` → id không còn tồn tại | data lifecycle / high | AI review chỉ nhìn thấy leakage ở FR-09, không nhìn thấy case phá huỷ ở FR-14; prompt không nêu "case này huỷ seed" | Sau assert, `finally` tạo lại các category đã xoá; `api_update` resolves id động (fallback category đầu); `tc_15` chuyển sang `id_mode:'product_category'` (lấy `category_id` từ `/api/products`) | ✅ fixed |
| F12 | `fr-14.spec.ts:157` (`tc_26 api_long_name`) | `expect([200,400,413]).toContain(res.status())` chấp nhận gần như mọi status → assertion vô nghĩa, case "informational" nhưng vẫn lock Pass/Fail sai | weak assertion / medium | Model nhồi assertion để đạt quota "3 kiểu", không suy về ý nghĩa | `expect.soft(res.status()).toBeLessThan(500)` + comment giải thích SRS không có max-length | ✅ fixed |
| F13 | `fr-03.spec.ts:179` (`tc_14`) | Assert cứng `getByText("Bước 1 / 2")` (UI không có text này) timeout **trước** khi chạy tới assert OTP 4/6 chữ số → defect OTP bị che | assertion order / high | Cùng bệnh với F7: model xếp assertion theo thứ tự DOM/API, không theo giá trị bằng chứng | `expect.soft(...).toBeVisible()` cho step indicator | ✅ fixed |
| F14 | `fr-03.spec.ts:128-129` (`tc_09 otp_other_email`) | Assertion `login(admin)` không liên quan tới scenario, chỉ để "có network assertion" | weak assertion / medium | Quota assertion pattern | Bỏ 2 dòng login admin; response `resetPassword` đã là network assertion | ✅ fixed |
| F15 | `fr-03.spec.ts:54,89` (`tc_01`, `tc_04`) | `expect(otp.length).toBeGreaterThan(0)` rỗng; `expect(otp).not.toBe('9999')` flaky xác suất ~1/10⁴ | weak/flaky assertion / medium | Model ưu tiên "có assertion" hơn "assertion chặt" | Thay bằng `toMatch(/^\d{4,8}$/)` và `toMatch(/^\d+$/)` | ✅ fixed |
| F16 | `fr-09` data schema | Expected values nằm trong `input.status / input.discount_amount…`, hầu hết `expect: {}` — khác FR-03/FR-14. Khó review, dễ lệch khi sinh lại | design / low | Prompt cho mỗi FR một schema riêng, model không chuẩn hoá | Chấp nhận (xem §5); đổi schema lúc này làm mất mapping 1-1 với test design | ⚠ accepted |
| F17 | `fr-09.spec.ts:164-185` (`tc_23`) | `api_checkout_integration` ghi vĩnh viễn 1 order + 1 `coupon_usage` cho user 2 | data lifecycle / low | Model không trace side-effect của checkout | Chấp nhận: sau F5 mọi case khác dùng user mới, user 2 không còn ảnh hưởng; rerun vẫn thoả assertion `some(total === 450000)` | ⚠ accepted |
| F18 | `playwright.config.ts:4` | Comment nói "stamp bởi `scripts/stamp_report.py`" nhưng **file không tồn tại** → chưa có `Run by: 23120341` + ISO timestamp theo §11 của đề | gap / **blocking** | Nằm ngoài phạm vi 3 spec nên AI review không soi tới; workflow dự kiến làm ở Bước 5 | Chưa sửa ở bước review; **phải tạo script/stamp trước Bước 5** | ❌ open |
| F19 | `fr-03.spec.ts:42`, `fr-14.spec.ts:42` vs `fr-09.spec.ts` | FR-03/FR-14 khai báo `mode:'serial'`, FR-09 không. Với `workers:1` hiện tại vô hại, nhưng bật parallel là FR-09 vỡ ngay | consistency / low | Model copy config theo từng feature, không thống nhất | Chấp nhận + ghi chú: giữ `workers:1` cho đến khi isolate xong DB | ⚠ accepted |

---

## 3. Các ca expected-fail — defect của SUT, không phải lỗi script

Không được "sửa expected cho pass". Đây là bằng chứng defect, cần log ở Bước 6 kèm screenshot:

| FR | Case | Defect | Bằng chứng trong SUT |
|---|---|---|---|
| FR-03 | `tc_07`, `tc_08`, `tc_13` | Regex mật khẩu yêu cầu khoảng trắng và **cấm ký tự đặc biệt**, trái SRS/thông báo lỗi | `ForgotPassword.jsx:26` |
| FR-03 | `tc_10` | SRS bắt buộc ô "Xác nhận mật khẩu mới", UI không có | `ForgotPassword.jsx:63-96` |
| FR-03 | `tc_11` | SRS yêu cầu `type="email"`, UI dùng `type="text"` | `ForgotPassword.jsx:50` |
| FR-03 | `tc_14` | SRS/SEC-07: OTP 6 số + step indicator; implementation 4 số, không có indicator | `server.js:72`, `ForgotPassword.jsx:69` |
| FR-09 | `tc_01`, `tc_09`, `tc_21` | Công thức percent sai (`1 - discount_value`) → `final_amount` âm / đảo discount | `server.js:399-406` |
| FR-09 | `tc_12`, `tc_13` | `/api/apply-coupon` không kiểm tra JWT → 200 thay vì 401 | `server.js:363` |
| FR-09 | `tc_10`, `tc_11`, `tc_16`, `tc_17`, `tc_18` | Ngưỡng dùng `>` thay vì `>=` | `server.js:379` |
| FR-14 | `tc_03`, `tc_04`, `tc_05`, `tc_08`, `tc_19` | Backend không validate tên rỗng / kiểu dữ liệu | `server.js:249-251` |
| FR-14 | `tc_09`–`tc_11`, `tc_13`, `tc_17` | POST/PUT/DELETE không kiểm tra `role === 'admin'` | `server.js:249,269` |
| FR-14 | `tc_14`, `tc_22`–`tc_24` | DELETE id không tồn tại trả 200 thay vì 404 | `server.js:269` |
| FR-14 | `tc_15` (**BUG-05**) | Xoá category còn sản phẩm tham chiếu → sản phẩm mồ côi | `fr-14.spec.ts` case `tc_15` |

> Danh sách này kế thừa `review-and-gap-analysis.md` finding #9, bổ sung đối chiếu mã nguồn. Phải chạy thực tế ở Bước 5 mới chốt finalized bug list.

---

## 4. Những gì AI làm đúng (không đảo lại)

- Dữ liệu nằm hoàn toàn ở `tests/data/*.json`, spec chỉ `loadCases()` — đúng yêu cầu data-driven.
- 14 / 28 / 26 case, `case_id` khớp 1-1 với test design, naming `tc_nn` nhất quán.
- Không có `// TODO_ASSERT`, không `test.only` / `describe.only`, không `waitForTimeout()` cố định.
- Có `waitForResponse` cho luồng UI (FR-09 `ui_apply`, FR-14 `ui_create`) — đúng hướng chờ network thay vì ngủ.
- Hybrid UI/API: happy path thao tác UI thật, negative/edge gọi API — phù hợp với đặc tính SUT (không có API set `is_active`, auth lưu ở `localStorage`).
- Giữ expected theo SRS dù implementation sai — đây là quyết định đúng, là nguồn bug report.

---

## 5. Tại sao AI không tự bắt được

| Nguyên nhân | Biểu hiện cụ thể |
|---|---|
| **Prompt quality** | Prompt ladder yêu cầu "liệt kê selector ổn định" nhưng đưa cho model mô tả chung, không đính kèm projection DOM thật. Model suy từ JSX và chọn class Tailwind (`div.bg-green-100`). Tương tự, prompt mô tả "form checkout có ô tổng tiền" nhưng không nói ô đó là `input[type=number]` duy nhất → model dùng selector vị trí. |
| **Thiếu ngữ cảnh vòng đời dữ liệu** | Prompt liệt kê case chứ không nói DB seed **chỉ khi restart backend** (`database.js` DROP+seed) và `coupon_usage` được ghi vĩnh viễn (`server.js:444-454`). Model mặc định "mỗi test là một thế giới riêng" → F5, F10, F11, F17. |
| **Model tối ưu theo số lượng, không theo chất lượng** | Yêu cầu "≥3 kiểu assertion" được hiểu là phải gán được assertion cho mỗi case → sinh ra `expect(otp.length).toBeGreaterThan(0)`, `toContain([200,400,413])`, login admin vô duyên (F12, F14, F15). Model không có khái niệm "assertion này có giá trị phát hiện defect hay không". |
| **Thứ tự assertion theo luồng, không theo mức quan trọng** | Model viết assertion theo thứ tự API trả về rồi mới tới DB, nên status sai làm ngắt trước khi chạy assertion bằng chứng (F7, F13). Đây là hệ quả của việc không phân loại "assert nào là defect evidence". |
| **Không trace dữ liệu qua các tầng** | `setupUser()` tính `token` nhưng quên truyền vào request (F10) — model sinh helper và lời gọi ở hai prompt khác nhau, không tự kiểm tra khâu nối. |
| **Đặc tính của feature** | UI dùng `alert()` (dialog) + token ở `localStorage` + file SQLite dùng chung + case "xoá sạch danh mục". Những thứ này nằm ngoài prompt tóm tắt; nếu không đọc từng dòng source, AI đoán sai cơ chế chờ (F3) hoặc bỏ qua side-effect (F11). |
| **Không có execution feedback ở bước review** | AI review đọc text tĩnh, không chạy suite → không thấy được fail giả do BVA bị nhiễm usage hay do chạy lần 2. Đây là lý do 5 finding mới chỉ xuất hiện khi human đối chiếu source + suy luận lại thứ tự case. |

---

## 6. Kiểm tra sau khi sửa (static)

- [x] 3 file data parse JSON hợp lệ; số case vẫn 14 / 28 / 26, `case_id` không đổi.
- [x] FR-03: không còn `bg-green-100`, không còn `expect.poll`, không còn import `API/USER_PASS/callApi/ADMIN_*/captureDialog`.
- [x] FR-09: `apply-coupon` có truyền `token`; mọi point dùng user mới; SQL dùng `prepare().run()`; coupon inactive được xoá trong `finally`.
- [x] FR-14: `tc_15` dùng `id_mode:'product_category'`; dangling assertion đứng trước status; `tc_18` khôi phục category; `tc_26` không còn catch-all status; `api_update` resolve id động.
- [x] Không thêm `waitForTimeout()`, không `test.only`, không TODO_ASSERT.
- [ ] **Chưa xác minh runtime** — cần Bước 5 (khởi động backend/web/admin, `npm i`, chạy 3 browser).

---

## 7. Gap còn lại / blocking trước Bước 5

1. **F18 (blocking)** — Tạo `scripts/stamp_report.py` (hoặc equivalent) để ghi `Run by: 23120341` + ISO timestamp vào title/header/footer của mỗi HTML report. Comment trong `playwright.config.ts` hiện hứa hẹn script này nhưng file không tồn tại; nếu không làm, vi phạm điều §11 (Anti-AI-Cheat) của đề.
2. **F4 prerequisite** — `node:sqlite` (`DatabaseSync`) chỉ ổn định từ Node 22+. Cần ghi rõ version Node trong README và fallback nếu machine chạy Node 20 (đánh dấu `tc_05` là "không automate được do môi trường", không âm thầm bỏ qua).
3. **F16/F17/F19** — Tech debt đã chấp nhận; ghi vào main report để tránh bị hiểu là sót.
4. Khi chạy Bước 5, đối chiếu danh sách §3 với kết quả thật; case nào fail vì environment (không phải defect) phải tách riêng, không gộp vào bug report.

---

## 8. Trách nhiệm cuối cùng

Tôi đã đọc từng spec, đối chiếu với `server.js` / `ForgotPassword.jsx` / `Checkout.jsx` / data files, sửa 14 finding và chấp nhận 3 tech debt có lý do. Các assertion còn lại — kể cả assertion intentionally fail để phơi defect — đều là quyết định của tôi, không phải output thô của AI. Nếu có sai sót sau khi chạy thực tế, tôi là người chịu trách nhiệm sửa tiếp.

**Bài học hợp tác với AI:** AI rất giỏi dựng khung lặp lại (data-loader, switch-case, 4 kiểu assertion), nhưng nó tối ưu cái *nhìn được được* — class Tailwind, status HTTP, số lượng assertion — thay vì cái *đúng cần kiểm chứng*: vòng đời dữ liệu, thứ tự assertion, và side-effect giữa các case. Muốn dùng AI làm assistant có kỷ luật, prompt phải đính kèm projection DOM/API thật và đặc tả vòng đời dữ liệu, sau đó người bắt buộc phải đọc source và suy luận lại thứ tự case. Kỷ luật ở đây không phải "viết thêm prompt", mà là **không bao giờ coi output của AI là đầu cuối**.
