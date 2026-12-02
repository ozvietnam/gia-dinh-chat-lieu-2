# Giả định chất liệu — việc cho thợ Google AI Studio (QT 2/12)

Đây là repo DỮ LIỆU, không phải ứng dụng. Không tạo `package.json`, không dựng dev server; thông báo "dev server didn't start" là bình thường, bỏ qua. Chỉ ghi vào `ket-qua/`.

## Bài toán
`muc.jsonl` có 21 mục từ điển (Ch.61–67, lô A1–A2) tên hàng thị trường đã được chốt mã (`maHienTai`) vào một nhóm phân theo CHẤT LIỆU (nhựa 39, cao su 40, sắt thép 73, nhôm 76, kim loại cơ bản 83…). Tên hàng (`ten`) KHÔNG nói chất liệu; chất liệu (nếu có) chỉ nằm trong mô tả mẫu (`banGhiGoc.moTa`). Khi khách chỉ gõ TÊN, mã đang dựa ngầm vào chất liệu của mô tả mẫu mà không ghi giả định. Việc của bạn: làm rõ chỗ ngầm đó bằng chữ luật.

## Với MỖI mục, ghi một dòng vào `ket-qua/gia-dinh.jsonl`
```json
{"id":"t39:0003","ten":"Vỏ ốp lưng điện thoại","maHienTai":"39269099",
 "chatLieuTrongMoTa":"nhựa",
 "nhanh":[
  {"chatLieu":"plastic (kể cả TPU, PC)","nhom4":"3926","canCu":[{"idCau":"bieu:3926#1","trich":"Các sản phẩm khác bằng plastic"}]},
  {"chatLieu":"cao su lưu hoá","nhom4":"4016","canCu":[{"idCau":"…","trich":"…"}]},
  {"chatLieu":"da thuộc","nhom4":"4205","canCu":[{"idCau":"…","trich":"…"}]}],
 "deXuat":"HOI_CHAT_LIEU",
 "cauHoi":"Ốp lưng bằng chất liệu gì: nhựa cứng/TPU, silicone hay da?",
 "lyDo":"…", "moHinh":"gemini-4-neon-high"}
```
- `chatLieuTrongMoTa`: chép chất liệu ghi trong `banGhiGoc.moTa` (chuỗi rỗng nếu không có).
- `nhanh`: mọi chất liệu mà hàng mang TÊN này thật sự hay được làm trên thị trường, mỗi nhánh một nhóm 4 số. Nhánh nào cũng phải có `canCu` = câu luật trong `luat/` (`idCau` đúng id trong `luat/*.jsonl`, `trich` là đoạn NGUYÊN VĂN có trong `text` của câu đó). Chú ý chú giải loại trừ (chú giải Phần XV về "bộ phận có công dụng chung", chú giải 1–2 Chương 39, 40…).
- `deXuat`:
  - `CHOT_KEM_GIA_DINH` khi trên thị trường gần như luôn chỉ một chất liệu (ví dụ lốp ô tô gần như luôn bằng cao su): ghi `giaDinh` (một câu, vd "Giả định: bằng cao su") và `maDeXuat` (thường bằng `maHienTai`, phải bắt đầu bằng `nhom4` của một nhánh).
  - `HOI_CHAT_LIEU` khi có từ 2 chất liệu phổ biến cho ra nhóm khác nhau: ghi `cauHoi` (một câu hỏi khách, liệt kê lựa chọn) và ít nhất 2 nhánh.
- `lyDo`: 1–2 câu: vì sao chất liệu này phổ biến/không, căn cứ nào. `moHinh`: đúng tên mô hình bạn đang chạy.
- Không dùng trí nhớ biểu thuế để bịa mã: mọi `nhom4` phải có câu luật trong `luat/` chứng minh.

## Cổng
Chạy `node kiem.mjs` tới khi 0 lỗi và đủ 21/21 mục. Làm theo thứ tự `muc.jsonl`, ghi dần (mỗi 10 mục chạy cổng một lần). Hết lượt thì tự tiếp. Xong ghi HẾT HÀNG CHỜ.
