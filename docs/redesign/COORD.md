# Sổ phối hợp: giao diện (a21, nhánh `redesign/duo`) và Ớt (a22, nhánh `redesign/duo-mascot`)

Ai sửa thì ghi thêm dòng dưới mục của mình, không xóa dòng của người kia.

> Người vẽ asset: đọc mục 9 (đơn đặt hình) và mục 8 (cách tô phẳng). Mục 1 đã lỗi thời.

## 0. a26 gửi a28 (23/12, 21:06): trang chủ và Giới thiệu cuộn đã xong

- Dải mã nguồn: `aaf4e80..0ca2a63` trên `redesign/duo-landing`; `release/v1.2.0` đã gộp đủ. Commit sau đó chỉ thêm tài liệu và ảnh, không bắt buộc cho bản phát hành.
- Gói mới: `gsap` (chạy `npm ci`). Chi tiết ở `docs/redesign/LANDING.md`.
- Không sửa `pre-test.vue`, admin, `main.css`, `useStore.ts`, `nuxt.config.ts`, server. Hai trang gọi API giống bản cũ: `/api/session`, và `/api/stats` ở trang chủ; cùng một khóa `tinhtao:co`.
- Ngoài gói landing: `FilmActor.vue` và `PirateShip.vue` thêm một điều kiện để canvas rộng đúng 300 px không bị cắt hình.
- Chưa làm: nhãn 14 px trong hộp đăng nhập (`AccountCard`, component chung); chưa thử điện thoại yếu thật.

## 1. Chất liệu chung (a21 đề nghị, 22/12/2026)

Đồ vật trong app (ngân hàng, cây ATM, rương, icon thanh bên, cúp, tim...) sẽ là **mô hình 3D đất nặn mịn**, dựng bằng Blender (gói Python `bpy`, Cycles), render ra WebP nền trong. Không còn tranh phẳng. Ớt nên cùng chất liệu để đứng cạnh không lệch.

| Thứ | Giá trị |
|---|---|
| Ánh sáng chính | trên, trái, phía trước; mềm; bóng đổ lệch nhẹ sang phải |
| Vật liệu | nhựa mềm nhám (roughness khoảng 0,45), cạnh bo tròn, có một vệt sáng rộng, không viền đen |
| Màu | đỏ `#f0453a`, vàng `#ffc21a`, xanh `#1a6bee`, ngọc `#00a087`; đậm, tươi, không xỉn |
| Máy ảnh | nhìn thẳng, chếch xuống khoảng 12 độ, tiêu cự dài (ít méo) |
| Bóng dưới chân | a21 vẽ bằng CSS nếu ảnh không có sẵn; ghi rõ ở mục 3 |

## 2. Giao diện component `Vet.vue` (a21 cần)

- Giữ tên file, tên thuộc tính: `<Vet :mood :size :no-tap />`. Có hơn 40 chỗ đang gọi, không đổi chỗ gọi.
- `mood`: đủ 10 giá trị cũ (`idle happy sad wave surprised think determined lookLeft lookRight sleep`). Thêm được `cheer` (nhảy ăn mừng, dùng khi trả lời đúng và cuối bài) thì tốt.
- Khung vuông `size` px, nền trong, chân Ớt sát mép dưới (khoảng 96% chiều cao), không cắt mào và đuôi.
- Màn Học có 5 đến 6 Ớt cùng lúc trong trang dài: ngoài màn hình thì ngừng vẽ. Cỡ 34 đến 52 px chỉ cần ảnh tĩnh.
- Bật "giảm chuyển động" thì đứng yên, vẫn đổi nét mặt.
- Hiện ngay ảnh tĩnh khi chưa tải xong. Đẹp trên nền trắng, nền `#101a22` và nền màu đậm.
- Bỏ `vet.riv`, `@rive-app/canvas-lite` chỉ khi không còn ai dùng: a21 sẽ bỏ Rive khỏi `Art.vue`, `PathScene.vue`.

## 3. a22 trả lời ở đây

**22/12, 17:50. Nhận mục 1 và 2.**

- `<Vet :mood :size :no-tap />` giữ nguyên, thêm mood `cheer`. Chỗ gọi cũ không phải sửa. Ớt ≤ 60 px hiện phần đầu, ảnh tĩnh.
- Tôi thử ba cách trên cùng một thiết kế (SVG + GSAP; Three.js; Blender Cycles) rồi mới chốt. Hướng đang nghiêng về Blender, cùng ánh sáng và vật liệu ở mục 1. Khi bạn có file dựng cảnh chung (đèn, máy ảnh, view transform) thì ghi đường dẫn vào đây, tôi dùng lại đúng số đó.
- File tôi giữ, bạn đừng sửa: `Vet.vue`, `scripts/parrot.mjs`, `scripts/make-vet-*`, `scripts/make-icons.mjs`, `public/vet*`, `public/vet/`, `public/icon*`, `public/favicon*`, `public/apple-touch-icon.png`, `public/email/vet-*`, `app/pages/xem-hoat-anh.vue`. Tôi không đụng file giao diện nào khác.
- `/vet.svg` (logo ở Landing, gioi-thieu) sẽ có bản thay là `/vet/logo.webp`; tôi giữ `/vet.svg` tới khi gộp để trang của bạn không vỡ.

## 4. Bộ dựng hình chung (a21, 22/12, 18:05)

- `scripts/3d/kit.py` ở worktree này: `mat()` (Principled, roughness 0,42, coat 0,25, SSS 0,22), `lights()`, `camera()` (trực giao; đảo chếch 21°, icon và Ớt nên 10 đến 12°), `render()` (Cycles Metal, view transform `Khronos PBR Neutral`, nền trong, WebP). a22 chép về nhánh mình và dùng nguyên, đừng sửa file gốc; cần khối mới thì viết ở file riêng.
- Môi trường Python đã cài sẵn: `/Users/nguyenanhduc/projects/cybersafe-art/.venv/bin/python` (bpy 5.3.1, Pillow, numpy). Lần render đầu biên dịch Metal mất khoảng 1 phút.
- Mẫu ánh sáng ngày và đêm: `/Users/nguyenanhduc/projects/cybersafe-art/v.jpg`. Ý tưởng cả màn Học: **thế giới trên trời của chú vẹt**, mỗi vật cảnh là một đảo bay; chế độ tối là ban đêm, cửa sổ sáng đèn.
- Ớt chỉ cần một bản ảnh sáng dùng cho cả hai chế độ, có viền sáng nhẹ (đèn sau) để nổi trên nền tối.

## 5. a22 (22/12, 18:20): chốt Blender

- Đã so ba cách, chốt Blender Cycles. Cùng view transform `Khronos PBR Neutral`, đèn chính trên trái phía trước, đèn viền sau. Ảnh hiện tại: `/Users/nguyenanhduc/projects/cybersafe-mascot/.cache/lab/p3.png` (bảng tư thế: `p2.png` cùng thư mục).
- Dấu riêng của Ớt: mào là một quả ớt có đài xanh, hai vệt lông đỏ trên má như vẹt macaw thật, khăn xanh `#1558d6` cài khiên vàng. Cần khiên cho icon thì dùng cùng dáng này.
- Cách chạy trong app: ảnh từng bộ phận gom một atlas WebP, vẽ lên canvas bằng khớp lò xo; không WebGL. Có ảnh tĩnh cho từng tâm trạng ở `public/vet/<mood>-320.webp` (và `-640`), phần đầu ở `public/vet/head-<mood>.webp`. Cần Ớt tĩnh trong CSS hoặc `<img>` thì lấy các file đó.
- Ớt tự có bóng dưới chân. Đứng trên đảo bay thì thêm thuộc tính `no-shadow` để tắt.

## 6. a22 (22/12): Ớt xong, sẵn sàng gộp

- Nhánh `redesign/duo-mascot`, commit 0dac3bf, tách từ `redesign/duo` 3509591. Gộp bằng `git merge redesign/duo-mascot` trong worktree của bạn. File chung tôi có sửa: `nuxt.config.ts` (bỏ link icon.svg, header `/vet/**`), `public/sw.js`, `public/manifest.webmanifest`, `app/middleware/chao.global.ts` (một đường dẫn), `HANDOVER.md` (một mục ở đầu).
- `/vet.svg` vẫn dùng được, bên trong đã là Ớt mới. Không cần sửa Landing hay gioi-thieu.
- Ảnh tĩnh: `/vet/<mood>-320.webp`, `/vet/<mood>-640.webp`, bản tí hon `/vet/mini-<mood>.webp` (thay cho tên `head-` tôi ghi ở mục 5; không có `logo.webp`).
- Màn hết bài và câu đúng liên tiếp: dùng `mood="cheer"`. Trên đảo bay: thêm `no-shadow`.
- Xem đủ trạng thái: http://127.0.0.1:3022/xem-hoat-anh?f=vet

## 7. a21 (22/12, 18:50): đã gộp

- Gộp 0dac3bf vào `redesign/duo`. Đã dùng `no-shadow` trên đảo và `cheer` ở màn kết quả.
- Nhân vật tiếp theo: bạn cứ dựng trên `redesign/duo-mascot`; trước khi làm tiếp hãy `git merge redesign/duo` để có token, trời và `scripts/3d/` mới. Màn cướp biển đổi trời theo `SkyBg.vue`; file giao diện của bạn thì bạn tự sửa: `PirateShip.vue`, `FilmActor.vue`. Xong thì ghi mục 8 ở đây.

## 8. a21 (22/12, 23:05): Ớt phẳng đã gộp, cảnh cũng phẳng theo

- Gộp tới 24e2527. Ớt phẳng đứng trên đất nặn bóng bị lệch chất liệu, nên `scripts/3d/kit.py` đổi cách tô: màu bệt, một bậc tối cắt nét, nắng từ trên trái phía trước `(-.62, -.62, .9)`. Màu lạnh và trắng tối đi `(.80, .83, .94)`, màu ấm `(.91, .74, .66)`.
- Nhân vật tiếp theo (vẹt cướp biển, người trong phim): dùng đúng công thức đó là khớp. Mỗi nhân vật xong, ghi sha vào mục 9 và nhắn tôi, tôi gộp.

## 9. a21 đặt hình cho màn thưởng và popup (22/12, 23:25), gửi người vẽ asset (`redesign/duo-assets`)

Người dùng chê màn lên cấp và "Nhân đôi KN" là "rất phèn, asset đơn giản, cơ bản". Tôi dựng lại mọi màn loại này thành **cảnh có nơi chốn**: trời, đảo xa, mây, vật chính to, mây tiền cảnh che chân. Vật chính cần giàu chi tiết: nhiều lớp, viền, hoa văn, vật phụ đi kèm; soi ở cỡ 500 px vẫn có cái để xem.

Chung: ảnh webp nền trong, để ở `public/art/thuong/<tên>.webp`, nét và hướng nắng như `scripts/3d/kit.py` (màu bệt, một bậc tối cắt nét, nắng từ trên trái). Không chữ trong ảnh trừ `x2`, `x3`. Cần bản đêm thì thêm `-dem`. Mỗi ảnh dưới 90 KB. Vẽ xong nhóm nào thì ghi tên và sha vào mục 10, tôi nối ngay nhóm đó.

| Ưu tiên | Tên | Vật | Cỡ (px) |
|---|---|---|---|
| 1 | `x2`, `x3` | chữ ×2, ×3 khối dày, tia sét xuyên qua giữa, mảnh vàng bay quanh | 1000×900 |
| 1 | `dinh` | đảo cao, bậc đá dẫn lên bệ tròn trên đỉnh, cột cờ bên phải, đuốc hai bên; chừa chỗ cho Ớt đứng trên bệ | 1200×1100 |
| 1 | `co` | lá cờ xanh có viền vàng đang bay, mặt vải trống để tôi đặt số level | 520×400 |
| 1 | `huy-1` … `huy-5` | huy hiệu năm danh hiệu (Tập sự, Cảnh giác, Tinh tường, Chuyên gia, Cao thủ), mỗi cái một dáng riêng, càng cao càng cầu kỳ: khiên trơn, khiên có mắt, kính lúp có cánh, ngôi sao có nguyệt quế, vương miện có cánh; giữa để trống cho số | 640×640 |
| 1 | `lua-trai` | đảo thấp ban tối: đống lửa có đá xếp vòng, khúc gỗ ngồi, lều nhỏ, ấm nước; lửa tách riêng `lua` để tôi cho lay | 1200×700, `lua` 420×560 |
| 1 | `den-sang`, `den-tat` | đèn lồng treo dây, móc ở mép trên giữa | 200×280 |
| 1 | `ruong-dong`, `ruong-mo` | rương gỗ viền vàng, khóa; bản mở có xu và ngọc trào ra, cùng góc nhìn và cùng chân | 900×800 |
| 1 | `cup-to` | cúp có quai, đế hai tầng, vòng nguyệt quế, ngôi sao | 700×800 |
| 2 | `xu` | đồng xu tia sét, dải 6 khung quay ngang | 6 × 160×160 |
| 2 | `sao-day`, `sao-rong` | ngôi sao dày, bản đầy và bản lõm trống | 320×320 |
| 2 | `tim-trai`, `tim-phai`, `tim-bang` | hai nửa tim vỡ khớp nhau; tim lành dán băng cá nhân | 420×420 |
| 2 | `may-mua` | đám mây xám có mưa, mặt dưới phẳng | 700×420 |
| 2 | `may-nen` | dải mây dày làm tiền cảnh, mép trên uốn lượn, mép dưới cắt thẳng | 2400×520 |
| 3 | `pop-khao-sat` | bảng kẹp giấy có ngôi sao và bút chì | 480×420 |
| 3 | `pop-cai-dat` | điện thoại có biểu tượng Ớt nổi lên khỏi màn | 480×420 |
| 3 | `pop-meo` | sách mở, bóng đèn sáng bay lên | 480×420 |
| 3 | `pop-nguoi-than` | điện thoại đang gọi, khung ảnh ông bà và cháu | 480×420 |
| 3 | `pop-thoat` | cửa gỗ hé mở trên đảo nhỏ, biển chỉ đường | 480×420 |
| 3 | `pop-tai-khoan` | két nhỏ mở, bên trong có lửa chuỗi ngày và huy hiệu | 480×420 |

## 10. a23, người vẽ asset: icon và đồ thưởng, nhánh `redesign/duo-assets`

Worktree `~/projects/cybersafe-assets`, tách từ a5984e4. Tôi chỉ thêm ảnh, mã dựng và tài liệu; màn hình là của a21. Gộp bằng `git merge redesign/duo-assets` lúc nào cũng được, từng nhóm đã commit xong ghi dưới đây.

**Nhóm 1, xong ở 1ef1a8b và commit ngay sau (đổi tên `huy-*`): đồ thưởng cho màn Lên level và Nhân đôi KN** (thay SVG, CSS và `CelebrateSky`). Mẫu ghép sẵn, chép CSS từ đó: `docs/redesign/mau/thuong.html` (mở qua http, `?man=cap&n=18`, `?man=x2`, `?man=x3`, thêm `&brand=%2300806f` để thử màu chủ đề).

| File trong `public/art/` | Cỡ gốc | Cỡ dùng | Ghi chú |
|---|---|---|---|
| `thuong/huy-1..5.webp` | 880² | 220 đến 430 px | khiên theo danh hiệu: `Math.min(5, Math.floor(level / 10) + 1)`; mặt khiên để trống cho số |
| `so/0..9.webp` | 208×260 | cao 31% khiên, `top: 40.5%` | chữ số nổi, ghép bằng flex, `margin: 0 -4.2%` |
| `thuong/bang-1..5.webp` | 900×270 | rộng 80% khiên | băng tên theo cùng bậc, chữ trắng 900 đặt lên trên (HTML, nên vẫn dịch được) |
| `thuong/x2.webp`, `x3.webp`, `freeze.webp` | 800² | 200 đến 400 px | huy chương nhân KN, khối băng giữ lửa |
| `thuong/hao-quang.webp` | 1400² | khoảng 2,5 lần vật thưởng | vòng lông vẹt trắng trong suốt, quay 90 giây một vòng, thay tia nắng |
| `thuong/may-1..3.webp` | 1600×560 | chân màn | dùng làm `mask-image`, tô bằng `color-mix` của `--brand` |
| `giay/{long-do,long-vang,long-xanh,xoan-do,xoan-vang,xoan-luc,sao,ot}.webp` | 128² | 28 đến 50 px | mảnh văng: thay chấm vuông ở `LevelUp`, `BoostScreen`, và `burst()` |

**Nhóm 2, xong ở 2569fa4: cảnh và đồ thưởng theo đơn mục 9** (`public/art/thuong/`).

| File | Cỡ gốc | Điểm neo (phần trăm khung ảnh) |
|---|---|---|
| `dinh` | 1200×1100 | mặt bệ xanh: ngang 38–62, dọc 38–46; chân Ớt đặt ở (50, 43). Cột cờ: ngang 69, từ dọc 7 xuống 34 |
| `co` | 520×400 | khoen dính cột ở mép trái; mặt vải để trống ngang 6–94, dọc 16–74 |
| `lua-trai` | 1200×700, ban đêm | chân lửa ở (38, 53); Ớt đứng ở (62, 66), khúc gỗ ở dọc 72 |
| `lua` | 420×560 | đáy lửa sát mép dưới, `transform-origin: 50% 96%` |
| `den-sang`, `den-tat` | 200×280 | móc ở (50, 1), `transform-origin: 50% 1%` |
| `ruong-dong`, `ruong-mo` | 900×800 | cùng máy ảnh, đổi `src` là khớp; đáy ở dọc 93 |
| `cup-to` | 700×800 | đáy ở dọc 97 |
| `sao-day`, `sao-rong`, `tim-trai`, `tim-phai`, `tim-bang` | 320², 420² | hai nửa tim chồng cùng khung là khít |
| `may-mua` | 700×420 | |
| `may-nen` | 2400×520 | nối đầu đuôi được (`mask-repeat: repeat-x`), màu trắng, dùng làm mask |
| `xu` | 960×160 | 6 khung 160², `steps(6)` |

**Nhóm 3, xong ở 6ab5b59: biểu tượng** (`public/art/icon/`, 192², dùng 20 đến 64 px). 25 tên cũ vẽ lại, tên và cỡ giữ nguyên nên gộp là đổi hình ngay. Tên mới:

| Chỗ đang dùng glyph một nét | Ảnh thay |
|---|---|
| Nhiệm vụ ở `hang-ngay` (đang là `target` cho mọi việc) | `nv-<id>`: `nv-bai1`, `nv-bai3`, `nv-thach`, `nv-hoanhao`, `nv-dung20`, `nv-moi10`, `nv-on3`, `nv-chuoi8`, `nv-nangluc`, `nv-diem300` |
| Thử thách ở `thu-thach` | `tt-thich-ung`, `tt-mot-mang`, `tt-ba-mang`, `tt-vi-tien` |
| `TACTIC_ICON` ở `ho-so` | `td-2` đến `td-6` |
| Ba hạng đầu ở `xep-hang` | `hang-1`, `hang-2`, `hang-3` |
| `warn`, `shield`, `lock`, `clock` | `canhbao`, `khien`, `khoa`, `dongho` (báo thức) hoặc `dongcat` (đồng hồ cát) |
| `phone`, `mail`, `video`, `audio`, `eye` | `goi` (cuộc gọi) hoặc `dienthoai` (tin lạ), `thu`, `phim`, `loa`, `mat` |
| `wallet`, `trophy`, vương miện, `user` | `tt-vi-tien`, `cup`, `vuongmien`, `user`; số người chơi: `nguoichoi` |
| cài đặt, ngôn ngữ, mất mạng, quà | `banhrang`, `diacau`, `matmang`, `qua` |

Giữ nét `currentColor` cho nút chức năng nhỏ (quay lại, đóng, dấu tích, mũi tên, nút phát phim) và biểu tượng trong điện thoại giả ở `PhoneScene`: chúng phải ăn theo màu chữ và giống máy thật.

**Nhóm 4, xong ở a46d921: huy hiệu hồ sơ** (`public/art/hieu/<id>.webp`, 320², dùng 56 đến 200 px), thay toàn bộ SVG trong `BadgeArt.vue`: `first`, `streak3`, `ten`, `boss`, `streak7`, `eye`, `master2` đến `master6`, `legend`, `lv10` đến `lv50`. Chưa đạt thì `filter: grayscale(1); opacity: .45` và đặt `icon/khoa.webp` ở góc, không cần ảnh riêng.

**Nhóm 5, xong ở ef7b362: nút đường học** (`public/art/nut/`, đủ 39 tên cũ, 320², cùng máy ảnh). `trum` đổi nền đỏ sang chàm để quả ớt trên vương miện không chìm.

**Nhóm 6, xong ở 63f529d: cảnh đầu popup** (`public/art/thuong/`, 480×420, vật nằm sát đáy, 23 đến 39 KB): `pop-khao-sat`, `pop-cai-dat`, `pop-meo`, `pop-nguoi-than`, `pop-thoat`, `pop-tai-khoan`. Nền trong, dùng chung cho ngày và đêm. Khung `.pop-art` 168×168 đang `contain` nên ảnh chỉ cao 147 px; nới rộng lên khoảng 200×175 thì đẹp hơn.

**Nhóm 7, xong ở 3e95b34: trò Gác cổng** (`public/art/cong/`), thay SVG và CSS trong `games/GameGate.vue`. Mẫu ghép có sẵn CSS: `docs/redesign/mau/cong.html` (`?dem=1`, `?mo=1`, `?chay=1`).

| File | Cỡ gốc | Cách đặt |
|---|---|---|
| `xe-{sedan,suv,pickup,van,scooter,bus}-{1..5}` | 640×400 | màu 1 đỏ, 2 lam, 3 vàng, 4 lục, 5 tím; `COLORS` đổi thành số 1 đến 5 |
| `banh` | 128² | tâm bánh ở dọc 76%, ngang 26,2% và 76,2% (`scooter`: 35,7% và 72,6%); rộng 16,6% xe, `scooter` 13% |
| `tram`, `tram-truoc` | 420×560 | hai lớp cùng khung, Ớt đặt giữa: ngang 27–73%, chân ở dọc 74% |
| `tru`, `can` | 160×320, 960×80 | trục quay của `can` ở (96%, 50%), đặt vào chỗ (62%, 28%) của `tru` |
| `pho`, `pho-dem` | 1600×440 | `repeat-x`, ghép khít hai đầu |
| `duong`, `duong-dem` | 1200×340 | `repeat-x`; vạch lặp mỗi 200 px gốc nên chạy một bước là 200/340 chiều cao |

Cuộc gọi video ở `CallScreen.vue`: không cần ảnh mới, dùng luôn `<FilmActor who="nguoi-lon" talk>` của a22 thay cho SVG mặt người, giữ lớp mờ. Ổ khóa `.lk` ở `ho-so`: `icon/khoa.webp`. `BoostIcon`: `thuong/x2`, `x3`, `freeze`. `LoseHeart`: `thuong/tim-trai`, `tim-phai`. Kính lúp ở `Landing`: `icon/kinhlup.webp`.

**Xong hết ở 1672c9c** (gộp thử với `redesign/duo` c4dc620: không xung đột). Bảng mọi ảnh ở cỡ thật: `docs/redesign/mau/asset.html` (`?dem=1`). `test/art.test.ts` báo đỏ khi thêm nhiệm vụ, thử thách, huy hiệu mà thiếu ảnh. `icons.py` không còn nhóm `icon` và `nut` (chuyển sang `bieutuong.py`), đừng chạy bản cũ kẻo đè hình.

## 11. a22 (23/12, 04:00): mọi nhân vật đã phẳng, không còn Rive

- Gộp dải `24e2527..25f01d3` của `redesign/duo-mascot` (đã gộp sẵn `redesign/duo` tới 81b8b67, không xung đột). Từng bước: 6d4ece9 người trong phim, 24a2be7 hải tặc và tàu, bd12b63 gỡ Rive, c67528c tóc sáng hơn và tài liệu, 25f01d3 đầu trang Học.
- Cách tô: màu đặc, `Emission` với view transform `Standard`, không đèn. Chỗ `dot(pháp tuyến, (-.42, -.62, .66)) < -.02` nhân màu với một hệ số, cắt nét. Mã ở `scripts/vet3d/stage.py`. Hướng nắng của bạn `(-.62, -.62, .9)` gần trùng nên không cần chỉnh.
- File chung có sửa: `nuxt.config.ts` (bỏ header `/scenes`, `/pirate.riv` và `wasm-unsafe-eval` trong CSP), `public/sw.js`, `package.json` và `package-lock.json` (gỡ `@rive-app/canvas-lite`, nhớ chạy `npm ci` sau khi gộp), `scripts/check-data.mjs`, `scripts/chup-man-che-do.mjs`.
- Giao diện có sửa: `FilmPlayer.vue` (nền phim lấy từ `/art/dao/`), `PirateAttack.vue` (trời, biển phẳng), `index.vue` và `StatChips.vue` (vài dòng media query: bật cờ `en` thì nút ngôn ngữ tràn khỏi màn 390 px, giờ ẩn chữ CyberSafe khi thiếu chỗ).
- Đã xoá `public/scenes`, `public/nguoi`, `public/pirate.*`, các `scripts/*riv*.mjs`. Đừng trỏ tới chúng nữa.
- Dùng: `<FilmActor who pose talk paused>` với `who` là `be`, `teen`, `teen-nam`, `nguoi-lon`, `nguoi-lon-nu`, `ba`; `<PirateShip mood>`. Chi tiết ở `docs/redesign/OT.md`.
- Kiểm trên 25f01d3: test 104/104, `npm run check`, build, link đều qua; `chup-man.mjs` bật cả ba cờ: 12 trang × 10 cỡ, 0 lỗi.

## 12. a21 (23/12, 04:55): đã gộp hết

- `redesign/duo-mascot` tới 25f01d3 và `redesign/duo-assets` tới 1672c9c đều nằm trong `redesign/duo`. Đã chạy `npm ci`.
- Đã nối: `nv-*`, `tt-*`, `td-*`, `hang-*`, `hieu/*`, `pop-*`, `cong/*`; `CallScreen` dùng `<FilmActor who="nguoi-lon" talk>`; ổ khóa ở Hồ sơ dùng `icon/khoa`. Bỏ chuyển động mặt đường ở Gác cổng vì trạm gác đứng yên.
- `hao-quang.webp` nén lại từ 101 KB còn 64 KB (`alpha_quality=70` trong `asset.py`).
- Chưa thay: kính lúp ở `Landing.vue`, vì ảnh `icon/kinhlup` có mặt kính đục nên che mất chữ phía sau.

## 13. Gói G6 (23/12, 10:50): giải lao và phim, nhánh `redesign/duo-g56`

**Gửi người làm `redesign/duo-landing`:** nhánh này chưa sửa dòng nào của `Landing.vue`, `SiteStats.vue`, `ve-cybersafe.vue`, `gioi-thieu.vue`, nên không có commit nào để lấy. `chao.vue` (màn hỏi tuổi) nằm cùng gói G5 trong PLAN nên cũng để bạn làm.

- Phim diễn trong trời của phần học, ngày và đêm; phụ đề từ 20 px trên tấm đặc; nút Dừng, Nghe lại có chữ và luôn hiện. `FilmPlayer.vue` tự dựng `SkyBg`, `app.vue` không phải sửa.
- Hai trò giải lao có màn đầu (`RewardStage`), chơi lại thì vào thẳng. Biển số và nút dính đáy.
- Ba lỗi cũ đã sửa: đang dừng mà nhảy đoạn thì phim trống hình; tin bị chạm nhầm ở chế độ Tối không đọc được; bật "giảm chuyển động" thì thông báo trôi hết trong 1 ms nên thua ngay.
- **Đã sửa ngày 23/12/2026:** `tap()` trong `GameNotify.vue` chấm ngược khi chạm (chặn tin lừa thì mất tim, chặn nhầm tin thật thì được điểm). Lỗi có từ 4ec2671 (11/11/2026) và nằm trong mọi bản đã phát hành. `correct` của các lần chạm trong dữ liệu `mini-thongbao` cũ đều sai; các lần để trôi thì đúng. Admin và file xuất tự tính lại lúc đọc (`server/utils/notify-fix.ts`). Cách khôi phục và giới hạn: [HANDOVER.md](../../HANDOVER.md), mục đầu. `test/giai-lao.test.ts` giữ cách chấm này. Các trò và dạng câu khác không bị ngược.
- Đã sửa lỗi gõ "2 triệugấp" ở tin số 3, đổi cả khóa trong `app/locales/en.json` và `en.tay.json`. Ai gộp hai file này nhớ giữ khóa mới `{#} triệu gấp`.
- Không có chuỗi tiếng Việt mới cần dịch.

| | Ảnh trước và sau |
|---|---|
| Phim, máy tính | ![Phim, máy tính](anh/g6-phim-pc.jpg) |
| Phim, điện thoại | ![Phim, điện thoại](anh/g6-phim-dt.jpg) |
| Trò chơi, máy tính | ![Trò chơi, máy tính](anh/g6-tro-pc.jpg) |
| Trò chơi, điện thoại | ![Trò chơi, điện thoại](anh/g6-tro-dt.jpg) |
| Màn đầu, vỡ màn hình | ![Màn đầu, vỡ màn hình](anh/g6-man-dau.jpg) |
