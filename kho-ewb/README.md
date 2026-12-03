# Kho EWB – Nhập Xuất Tồn

Trang quản lý kho bia (nhập, xuất, tồn, tank, san bia, dán nhãn, vỏ keg, báo cáo PDF/Excel) chạy dưới dạng artifact trên claude.ai.

- Bản đang chạy: https://claude.ai/artifact/M2KkBCdRvzPRVEuJpKLRUp
- Dữ liệu (phiếu, tank, mã hàng sửa…) nằm trong cơ sở dữ liệu của artifact, **không** nằm trong repo này.

## Cấu trúc

```
kho-ewb/
├── build.py              ghép src/ thành 1 file HTML
├── dist/kho-ewb.html     bản đã ghép — đây là file được publish
└── src/
    ├── index.html        khung trang (header, menu, dialog) + chỗ chèn CSS/JS/danh mục
    ├── styles.css        toàn bộ CSS (xem chú thích đầu file về các lớp ghi đè)
    ├── items.json        danh mục mã hàng gốc (từ file TON1.2_v12.xlsx)
    └── js/               mã chạy, ghép theo thứ tự tên file
        01-loi.js                      tiện ích, trạng thái S/C, tính tồn kho, lô, keg lẻ
        02-dau-trang.js                KPI + biểu đồ hạn dùng, nút nền sáng/tối
        03-bang-va-tab.js              hàm vẽ bảng, các tab báo cáo (Tổng quan, Tồn bia, Tồn lô, NVL, NXT, Nhập/Xuất, San, Mã hàng)
        04-phieu.js                    khung phiếu, dòng hàng, dán từ Excel, lưu phiếu nhập/xuất/san/hủy/mã hàng
        05-loc-ma.js                   thanh lọc mã trong phiếu
        06-tank-va-cong-thuc.js        tính mực tank, tab Tank, tab Công thức + dự toán
        07-sua-huy-phieu.js            sửa / xóa / hủy phiếu, sửa mã hàng, form bồn, hao hụt, chia lô FIFO
        08-nau-chiet.js                phiếu nấu, phiếu chiết (+ PDF), công thức, NVL thay thế
        09-excel-phu-va-viec-can-lam.js sheet Excel phụ, "Việc cần làm hôm nay"
        10-keg-le-va-me-tank.js        keg lẻ, thông tin mẻ trong tank, lưu trữ mẻ
        11-xuat-excel.js               nút Tải Excel (toàn bộ sổ)
        12-ton-dau-ky.js               nhập tồn đầu kỳ, làm lại từ đầu
        13-bao-cao-ton.js              báo cáo Tồn bia / Tồn NVL (PDF + Excel)
        14-sap-xep-bang.js             bấm tiêu đề cột để sắp xếp
        15-ban-thanh-pham-dan-nhan.js  phiếu nhập BTP, BTP chai/lon, phiếu dán nhãn / đóng thùng
        16-bia-hu.js                   bia hư: tách khỏi xuất, nút Báo hư
        17-vo-keg.js                   quản lý vỏ keg
        18-dien-thoai.js               điện thoại: trang chủ nút lớn, tra cứu nhanh, hình tank, menu dưới
        19-menu-trai.js                menu trái: biểu tượng + số đếm
        20-phieu-gon.js                phiếu nhập/xuất gọn trên điện thoại (nút −/+, ngày SX → lô)
        21-o-chon-ma.js                ô chọn mã: tìm theo tên/nhóm/mã/chủ hàng, không dấu
        99-khoi-dong.js                kết nối cơ sở dữ liệu, tải dữ liệu (gộp nhiều thay đổi thành 1 lần vẽ lại), khởi động
```

Toàn bộ JS chạy trong **một khối `{ … }` chung** (ghép theo thứ tự tên file), nên các file dùng chung biến với nhau.

## Sửa và publish

1. Sửa file trong `src/`.
2. `python3 build.py` → tạo `dist/kho-ewb.html`.
3. Publish `dist/kho-ewb.html` lên artifact (cùng URL ở trên), giữ capabilities `db`, `downloads`, `user`.

Lưu ý: nếu ai đó sửa thẳng trên artifact (không qua repo), hãy lấy bản mới nhất từ artifact về và cập nhật lại `src/` trước khi sửa tiếp, để không ghi đè mất thay đổi.

## Dữ liệu (collection trong cơ sở dữ liệu artifact)

| Collection | Nội dung |
|---|---|
| `nhap` | dòng nhập kho (kể cả chiết từ tank, dán nhãn, tồn đầu kỳ) |
| `xuat` | dòng xuất kho (kể cả xuất NVL nấu, dán nhãn, khui keg lẻ) |
| `huy` | dòng hủy hàng / hủy keg lẻ theo lít |
| `san` | phiếu san bia (vao / ra / keg lẻ) |
| `mahang` | mã hàng thêm mới hoặc sửa (ghi đè danh mục gốc) |
| `bon`, `bonlog`, `bonluutru` | tank, lịch sử nạp/chiết/hao, mẻ đã lưu trữ |
| `congthuc`, `thaythe` | công thức nấu, NVL thay thế |
| `kegle` | keg lẻ tạo tay / từ phiếu chiết |
| `luhu` | báo bia hư theo lô |
| `vokeg` | phiếu vỏ keg (nhận, trả, nhập, hỏng…) |
| `baocao/vieccanlam` | bản tóm tắt "Việc cần làm" (trang tự ghi) |
