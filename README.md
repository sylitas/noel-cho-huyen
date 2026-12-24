# noel-cho-huyen

Trang web tĩnh gửi Huyền mùa Giáng Sinh 2026 — hero 3D (cây thông hạt vàng + tuyết rơi), showcase 8 tấm ảnh có parallax, và một lá thư để trống cho anh viết.

- Live: https://noel-cho-huyen.sylitas.com
- Host: GitHub Pages (nhánh `main`, thư mục gốc)
- Không framework, không build, không npm — sửa file rồi push là xong.

## Cấu trúc

```
index.html            nội dung trang (caption + bức thư nằm ở đây)
                      thứ tự: hero 3D → showcase 8 ảnh → dải ảnh full-bleed → lá thư
css/style.css         toàn bộ giao diện
js/scene.js           cảnh 3D: cây thông bằng hạt sáng, tuyết, sao
js/main.js            reveal khi cuộn, parallax, nghiêng 3D theo con trỏ
assets/photos/        ảnh (hero.jpg + 01.jpg … 08.jpg)
assets/vendor/        three.min.js (r159, bản UMD — để mở file:// cũng chạy)
assets/og-cover.jpg   ảnh preview khi share link (cắt từ 03.jpg)
CNAME                 noel-cho-huyen.sylitas.com
```

## Ba việc hay phải làm

### 1. Viết bức thư

Mở `index.html`, tìm `class="paper__body"`. Trong đó có sẵn một dòng comment. Xoá comment, thêm mỗi đoạn là một `<p>…</p>`:

```html
<div class="paper__body">
  <p>Đoạn một…</p>
  <p>Đoạn hai…</p>
</div>
```

Giấy thư kẻ dòng đúng theo `line-height: 2.15`, nên chữ tự nằm trên từng dòng. Chữ ký sửa ở `<span class="paper__sign-name">anh</span>`.

### 2. Sửa caption ảnh

Mỗi ảnh là một `<article class="shot">` trong `index.html`. Caption nằm trong `<p>` ngay dưới `<span class="shot__num">`. Số thứ tự nằm ở `shot__num` — đổi ảnh thì nhớ đổi số.

### 3. Thêm / thay ảnh

Thả ảnh vào `assets/photos/` rồi trỏ `src` cho đúng. Ảnh đang để 1440×1800 (tỉ lệ 4:5), mỗi file ~400 KB. Ảnh gốc trong `~/Pictures` trên M2 là `redbutton_1CFDE2_0xx.jpg`:

| File trong repo | Ảnh gốc | Nội dung |
|---|---|---|
| hero.jpg | 050 | dải ảnh full-bleed ngay trước lá thư |
| 01.jpg | 013 | Match chưa này!!! |
| 02.jpg | 032 | Giờ đã match nhao chưaaaa ???? |
| 03.jpg | 017 | Luôn chống lưng cho vợ |
| 04.jpg | 024 | Giữ mãi nụ cười này vợ nhé <3 |
| 05.jpg | 037 | Ngon điên 🤤 |
| 06.jpg | 040 | Mãi là công chúa của anh nhé 👑 |
| 07.jpg | 049 | Xinh điên !!!!!! |
| 08.jpg | 057 | Giúp anh làm điểm tựa để đi tiếp trên chạng đường tương lai nhé ❤️‍🔥 |

Resize lại nếu thay ảnh nặng:

```bash
sips -Z 1800 -s format jpeg -s formatOptions 82 ảnh.jpg --out assets/photos/01.jpg
```

## Xem bản local

Mở thẳng `index.html` bằng trình duyệt (đúp chuột) — chạy được luôn, không cần server, không cần mạng (font Google Fonts tải từ CDN; offline thì rơi về font hệ thống).

## Deploy

```bash
cd ~/Documents/self_project/noel-cho-huyen
git add -A && git commit -m "..." && git push
```

Pages tự build lại sau ~1 phút. DNS: `CNAME noel-cho-huyen → sylitas.github.io` ở zonedns.vn.

## Ghi chú kỹ thuật

- **3D**: `THREE.Points` + additive blending, 3200 hạt cho cây, 900 hạt tuyết, 90 bóng trang trí. Không dùng model/asset ngoài → trang nhẹ (~4,5 MB chủ yếu là ảnh).
- **Mở `file://` được**: three.js ở `assets/vendor` là bản UMD (ES module sẽ bị CORS chặn khi mở file trực tiếp).
- **Hiệu năng**: vòng vẽ tạm dừng khi hero ra khỏi màn hình hoặc tab bị ẩn; pixel ratio chặn ở 2; parallax chạy trong 1 vòng `requestAnimationFrame`.
- **Tôn trọng `prefers-reduced-motion`**: tắt parallax, nghiêng, tuyết; trang hiển thị như ảnh tĩnh.
- **Không có WebGL**: tự thêm `body.no-3d`, hero dùng nền gradient thay cảnh 3D.
- **Tilt 3D** trên ảnh và giấy thư chỉ bật khi `hover: hover` (desktop), mobile không bị rung.
