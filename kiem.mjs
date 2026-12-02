// Cổng máy cho ket-qua/gia-dinh.jsonl (QT 2/12). Dùng: node kiem.mjs
import fs from "node:fs";
const doc = (f) => fs.readFileSync(f, "utf8").split(/\r?\n/).filter((l) => l.trim()).map((l) => JSON.parse(l));
const cau = new Map();
for (const f of ["bieu", "chuong", "phan", "nhom"]) for (const c of doc(`luat/${f}.jsonl`)) cau.set(c.id, c.text);
const muc = new Map(doc("muc.jsonl").map((m) => [m.id, m]));
const KL = new Set(["CHOT_KEM_GIA_DINH", "HOI_CHAT_LIEU"]);
const p = "ket-qua/gia-dinh.jsonl";
if (!fs.existsSync(p)) { console.log("Chưa có ket-qua/gia-dinh.jsonl"); process.exit(1); }
const loi = []; const da = new Set(); let n = 0;
for (const [i, r] of doc(p).entries()) {
  n++; const o = `dòng ${i + 1} (${r.id})`;
  if (!muc.has(r.id)) { loi.push(`${o}: id không có trong muc.jsonl`); continue; }
  if (da.has(r.id)) loi.push(`${o}: id trùng`); da.add(r.id);
  if (r.maHienTai !== muc.get(r.id).maHienTai) loi.push(`${o}: maHienTai phải chép đúng từ muc.jsonl`);
  if (typeof r.chatLieuTrongMoTa !== "string") loi.push(`${o}: thiếu chatLieuTrongMoTa (chuỗi, rỗng nếu mô tả không nói)`);
  if (!Array.isArray(r.nhanh) || r.nhanh.length < 1) loi.push(`${o}: thiếu nhanh[]`);
  for (const [j, b] of (r.nhanh || []).entries()) {
    if (!b.chatLieu || !/^\d{4}$/.test(String(b.nhom4 || ""))) loi.push(`${o} nhánh ${j + 1}: cần chatLieu và nhom4 (4 chữ số)`);
    if (!Array.isArray(b.canCu) || !b.canCu.length) loi.push(`${o} nhánh ${j + 1}: thiếu canCu`);
    for (const c of b.canCu || []) {
      const t = cau.get(c.idCau);
      if (t === undefined) loi.push(`${o} nhánh ${j + 1}: idCau "${c.idCau}" không có trong luat/`);
      else if (!c.trich || !t.includes(c.trich)) loi.push(`${o} nhánh ${j + 1}: trich không nằm nguyên văn trong câu ${c.idCau}`);
    }
  }
  if (!KL.has(r.deXuat)) loi.push(`${o}: deXuat phải là CHOT_KEM_GIA_DINH hoặc HOI_CHAT_LIEU`);
  if (r.deXuat === "CHOT_KEM_GIA_DINH" && !(r.giaDinh && (r.nhanh || []).some((b) => r.maDeXuat && String(r.maDeXuat).startsWith(String(b.nhom4))))) loi.push(`${o}: chốt kèm giả định cần giaDinh và maDeXuat thuộc một nhánh`);
  if (r.deXuat === "HOI_CHAT_LIEU" && !(r.cauHoi && (r.nhanh || []).length >= 2)) loi.push(`${o}: hỏi chất liệu cần cauHoi và ít nhất 2 nhánh`);
  if (!r.lyDo || !/^gemini-4-[a-z]+-(high|max|xhigh)/.test(String(r.moHinh || ""))) loi.push(`${o}: thiếu lyDo hoặc moHinh (vd gemini-4-neon-high)`);
  if (r.phanBien !== undefined) {
    const pb = r.phanBien || {};
    const dong = (m) => (String(m || "").match(/^gemini-4-([a-z]+)/) || [])[1];
    if (!dong(pb.nguoiPhanBien)) loi.push(`${o}: phanBien.nguoiPhanBien phải là gemini-4-<dòng>-high`);
    else if (dong(pb.nguoiPhanBien) === dong(r.moHinh)) loi.push(`${o}: người phản biện phải khác dòng mô hình người soạn (${r.moHinh})`);
    if (!["GIU", "SUA"].includes(pb.ketLuan)) loi.push(`${o}: phanBien.ketLuan phải là GIU hoặc SUA`);
    if (!pb.lyDo) loi.push(`${o}: phanBien thiếu lyDo`);
    if (pb.deXuatMoi !== undefined && !KL.has(pb.deXuatMoi)) loi.push(`${o}: phanBien.deXuatMoi sai giá trị`);
    if (pb.ketLuan === "SUA" && !((pb.nhanhThem || []).length || pb.deXuatMoi)) loi.push(`${o}: phanBien SUA phải có nhanhThem hoặc deXuatMoi`);
    for (const [j, b] of (pb.nhanhThem || []).entries()) {
      if (!b.chatLieu || !/^\d{4}$/.test(String(b.nhom4 || ""))) loi.push(`${o} nhánh thêm ${j + 1}: cần chatLieu và nhom4`);
      if (!Array.isArray(b.canCu) || !b.canCu.length) loi.push(`${o} nhánh thêm ${j + 1}: thiếu canCu`);
      for (const c of b.canCu || []) {
        const t = cau.get(c.idCau);
        if (t === undefined) loi.push(`${o} nhánh thêm ${j + 1}: idCau "${c.idCau}" không có trong luat/`);
        else if (!c.trich || !t.includes(c.trich)) loi.push(`${o} nhánh thêm ${j + 1}: trich không nằm nguyên văn trong câu ${c.idCau}`);
      }
    }
  }
}
console.log(`${n} dòng, ${da.size}/${muc.size} mục, ${loi.length} lỗi`);
for (const l of loi.slice(0, 40)) console.log("  ✗ " + l);
process.exit(loi.length || da.size < muc.size ? 1 : 0);
