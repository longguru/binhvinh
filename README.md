# Đại lý Bình Vinh — BHXH Tự Nguyện, BHYT, Bảo hiểm MIC & Vé máy bay

Landing page xây dựng bằng **Next.js**, **TypeScript** và **Tailwind CSS** phục vụ **Đại lý Bình Vinh** (địa chỉ: *Vĩnh Lộc - Vân Đình - Hà Nội*, hotline/Zalo: *0983 723 885*), hỗ trợ tra cứu/ước tính phí bảo hiểm, gửi yêu cầu tư vấn và đặt/check giá vé máy bay.

## Tính năng chính

* **Quản lý tên đại lý:** Cho phép chỉnh sửa và lưu tên hiển thị của đại lý.
* **Máy tính & đăng ký BHXH tự nguyện:** Tính mức đóng theo thu nhập lựa chọn, đối tượng hỗ trợ, số năm đóng, giới tính và ước tính lương hưu; hỗ trợ gửi form đăng ký tư vấn.
* **Máy tính BHYT hộ gia đình:** Tính phí theo số thành viên trong hộ và kỳ đóng (3, 6, 12 tháng), kèm modal yêu cầu báo giá.
* **Danh sách gói bảo hiểm MIC:** Giới thiệu các gói MIC phổ biến (MIC Care, MIC 360, TNDS xe máy, Tai nạn 24/24, Vật chất ô tô, Du lịch, Nhà cửa) và nhận báo giá nhanh.
* **Đặt & check giá vé máy bay:** Liên kết đặt vé trực tuyến (`KAOTOURS`) và form gửi yêu cầu check giá vé kèm danh sách yêu cầu đã gửi.
* **Dịch vụ du lịch, tính phí tổng hợp & FAQ:** Thông tin đặt phòng khách sạn, tour trong & ngoài nước, bảng ước tính nhanh tổng phí, câu hỏi thường gặp và form yêu cầu gọi lại.

## Cấu trúc thư mục tham khảo

```text
├── .github/
│   └── workflows/
│       └── deploy.yml          # Workflow build & deploy tự động lên GitHub Pages
├── app/
│   ├── globals.css             # Cấu hình Tailwind CSS & lớp tiện ích
│   ├── layout.tsx              # Layout gốc & metadata SEO
│   └── page.tsx                # Trang chủ landing page
├── components/
│   ├── ContactStrip.tsx        # Thanh liên hệ nhanh gọi/Zalo
│   ├── FlightCheckForm.tsx     # Form check giá vé máy bay & danh sách yêu cầu
│   └── LandingPageClient.tsx   # Giao diện & logic tương tác chính
├── lib/
│   └── constants.ts            # Dữ liệu mẫu, hằng số liên hệ & hàm xử lý
├── public/
│   └── images/
│       ├── banner-wide.png     # Ảnh banner ngang
│       └── banner-circle.png   # Ảnh đại diện tròn
├── next.config.js              # Cấu hình Next.js (hỗ trợ static export)
└── package.json
```

## Cài đặt và chạy dự án

1. **Cài đặt thư viện:**

   ```bash
   npm install
   ```

2. **Chạy môi trường phát triển:**

   ```bash
   npm run dev
   ```

   Mở trình duyệt tại địa chỉ `http://localhost:3000`.

3. **Kiểm tra build sản phẩm:**

   ```bash
   npm run build
   ```

## Triển khai lên GitHub Pages

1. Đảm bảo `next.config.js` đã bật `output: "export"` và `images: { unoptimized: true }` (nếu deploy tại repo con `https://<user>.github.io/<repo>/`, cấu hình thêm `basePath` và `assetPrefix` cho phù hợp).
2. Đặt đầy đủ ảnh trong `public/images/banner-wide.png` và `public/images/banner-circle.png`.
3. Đẩy mã nguồn (bao gồm `.github/workflows/deploy.yml`) lên nhánh `main` của repository trên GitHub.
4. Trên GitHub, vào **Settings → Pages**, chọn **Source** là **GitHub Actions**, sau đó theo dõi tiến trình build & deploy tại tab **Actions**.

## Lưu ý dữ liệu & mức phí

* Các mức phí và công thức ước tính hiển thị trên trang mang tính chất tham khảo; vui lòng liên hệ trực tiếp hotline/Zalo **0983 723 885** để được tư vấn và xác nhận chính xác theo quy định hiện hành.
* Ở chế độ xuất bản tĩnh trên GitHub Pages, dữ liệu form và cấu hình lưu tạm phía trình duyệt (`localStorage`); khi cần lưu trữ tập trung trên máy chủ hoặc bảng tính, bạn có thể nối hàm `callApi` trong `lib/constants.ts` tới API hoặc dịch vụ cơ sở dữ liệu mong muốn.