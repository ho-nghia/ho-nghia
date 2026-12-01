# Đưa Kho EWB lên thành website riêng (Firebase)

Website dùng **Firebase** (của Google, gói miễn phí Spark là đủ) để lưu dữ liệu và đăng nhập.
Làm 1 lần, khoảng 20–30 phút.

## Bước 1. Tạo dự án Firebase
1. Vào https://console.firebase.google.com → **Add project / Tạo dự án** → đặt tên, ví dụ `kho-ewb` → tắt Google Analytics → Tạo.
2. Menu trái **Build → Authentication → Get started** → tab **Sign-in method** → bật **Email/Password** → Save.
3. Menu trái **Build → Firestore Database → Create database** → chọn vị trí **asia-southeast1 (Singapore)** → chế độ **production** → Create.

## Bước 2. Lấy cấu hình web
1. Bấm bánh răng ⚙ cạnh *Project Overview* → **Project settings** → kéo xuống **Your apps** → bấm biểu tượng **</>** (Web) → đặt tên `kho-ewb-web` → Register app.
2. Firebase hiện đoạn `const firebaseConfig = { apiKey: ..., authDomain: ..., ... }`.
3. Mở file **config.js** (trong thư mục website), chép từng giá trị vào, và điền **adminEmail** là email của bạn (người quản lý).
   *(Các giá trị này không phải mật khẩu, có thể gửi cho Claude để điền giúp.)*

## Bước 3. Dán luật bảo mật
1. **Firestore Database → tab Rules** → xóa hết nội dung cũ → dán toàn bộ file **firestore.rules**.
2. Sửa dòng `'QUAN_LY@EMAIL.COM'` thành email quản lý (giống adminEmail ở bước 2) → **Publish**.

## Bước 4. Đưa website lên mạng (chọn 1 cách)
**Cách dễ nhất – Netlify Drop (không cần cài gì):**
1. Vào https://app.netlify.com/drop (đăng ký miễn phí bằng email/Google).
2. Kéo thả **cả thư mục website** (gồm `index.html` và `config.js`) vào trang → vài giây sau có địa chỉ dạng `https://ten-ngau-nhien.netlify.app`.
3. Đổi tên: *Site configuration → Change site name* → ví dụ `kho-ewb` → `https://kho-ewb.netlify.app`.
4. Có tên miền riêng: *Domain management → Add a domain*, làm theo hướng dẫn trỏ DNS.

**Quan trọng:** sau khi có địa chỉ web, vào Firebase **Authentication → Settings → Authorized domains → Add domain** → thêm `kho-ewb.netlify.app` (và tên miền riêng nếu có). Không thêm thì không đăng nhập được.

## Bước 5. Đăng nhập lần đầu và chuyển dữ liệu
1. Mở website → **Chưa có tài khoản? Đăng ký** → đăng ký bằng **đúng email quản lý** → vào thẳng với quyền Quản lý.
2. Bấm **Người dùng** (góc trên) → mục **Nhập dữ liệu sao lưu** → chọn file `kho-ewb-saoluu-....json` → đồng ý → đợi báo "Xong" → tải lại trang.

## Bước 6. Thêm nhân viên
- Nhân viên mở website → **Đăng ký** bằng email của họ → màn hình báo "chờ duyệt".
- Quản lý vào **Người dùng** → chọn vai trò → **Lưu**. Nhân viên tải lại trang là dùng được.

| Vai trò | Được làm |
|---|---|
| Quản lý | toàn quyền, duyệt người dùng, nhập sao lưu |
| Thủ kho | xem + lập / sửa / xóa phiếu |
| Chỉ xem | chỉ xem báo cáo, tải PDF / Excel |
| Chờ duyệt / Đã khóa | không vào được |

## Lưu ý
- Gói miễn phí Firebase: 50.000 lượt đọc + 20.000 lượt ghi mỗi ngày, dư cho kho cỡ này.
- Sao lưu: nút **Tải Excel** trên website vẫn dùng như cũ; nên tải định kỳ.
- Sau khi chuyển sang website, **ngừng lập phiếu trên trang Claude cũ** để không bị lệch dữ liệu.
