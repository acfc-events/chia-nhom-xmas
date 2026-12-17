# Hệ thống chia nhóm Giáng Sinh – Hướng dẫn cài đặt

Thời gian cài: khoảng 20–30 phút. Không cần thẻ thanh toán, không tốn phí.

## Có gì trong thư mục

| File | Dùng để |
|---|---|
| `index.html` | Trang mọi người mở trên điện thoại (sau khi quét QR) |
| `screen.html` | Trang chiếu lên LED: mã QR, phòng chờ, Plinko, kết quả |
| `config.js` | **File duy nhất bạn cần sửa** |
| `firestore.rules` | Luật bảo mật, dán vào Firebase |
| `css/`, `js/` | Giữ nguyên, không cần sửa |

---

## BƯỚC 0 – Xem thử trước (không cần cài gì)

Sau khi đưa lên GitHub (bước 3), mở `.../screen.html?demo`:
- Bấm ⚙ → **+ Thêm 200 người ảo** → đóng bảng → bấm **Bắt đầu chia nhóm**.
- Mở thêm 1 tab `.../index.html?demo` trên **cùng máy** để giả làm điện thoại.

Chế độ DEMO chỉ chạy trên 1 máy. Muốn điện thoại thật dùng được thì làm tiếp bước 1–5.

---

## BƯỚC 1 – Tạo Firebase (nơi lưu dữ liệu realtime)

1. Vào **https://console.firebase.google.com** → đăng nhập Gmail → **Create a project**.
2. Đặt tên, ví dụ `chia-nhom-xmas` → **tắt** Google Analytics → Create.
3. Ở trang chủ project, bấm biểu tượng **`</>` (Web)** → đặt tên app → **Register app**.
4. Firebase hiện một đoạn `const firebaseConfig = { apiKey: "...", ... }`.
   → Mở file `config.js`, dán từng giá trị vào phần `firebase: { ... }`.
5. Trong `config.js`, sửa `adminEmails` thành **Gmail của bạn**.

## BƯỚC 2 – Bật cơ sở dữ liệu và đăng nhập

**Firestore:**
1. Menu trái **Build → Firestore Database → Create database**.
2. Location chọn **asia-southeast1 (Singapore)** → chọn **Production mode** → Create.
3. Vào tab **Rules**, xoá hết, dán toàn bộ nội dung file `firestore.rules`.
4. Sửa `email-cua-ban@gmail.com` thành Gmail của bạn → **Publish**.

**Đăng nhập Google (để chỉ bạn bấm được nút chia nhóm):**
1. **Build → Authentication → Get started**.
2. Tab **Sign-in method** → **Google** → bật **Enable** → chọn email hỗ trợ → Save.

## BƯỚC 3 – Đưa lên GitHub Pages

1. Vào **github.com** → **New repository** → tên `chia-nhom-xmas` → chọn **Public** → Create.
2. Bấm **uploading an existing file** → kéo **toàn bộ file và thư mục** (`index.html`, `screen.html`, `config.js`, `css`, `js`…) vào → **Commit changes**.
3. Vào **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main** / **(root)** → Save.
4. Đợi 1–2 phút, link web sẽ có dạng:
   `https://TEN-GITHUB.github.io/chia-nhom-xmas/`

> Nếu bạn có quyền vào tài khoản GitHub `acfc-vietnam` (nơi đang chạy trang Xmas 2026), làm trong đó thì link sẽ đồng bộ: `acfc-vietnam.github.io/chia-nhom-xmas/`.

## BƯỚC 4 – Cho phép tên miền GitHub đăng nhập

Firebase → **Authentication → Settings → Authorized domains → Add domain** → nhập `TEN-GITHUB.github.io` (không có `https://`).

## BƯỚC 5 – Chạy thử thật

1. Trên laptop nối LED, mở `https://TEN-GITHUB.github.io/chia-nhom-xmas/screen.html`.
2. Bấm ⚙ (góc phải trên, hoặc phím **S**) → **Đăng nhập Google** → thấy ✅ Quản trị là được.
3. Chỉnh số nhóm, tên nhóm, màu cờ → **Lưu nhóm**.
4. Lấy 3–5 điện thoại (cả WiFi và 4G) quét QR → điền → xem tên hiện lên LED.
5. Bấm **Bắt đầu chia nhóm** → xem Plinko → điện thoại đổi màu.
6. Test xong: ⚙ → **Xoá hết, mở ván mới**.

---

## Ngày sự kiện – checklist

- [ ] Test lại toàn bộ trước giờ G **ít nhất 1 tiếng**.
- [ ] Laptop cắm sạc, tắt chế độ ngủ / tắt màn hình.
- [ ] Chrome, zoom 100%, bấm **F** để toàn màn hình.
- [ ] Đã đăng nhập Google trong ⚙ (thấy ✅ Quản trị).
- [ ] Đã bấm **Xoá hết, mở ván mới** để xoá dữ liệu test.
- [ ] Bật loa laptop nếu muốn có tiếng "tách tách" khi bi rơi.
- [ ] Nhắc mọi người: **giữ trang mở, đừng tắt màn hình** sau khi vào phòng chờ.

**Trong lúc chơi:**
- Ai nhập sai tên / nhập 2 lần: bấm vào tên đó trên LED → xoá.
- MC hô 3–2–1 → bấm **Bắt đầu chia nhóm** (hoặc phím **Enter**).
- Muốn chia lại: ⚙ → **Chia lại (giữ người chơi)** → bấm Bắt đầu lần nữa.
- Muốn chiếu lại hiệu ứng: ⚙ → **Xem lại hiệu ứng**.

## Cách chia nhóm hoạt động

- Hệ thống chia **trước**, Plinko chỉ diễn lại kết quả → mỗi nhóm luôn **chênh nhau tối đa 1 người**.
- Người cùng phòng ban được **rải đều** sang các nhóm (để mọi người giao lưu chéo).
- Người vào sau khi đã bấm nút sẽ thấy "Đã chia nhóm xong, gặp MC".

## Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Góc trái dưới có chữ **DEMO** dù đã cài | `config.js` chưa có `apiKey`, hoặc mở link có `?demo` |
| Bấm Đăng nhập báo lỗi `unauthorized-domain` | Làm lại Bước 4 |
| Đăng nhập được nhưng ⛔ Không có quyền | Email trong `config.js` khác email đăng nhập |
| Bấm Lưu nhóm / Bắt đầu báo `permission` | Email trong `firestore.rules` sai hoặc chưa Publish |
| Điện thoại báo "Chưa vào được" | Phòng chờ chưa mở (admin chưa đăng nhập lần nào) hoặc đã chia xong |
| Sửa `config.js` trên GitHub mà web chưa đổi | Đợi 1–2 phút, tải lại trang (Ctrl+F5) |

Mức dùng thực tế (~200 người) chỉ khoảng vài nghìn lượt đọc/ghi, rất xa giới hạn miễn phí của Firebase.
