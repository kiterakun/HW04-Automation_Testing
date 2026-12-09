# Phân loại kết quả chạy — bằng chứng defect và các case không automate được

## Tổng kết

| FR | Passed (mỗi browser) | Failed (cùng danh sách trên 3 browser) | Tổng case |
|---|---:|---:|---:|
| FR-03 | 7 | 7 | 14 |
| FR-09 | 16 | 12 | 28 |
| FR-14 | 13 | 13 | 26 |
| **Tổng** | **36** | **32** | **68** |

Mỗi FR đã chạy trên chromium, firefox, webkit (9 lần chạy, xem `05-runs/run-manifest.md`). Danh sách failed giống hệt trên cả ba browser: không có fail nào do khác biệt browser hay lỗi chờ/thời gian chờ sau khi sửa các lỗi script ở Bước 5.

## Phân loại fail

| Nhóm | Bằng chứng | Bug |
|---|---|---|
| Regex mật khẩu FR-03 yêu cầu khoảng trắng và cấm ký tự đặc biệt | `fr03-tc_03.png`, `fr03-tc_07.png`, `fr03-tc_08.png`, `fr03-tc_13.png` | BUG-001 |
| Form bước 2 thiếu ô xác nhận mật khẩu | `fr03-tc_10.png` | BUG-002 |
| Input email là `type="text"` | `fr03-tc_11.png` | BUG-003 |
| OTP 4 số và thiếu Step Indicator | `fr03-tc_14.png` | BUG-004 |
| Công thức percent sai ở FR-09 | `fr09-tc_01.png` (UI thật), `fr09-tc_22.png`, `fr09-tc_23.png` | BUG-005 |
| Ngưỡng min dùng `>` nên loại đúng biên | `fr09-tc_09.png`, `fr09-tc_16.png`, `fr09-tc_25.png`, `fr09-tc_26.png` | BUG-006 |
| `/api/apply-coupon` không kiểm tra JWT | `fr09-tc_12.png`, `fr09-tc_13.png` | BUG-007 |
| Ưu tiên thông báo lỗi hết hạn sai | `fr09-tc_18.png` | BUG-008 |
| Không clamp `final_amount` âm | `fr09-tc_21.png` | BUG-009 |
| Category không validate tên rỗng/thiếu/khoảng trắng | `fr14-tc_03.png`, `fr14-tc_04.png`, `fr14-tc_05.png`, `fr14-tc_19.png` | BUG-010 |
| Category chấp nhận tên sai kiểu | `fr14-tc_08.png` | BUG-011 |
| Category không kiểm tra role admin | `fr14-tc_11.png`, `fr14-tc_13.png`, `fr14-tc_17.png` | BUG-012 |
| DELETE id không tồn tại vẫn báo thành công | `fr14-tc_14.png`, `fr14-tc_22.png`, `fr14-tc_23.png`, `fr14-tc_24.png` | BUG-013 |
| Xoá category còn sản phẩm gây sản phẩm mồ côi | `fr14-tc_15.png` | BUG-014 |

Tất cả 32 case failed đều được giữ nguyên expected theo SRS. Không “sửa expected cho pass”.

## Trường hợp đặc biệt

### `fr09-tc_28`

Điểm `count=0` kỳ vọng discount 50.000/final 450.000 nên vẫn fail do BUG-005, trong khi điểm `count=1 (=max)` trả đúng 400 “đã đạt giới hạn”. Vì vậy case vẫn được gắn `BUG-005`; phần giới hạn lượt dùng tự thân đã pass.

### `fr14-tc_24`

Assertion matrix dùng id cố định 15. Ảnh bổ sung `fr14-tc_24.png` hiển thị lần chụp với max hiện tại là 3 (`DELETE /4`). Cả hai đều trả HTTP 200 thay vì 404, nên cùng thuộc BUG-013; sự khác biệt chỉ là giá trị id tại thời điểm chụp bằng chứng.

## Ảnh bằng chứng bị thay thế ở Bước 6

Ảnh screenshot mặc định của Playwright cho các case thuần API là trang trắng. Các ảnh sau đã được chụp lại bằng cách gọi request thật rồi hiển thị request, HTTP status và response trong trình duyệt:

- FR-09: `fr09-tc_09.png`, `fr09-tc_12.png`, `fr09-tc_13.png`, `fr09-tc_16.png`, `fr09-tc_18.png`, `fr09-tc_21.png`, `fr09-tc_22.png`, `fr09-tc_23.png`, `fr09-tc_25.png`, `fr09-tc_26.png`, `fr09-tc_28.png`.
- FR-14: toàn bộ `fr14-tc_*.png` của các case failed.
- FR-03: `fr03-tc_03.png`, `fr03-tc_07.png`, `fr03-tc_08.png`, `fr03-tc_10.png`, `fr03-tc_11.png`, `fr03-tc_13.png`, `fr03-tc_14.png`. Riêng `fr03-tc_11.png` được chụp lại lần cuối bằng DOM thật, hiển thị rõ `type="text"` và số `input[type="email"] = 0`.

Ảnh UI thật vẫn được giữ cho `fr09-tc_01.png`.

## Case không automate được

| Case ID | Lý do | Hướng xử lý |
|---|---|---|
| — | Không có case nào trong 68 case bị bỏ qua vì thiếu selector ổn định, captcha hoặc thanh toán thật. Các case API dùng Playwright `APIRequestContext`; các case UI dùng selector theo role/label/placeholder hiện có trong SUT. | Duy trì cách tiếp cận hybrid. Nếu SUT thêm captcha/thanh toán thật trong tương lai, mới cần đánh dấu skip có lý do. |

## GitHub issue

Đã tạo sẵn body cho BUG-001…BUG-014 trong thư mục này (`github-issue-*.md`). Chưa publish vì cần người dùng xác nhận và cần upload ảnh thật vào GitHub.
