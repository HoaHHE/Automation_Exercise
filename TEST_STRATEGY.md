# TEST STRATEGY

Hệ thống kiểm thử: <https://automationexercise.com> (website thương mại điện tử mẫu dành cho luyện automation).
Công cụ: **Playwright + TypeScript**. Mô hình: **Page Object Model + custom fixtures**.

---

## 1. Phạm vi automation đã thực hiện

Phạm vi tập trung vào **luồng nghiệp vụ cốt lõi của một cửa hàng online**: tài khoản → giỏ hàng → thanh toán. Đây là các luồng gây thiệt hại lớn nhất nếu hỏng và ít thay đổi nhất, nên có giá trị automation cao nhất.

| Khu vực    | Nội dung đã tự động hóa                                                                                         |
| ---------- | --------------------------------------------------------------------------------------------------------------- |
| Tài khoản  | Đăng ký, đăng nhập, đăng xuất, trùng email, sai thông tin đăng nhập                                             |
| Giỏ hàng   | Thêm nhiều sản phẩm, kiểm tra tên/giá/số lượng/thành tiền, cộng dồn số lượng, xóa sản phẩm                      |
| Thanh toán | Luồng đặt hàng hoàn chỉnh (login → giỏ → checkout → địa chỉ → thanh toán → xác nhận), chặn khách chưa đăng nhập |

Loại kiểm thử: **E2E UI (chức năng, positive/negative)** và **unit test logic** cho helper xử lý giá. API của site chỉ dùng để **chuẩn bị/dọn dẹp dữ liệu** (không phải đối tượng kiểm thử).

Phạm vi trình duyệt: **Chromium** là mặc định (chạy trên CI). Firefox và WebKit đã được cấu hình sẵn, chạy bằng `npm run test:cross-browser`.

## 2. Test case đã cover

| ID              | Mô tả                                                                                           | Task đề bài | Loại            | Assert chính                                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------------- | ----------- | --------------- | ------------------------------------------------------------------------------------------------------------- |
| TC-REG-01       | Mở trang chủ → Signup/Login → đăng ký account mới → verify tạo thành công → logout              | 1           | Positive        | URL (`/login`, `/signup`, `/account_created`), text "Account Created!", username sau login, trạng thái logout |
| TC-REG-02       | Đăng ký với email đã tồn tại                                                                    | (mở rộng)   | Negative        | Thông báo "Email Address already exist!", URL                                                                 |
| TC-LOGIN-01     | Login account hợp lệ → verify login thành công + hiển thị username → logout                     | 2           | Positive        | URL, "Logged in as", username, link Logout/Login                                                              |
| TC-LOGIN-02     | Session còn sau reload và điều hướng                                                            | (mở rộng)   | Regression      | Username vẫn hiển thị                                                                                         |
| TC-CART-01      | Thêm 2 sản phẩm → mở giỏ → verify Name, Quantity, Price (và Total)                              | 3           | Positive        | So sánh dữ liệu giỏ với dữ liệu đọc từ trang sản phẩm                                                         |
| TC-CART-02      | Thêm cùng sản phẩm 2 lần                                                                        | (mở rộng)   | Regression      | Quantity = 2, Total = 2 × giá                                                                                 |
| TC-CART-03      | Xóa sản phẩm khỏi giỏ                                                                           | (mở rộng)   | Regression      | Thông báo "Cart is empty!"                                                                                    |
| TC-CHK-01       | Login → add → checkout → verify địa chỉ → place order → thanh toán → verify đặt hàng thành công | 4           | Positive        | URL (`/checkout`, `/payment`, `/payment_done`), địa chỉ giao/hóa đơn khớp dữ liệu account, "Order Placed!"    |
| TC-CHK-02       | Khách chưa login bấm Proceed To Checkout                                                        | (mở rộng)   | Regression      | Hiện modal Register/Login, chuyển tới `/login`                                                                |
| TC-LOGIN-NEG-01 | Login sai mật khẩu                                                                              | 5           | Negative        | "Your email or password is incorrect!", vẫn ở `/login`, chưa đăng nhập                                        |
| TC-LOGIN-NEG-02 | Login với email chưa đăng ký                                                                    | (mở rộng)   | Negative        | Thông báo lỗi, vẫn ở `/login`                                                                                 |
| TC-LOGIN-NEG-03 | Gửi form login để trống                                                                         | (mở rộng)   | Negative (biên) | Trường email bị HTML5 `required` chặn, không có request đăng nhập                                             |
| UNIT-01/02      | `parsePrice` với giá có/không dấu phân cách, và chuỗi không hợp lệ                              | –           | Unit            | Giá trị số, thông báo lỗi rõ ràng                                                                             |

### Ghi chú về chuẩn "Order Placed Successfully"

Đề bài yêu cầu verify chuỗi "Order Placed Successfully". Trên site, màn hình xác nhận hiển thị tiêu đề **"Order Placed!"** kèm dòng **"Congratulations! Your order has been confirmed!"**. Test assert cả hai (cùng URL `/payment_done/`) vì đó là bằng chứng nghiệp vụ tương đương. Đây là điểm cần xác nhận lại với bên ra đề nếu họ muốn đúng từng chữ.

## 3. Test case chưa cover

Các mục dưới đây **chủ ý để ngoài phạm vi** do giới hạn thời gian (48 giờ) và để giữ bộ test tập trung, ổn định:

- Tìm kiếm sản phẩm, lọc theo danh mục/thương hiệu, trang chi tiết sản phẩm, đánh giá sản phẩm
- Thay đổi số lượng trực tiếp ở trang chi tiết, sản phẩm "Recommended items"
- Tải hóa đơn sau khi đặt hàng, trang Contact Us (kèm upload file), đăng ký nhận tin (Subscription)
- Đăng ký với dữ liệu biên/không hợp lệ (email sai định dạng, trường bắt buộc rỗng, mật khẩu ngắn)
- Xóa tài khoản qua UI (hiện dùng API để dọn dẹp)
- Kiểm thử đa trình duyệt chuyên sâu, responsive/mobile, accessibility, performance, security
- API testing như đối tượng kiểm thử (mới dùng API cho setup/teardown)
- Visual regression
- Thanh toán với thẻ không hợp lệ (site demo không kiểm tra thẻ nên không có hành vi để assert)

## 4. Phân tích rủi ro automation

| #   | Rủi ro                                                                                   | Mức độ     | Biện pháp đã áp dụng                                                                                                           | Rủi ro còn lại                                                                       |
| --- | ---------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| 1   | **Quảng cáo/overlay** của site che phần tử, làm click thất bại, test flaky               | Cao        | Chặn request domain quảng cáo + CSS ẩn phần tử quảng cáo (`ad-blocker.ts`), áp dụng cho mọi test qua fixture                   | Quảng cáo mới dùng domain khác vẫn có thể lọt; xử lý bằng cách bổ sung pattern       |
| 2   | **Site công cộng không kiểm soát được**: có thể chậm, down, bị rate limit, đổi giao diện | Cao        | Retry (tối đa 2 trên CI), timeout hợp lý, `workers` thấp trên CI, trace/video/screenshot khi fail                              | Lỗi do site ngừng hoạt động sẽ làm fail toàn bộ, không phải lỗi sản phẩm             |
| 3   | **Dữ liệu sản phẩm thay đổi** (giá, tên, thứ tự)                                         | Trung bình | Không hard-code expected; đọc từ trang sản phẩm rồi đối chiếu giỏ                                                              | Nếu site đổi cấu trúc card sản phẩm, cần sửa `ProductsPage`                          |
| 4   | **Dữ liệu rác / xung đột** khi chạy song song hoặc chạy lại                              | Trung bình | User ngẫu nhiên cho mỗi test (email có timestamp + chuỗi ngẫu nhiên), tạo/xóa qua API trong fixture, test không phụ thuộc nhau | Nếu API của site thay đổi/ngừng, setup sẽ fail và báo lỗi rõ ràng                    |
| 5   | **Phụ thuộc API công khai** cho setup                                                    | Trung bình | API trả HTTP 200 kể cả lỗi nên đã đọc `responseCode` trong body; teardown không ném lỗi                                        | Cần theo dõi nếu site đổi hợp đồng API                                               |
| 6   | **Locator bị vỡ** khi UI đổi                                                             | Trung bình | Ưu tiên `data-qa`/role/id, không dùng absolute XPath; tập trung locator trong Page Object                                      | Một số phần dùng class CSS (giỏ hàng, card sản phẩm) vì site không có `data-qa` ở đó |
| 7   | **Sai khác giữa đề bài và hành vi thật** (ví dụ chuỗi "Order Placed Successfully")       | Thấp       | Ghi nhận ở mục 2, assert theo hành vi thực tế                                                                                  | Cần xác nhận với bên ra đề                                                           |
| 8   | **Test không có tính xác định về thời gian** (animation, modal)                          | Thấp       | Chỉ dùng auto-wait và web-first assertion, không `sleep`                                                                       | –                                                                                    |
| 9   | **Tải lên site** do chạy tự động hằng ngày trên CI                                       | Thấp       | Số worker thấp, chạy 1 trình duyệt mặc định                                                                                    | –                                                                                    |

## 5. Đề xuất cải tiến nếu có thêm thời gian

1. **Mở rộng coverage** theo mục 3, ưu tiên: tìm kiếm/lọc sản phẩm, validation form đăng ký, tải hóa đơn.
2. **Đa trình duyệt trên CI** (matrix Chromium/Firefox/WebKit) và thêm project mobile viewport.
3. **Authentication state tái sử dụng** (`storageState`) để các test cần đăng nhập bỏ qua bước login qua UI, giảm thời gian chạy.
4. **Sharding** trên CI và báo cáo gộp (blob reporter) khi số test tăng.
5. **Allure hoặc báo cáo tích hợp** kèm lịch sử xu hướng, theo dõi tỷ lệ test flaky.
6. **Linting** (ESLint + `eslint-plugin-playwright`) để chặn `waitForTimeout`, `test.only`, locator kém ổn định ngay từ khi commit (pre-commit hook với Husky).
7. **Kiểm thử API** cho các endpoint của site như một tầng riêng, nhanh hơn UI.
8. **Visual regression** cho trang chủ, giỏ hàng, checkout bằng `toHaveScreenshot()`.
9. **Accessibility** bằng `@axe-core/playwright` và kiểm tra hiệu năng cơ bản (Web Vitals).
10. **Thông báo kết quả CI** (Slack/Teams) và dashboard xu hướng pass-rate.
11. **Dữ liệu kiểm thử theo dạng data-driven** (tham số hóa các case negative bằng bảng dữ liệu).

## 6. Quy ước và tiêu chuẩn của bộ test

- **Locator:** `getByTestId` (`data-qa`) → `getByRole` → `id` → CSS rõ nghĩa. Không dùng absolute XPath.
- **Assertion:** web-first, tự động chờ (`toBeVisible`, `toHaveURL`, `toHaveText`, ...). Mỗi test assert đủ URL, Text và Data khi áp dụng.
- **Độc lập:** mỗi test tự tạo dữ liệu và tự dọn dẹp, không phụ thuộc thứ tự chạy.
- **Đặt tên test:** `TC-<NHÓM>-<SỐ>: <hành vi mong đợi>`, kèm tag để lọc.
- **Báo cáo:** HTML report (Pass/Fail/Time, step, trace, screenshot, video), `execution-summary.md`, JUnit XML cho CI.
