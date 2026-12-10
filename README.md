# AutomationExercise – Playwright + TypeScript E2E Suite
##

Bộ automation test end-to-end cho [automationexercise.com](https://automationexercise.com), viết bằng **Playwright + TypeScript** theo mô hình **Page Object Model** kết hợp **custom fixtures**.

Phạm vi bám sát đề bài (5 task bắt buộc) và bổ sung một số case biên để tăng coverage:

| Task đề bài             | Test case                                                                                                                                             | Tag                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| 1 – Register User       | `TC-REG-01` đăng ký → verify account created → logout<br>`TC-REG-02` đăng ký với email đã tồn tại                                                     | `@smoke` / `@negative`           |
| 2 – Login User          | `TC-LOGIN-01` login → verify username → logout<br>`TC-LOGIN-02` session còn sau reload/điều hướng                                                     | `@smoke` / `@regression`         |
| 3 – Add Product To Cart | `TC-CART-01` thêm 2 sản phẩm → verify Name/Quantity/Price<br>`TC-CART-02` thêm trùng sản phẩm → quantity = 2<br>`TC-CART-03` xóa sản phẩm → giỏ trống | `@smoke` / `@regression`         |
| 4 – Checkout Flow       | `TC-CHK-01` login → add → checkout → verify address → place order → verify "Order Placed!"<br>`TC-CHK-02` khách chưa login bị yêu cầu Register/Login  | `@smoke` / `@regression`         |
| 5 – Negative Test       | `TC-LOGIN-NEG-01` sai mật khẩu → verify error message<br>`TC-LOGIN-NEG-02` email chưa đăng ký<br>`TC-LOGIN-NEG-03` form login để trống                | `@smoke @negative` / `@negative` |

Ngoài ra có 2 unit test thuần logic (`tests/unit`) cho helper `parsePrice`.

Chi tiết phạm vi, rủi ro và đề xuất cải tiến: xem [TEST_STRATEGY.md](./TEST_STRATEGY.md).

---

## 1. Yêu cầu môi trường

- **Node.js ≥ 18.18** (khuyến nghị **20 LTS**; repo có `.nvmrc`)
- **Git**
- Kết nối Internet tới `https://automationexercise.com`

Kiểm tra nhanh:

```bash
node -v
npm -v
git --version
```

## 2. Cài đặt từng bước

```bash
# Bước 1: lấy mã nguồn
git clone <URL-repo-cua-ban> automationexercise-playwright
cd automationexercise-playwright

# Bước 2: cài thư viện
npm install

# Bước 3: cài trình duyệt cho Playwright (chỉ cần Chromium để chạy mặc định)
npx playwright install chromium
```

> Linux/WSL/CI thiếu thư viện hệ thống: dùng `npx playwright install --with-deps chromium`.
> Muốn chạy cả Firefox và WebKit: `npx playwright install`.

## 3. Chạy test

| Mục đích                               | Lệnh                                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------------------- |
| Chạy toàn bộ (Chromium, headless)      | `npm test`                                                                                  |
| Chỉ chạy smoke (5 task chính)          | `npm run test:smoke`                                                                        |
| Chỉ chạy negative                      | `npm run test:negative`                                                                     |
| Nhìn thấy trình duyệt                  | `npm run test:headed`                                                                       |
| Chế độ UI (xem từng bước, time-travel) | `npm run test:ui`                                                                           |
| Debug từng bước                        | `npm run test:debug`                                                                        |
| Chạy cả 3 trình duyệt                  | `npm run test:cross-browser`                                                                |
| Chạy 1 file / 1 test                   | `npx playwright test tests/cart/add-to-cart.spec.ts` · `npx playwright test -g "TC-CHK-01"` |

Đổi môi trường (nếu cần):

```bash
# macOS / Linux / Git Bash
BASE_URL=https://automationexercise.com npm test

# Windows PowerShell
$env:BASE_URL="https://automationexercise.com"; npm test
```

## 4. Xem báo cáo (Reporting)

Sau mỗi lần chạy, Playwright sinh sẵn:

- **HTML report** (Pass/Fail/Time từng test, step, screenshot, video, trace): `playwright-report/`
- `reports/raw/results.json` và `reports/raw/junit.xml` (dùng cho CI hoặc công cụ khác)

Mở HTML report:

```bash
npm run report
```

### Tạo Execution Report để nộp bài

```bash
npm test
npm run report:publish
```

Lệnh thứ hai tạo ra thư mục **`reports/latest/`** gồm:

- `execution-summary.md` – bảng Pass/Fail/Time cho từng test
- `html-report/` – bản sao HTML report (mở `index.html`; nếu trình duyệt chặn do mở bằng `file://` thì chạy `npx playwright show-report reports/latest/html-report`)

Hãy **commit thư mục `reports/latest/`** để người chấm xem được kết quả mà không cần chạy lại. Có thể đính kèm thêm ảnh chụp màn hình HTML report.

## 5. Đẩy lên Git repository public

```bash
git init
git add .
git commit -m "feat: Playwright automation suite for automationexercise.com"
git branch -M main
git remote add origin https://github.com/<ban>/<ten-repo>.git
git push -u origin main
```

Lưu ý **commit cả `package-lock.json`** (được tạo sau `npm install`) vì workflow CI dùng `npm ci`.

## 6. CI Pipeline (GitHub Actions)

File: [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml). Pipeline tự chạy khi push, pull request, thủ công (`Actions → Playwright E2E → Run workflow`) và theo lịch hằng ngày.

Các bước: checkout → cài Node 20 → `npm ci` → `typecheck` → `format:check` → cài Chromium → chạy test → tổng hợp summary → upload artifact.

Xem kết quả: tab **Actions** → chọn run → **Summary** (bảng Pass/Fail/Time) và **Artifacts → `playwright-report`** (tải về, giải nén, mở `index.html`). Khi test fail, artifact `test-results` chứa trace, screenshot, video.

## 7. Cấu trúc project

```
.
├── .github/workflows/playwright.yml   # CI pipeline
├── reports/latest/                    # Execution report (commit để nộp)
├── scripts/publish-report.mjs         # Tạo execution-summary.md + sao chép HTML report
├── src/
│   ├── api/account.api.ts             # Tạo/xóa user qua API của site (setup/teardown nhanh)
│   ├── components/header.component.ts # Thanh header dùng chung
│   ├── data/                          # Test data factory (user ngẫu nhiên, thẻ test)
│   ├── fixtures/test.fixture.ts       # Custom fixtures: page objects, user, chặn quảng cáo
│   ├── models/models.ts               # Kiểu dữ liệu (User, CartItem, ...)
│   ├── pages/                         # Page Objects (locator + hành động, KHÔNG có assert)
│   └── utils/                         # parsePrice, ad-blocker
├── tests/
│   ├── auth/                          # register, login, login negative (Task 1, 2, 5)
│   ├── cart/                          # add-to-cart (Task 3)
│   ├── checkout/                      # checkout (Task 4)
│   └── unit/                          # test logic thuần, không cần browser
├── playwright.config.ts
├── tsconfig.json                      # path alias: @pages, @fixtures, @data, ...
├── README.md
└── TEST_STRATEGY.md
```

## 8. Các quyết định thiết kế chính

- **Locator ổn định, không dùng absolute XPath.** Ưu tiên theo thứ tự: `getByTestId` (cấu hình `testIdAttribute: 'data-qa'`, site có sẵn thuộc tính này trên form đăng nhập/đăng ký/thanh toán) → `getByRole` → `id` → CSS selector ngắn, rõ nghĩa.
- **Page Object chỉ chứa locator và hành động; assertion nằm trong test** để ý định kiểm thử đọc được ngay trong spec.
- **Test độc lập, không phụ thuộc thứ tự chạy.** Mỗi test nhận user riêng từ fixture (`registeredUser` tạo qua API, `newUser` cho test đăng ký bằng UI) và tự xóa sau khi chạy xong → không để lại dữ liệu rác, chạy song song an toàn.
- **Không hard-code kết quả mong đợi.** Task 3 đọc tên/giá từ trang sản phẩm rồi so sánh với giỏ hàng; Task 4 so sánh địa chỉ với đúng dữ liệu của user vừa tạo.
- **Không dùng `sleep` cứng.** Chỉ dùng auto-wait của Playwright và web-first assertion (`expect(...).toBeVisible()`, `toHaveURL()`, ...).
- **Chặn quảng cáo** (`src/utils/ad-blocker.ts`) vì quảng cáo toàn màn hình của site gây click bị chặn và test flaky.
- **Assert đủ 3 loại** theo đề bài: URL (`toHaveURL`), Text (`toHaveText`/`toContainText`), Data (so sánh giá, số lượng, thành tiền, địa chỉ).
- **Tag** `@smoke`, `@negative`, `@regression`, `@auth`, `@cart`, `@checkout`, `@unit` để chạy theo nhóm (`--grep @smoke`).

## 9. Xử lý sự cố thường gặp

| Triệu chứng                                     | Cách xử lý                                                                                                    |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `browserType.launch: Executable doesn't exist`  | Chưa cài trình duyệt: `npx playwright install chromium`                                                       |
| Lỗi thiếu thư viện hệ thống trên Linux          | `npx playwright install --with-deps chromium`                                                                 |
| Test timeout / site chậm                        | Chạy lại; site công cộng đôi khi chậm. Config đã có retry. Có thể giảm tải: `npx playwright test --workers=1` |
| Click bị chặn bởi quảng cáo                     | Đã có chặn quảng cáo; nếu vẫn gặp, bổ sung domain vào `AD_REQUEST_PATTERN` trong `src/utils/ad-blocker.ts`    |
| Một locator không còn khớp (site đổi giao diện) | Chỉ cần sửa tại Page Object tương ứng trong `src/pages/` hoặc `src/components/`; spec không phải đổi          |
| `npm ci` lỗi trên CI                            | Quên commit `package-lock.json`                                                                               |
| Format check lỗi trên CI                        | Chạy `npm run format` rồi commit                                                                              |

## 10. Lệnh tiện ích

```bash
npm run typecheck     # kiểm tra kiểu TypeScript
npm run format        # tự động format code (Prettier)
npm run format:check  # chỉ kiểm tra format (dùng trong CI)
```
