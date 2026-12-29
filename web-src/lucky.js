/* ───────── Lucky braces colours (Sunday-born) ─────────
   Colours per topic: published Sunday tables for 2570 (work red, luck green, wealth black/dark grey, kindness grey/gold, avoid blue)
   plus Thairath's braces table 2569 (work +pink, love white/yellow, health green).
   Topic per month: which house the Sun crosses that month for a Leo rising chart. This pairing is our own reading, not a published table. */
const BR_HEX = { แดง: "#D93A34", ชมพู: "#F07FA8", เขียว: "#3FA34D", เทา: "#9AA3A8", เทาเข้ม: "#4B5257", ดำ: "#23272A", เหลือง: "#F2C230", ขาว: "#F4F4EF", ฟ้า: "#6DB7E8", น้ำเงิน: "#2F55A4" };
const BR_MONTH = {
  1: ["แดง", "ชมพู", "การงาน", "งานประจำเดินลื่น หัวหน้าเห็นผลงาน"],
  2: ["เทา", "เหลือง", "ความรัก", "คนรอบตัวเมตตา คุยกับคนสำคัญรู้เรื่อง"],
  3: ["เทาเข้ม", "เขียว", "การเงิน", "เงินที่ต้องจัดการร่วมกับคนอื่น หนี้ และภาษี"],
  4: ["เขียว", "ขาว", "โชคลาภ", "เดินทาง เรื่องใหม่ๆ และโอกาสที่ไม่คาดคิด"],
  5: ["แดง", "ชมพู", "การงาน", "ตำแหน่ง หน้าที่ และชื่อเสียงในงาน"],
  6: ["เขียว", "เทา", "โชคลาภ", "เพื่อนฝูงกับคนรู้จักพาเรื่องดีมาให้"],
  7: ["เขียว", "ขาว", "สุขภาพ", "พักให้พอ ชาร์จแรงก่อนเริ่มรอบใหม่"],
  8: ["ชมพู", "แดง", "บารมี", "เสน่ห์ ความมั่นใจ คนเกรงใจ"],
  9: ["ดำ", "เขียว", "การเงิน", "รายได้ เงินเก็บ ของที่อยากได้"],
  10: ["เทา", "เหลือง", "เมตตา", "เจรจา ประสานงาน ผู้ใหญ่เอ็นดู"],
  11: ["เหลือง", "เทา", "เมตตา", "เรื่องบ้าน ครอบครัว คนในบ้านเข้าใจกัน"],
  12: ["เทา", "ขาว", "ความรัก", "ความสนุก คนคุย และเสน่ห์ปลายปี"]
};
const BR_EXTRA = { "2027-01": { avoid: ["เขียว"], note: "ดวงเดือน ม.ค. 2570 ของกรุงศรีให้สีแดงเป็นสีมงคล และห้ามสีเขียว" } }; // published monthly reading
function braceTip(d) { const mk = d.slice(0, 7), m = BR_MONTH[+mk.slice(5)], x = BR_EXTRA[mk] || {}; return { mk, main: m[0], alt: m[1], topic: m[2], why: m[3], avoid: ["ฟ้า", "น้ำเงิน", ...(x.avoid || [])], note: x.note || "" }; }
const isBraces = a => /จัดฟัน|ยางฟัน/.test((a && a.title) || "");
const brDot = c => `<i class="brdot" style="background:${BR_HEX[c]}"></i>`;
/* four teeth with brackets, wearing the recommended elastics */
function bracesSVG(c1, c2) {
  const t = [[4, 27], [33, 31], [66, 31], [99, 27]];
  return `<svg class="brsvg" viewBox="0 0 130 46" aria-hidden="true"><path d="M2 21C40 25 90 25 128 21" fill="none" stroke="#8E979C" stroke-width="2.6"/>${t.map(([x, w], i) => {
    const c = BR_HEX[i % 2 ? c1 : (c2 || c1)], cx = x + w / 2;
    return `<path d="M${x + 3} 5C${x + w * .3} 1 ${x + w * .7} 1 ${x + w - 3} 5C${x + w + 1} 17 ${x + w - 1} 33 ${x + w - 5} 40C${x + w * .65} 45 ${x + w * .35} 45 ${x + 5} 40C${x + 1} 33 ${x - 1} 17 ${x + 3} 5Z" fill="#FFFEF8" stroke="#1D3B12" stroke-width="2.2"/><rect x="${cx - 7.5}" y="14.5" width="15" height="15" rx="4.5" fill="${c}" stroke="#1D3B12" stroke-width="1.8"/><rect x="${cx - 3.2}" y="18.8" width="6.4" height="6.4" rx="1.4" fill="#DDE2E4" stroke="#1D3B12" stroke-width="1.1"/>`; }).join("")}<path d="M11 22H119" stroke="#B9C0C4" stroke-width="1.8"/></svg>`;
}
const MTH = mk => new Date(+mk.slice(0, 4), +mk.slice(5) - 1, 1).toLocaleDateString("th-TH", { month: "long" });
function braceBox(d) {
  const b = braceTip(d);
  return `<div class="brbox">${bracesSVG(b.main)}<div><b>เดือน${MTH(b.mk)}ควรเปลี่ยนเป็นสี${b.main}</b><span>เสริม${b.topic}: ${b.why}</span>
    <span class="brrow">${brDot(b.alt)} สีสำรอง ${b.alt}</span><span class="brrow">${b.avoid.map(brDot).join("")} เลี่ยง ${b.avoid.join(" ")}</span></div></div>`;
}
function braceCard() { return `<div class="card" style="margin-top:12px"><div class="between"><b>สียางจัดฟันเสริมดวง</b><button class="link" data-act="braceYear" style="min-height:40px">ดูทั้งปี</button></div>${braceBox(today())}</div>`; }
function sheetBraceYear() {
  const m0 = E.monthKey(today()), rows = Array.from({ length: 13 }, (_, i) => braceTip(E.addMonths(m0, i) + "-01"));
  openSheet(`<div class="grab"></div><h3>สียางจัดฟันเสริมดวง</h3><p class="sub">สำหรับคนเกิดวันอาทิตย์ ลัคนาสิงห์ · เลี่ยงสีฟ้ากับน้ำเงินทุกเดือน</p>
    <div class="bryear">${rows.map((b, i) => `<div class="${i ? "" : "now"}"><span class="brm">${mShort(b.mk)}</span>${bracesSVG(b.main)}<span class="brt"><b>${b.main} <small>หรือ ${b.alt}</small></b><small>เสริม${b.topic} · ${b.why}</small>${b.note ? `<small class="brn">${b.note}</small>` : ""}</span></div>`).join("")}</div>
    <p class="hint" style="font-size:13px;color:var(--ink-2);margin-top:12px">สีของแต่ละด้านมาจากตารางสีมงคลปี 2570 และตารางสียางจัดฟันของไทยรัฐ ส่วนเดือนไหนเสริมด้านไหน ดูจากดาวอาทิตย์เดินผ่านเรือนในดวง เป็นความเชื่อ เลือกสีที่ชอบได้เลย</p>
    <div class="acts"><button class="btn primary" data-act="closeSheet">ปิด</button></div>`);
}
/* one-tap text for the appointment form */
const APPT_QUICK = [{ title: "เปลี่ยนเหล็กจัดฟัน", place: "Youtooth Clinic เซ็นทรัล ชลบุรี", type: "นัดหมาย" }];
const quickBtns = () => `<div class="qmsg"><small>แตะเพื่อเติมให้เลย</small>${APPT_QUICK.map((q, i) => `<button type="button" data-qmsg="${i}">${bracesSVG("เทา")}<span><b>${q.title}</b><small>${q.place}</small></span></button>`).join("")}</div>`;
function syncBraceTip() { const f = $("form[data-form=appt]"), box = $("#braceTip"); if (f && box) box.innerHTML = isBraces({ title: f.title.value }) && f.date.value ? braceBox(f.date.value) : ""; }
document.addEventListener("click", e => {
  const q = e.target.closest("[data-qmsg]"), f = q && q.closest("form");
  if (f) { const p = APPT_QUICK[+q.dataset.qmsg]; f.elements.title.value = p.title; f.elements.place.value = p.place; f.elements.type.value = p.type; syncBraceTip(); q.classList.add("on"); if (!f.elements.time.value) f.elements.time.focus(); return; }
  const a = e.target.closest("[data-act=braceYear]"); if (a) sheetBraceYear();
});
["input", "change"].forEach(t => document.addEventListener(t, e => { if (e.target.closest && e.target.closest("form[data-form=appt]")) syncBraceTip(); }));

/* ───────── swipe left on an appointment → delete ───────── */
const SWW = 92;
const swipeRow = (id, inner, cls = "") => `<div class="swipe ${cls}"><button class="swdel" data-swdel="${id}" tabindex="-1" aria-label="ลบ"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.5 11v5.5M13.5 11v5.5"/></svg>ลบ</button><div class="swc">${inner}</div></div>`;
const sw = { el: null, x: 0, y: 0, base: 0, dx: 0, on: false, moved: 0 };
const swSet = (el, x, anim) => { const c = el.querySelector(".swc"); c.style.transition = anim ? "" : "none"; c.style.transform = x ? `translateX(${x}px)` : ""; el.classList.toggle("open", x <= -SWW); el.classList.toggle("drag", x < 0); };
const swClose = except => document.querySelectorAll(".swipe.drag").forEach(el => { if (el !== except) swSet(el, 0, true); });
document.addEventListener("pointerdown", e => {
  const el = e.target.closest(".swipe"); swClose(el); sw.el = null; sw.moved = 0;
  if (!el || e.target.closest(".swdel") || e.button > 0) return;
  Object.assign(sw, { el, x: e.clientX, y: e.clientY, base: el.classList.contains("open") ? -SWW : 0, dx: 0, on: false });
});
document.addEventListener("pointermove", e => {
  if (!sw.el) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
  if (!sw.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw.el = null; return; } if (Math.abs(dx) < 8) return; sw.on = true; }
  sw.dx = Math.max(-SWW - 24, Math.min(0, sw.base + dx)); swSet(sw.el, sw.dx, false);
});
const swEnd = () => { if (!sw.el) return; const el = sw.el; sw.el = null; if (!sw.on) return; sw.moved = Date.now(); swSet(el, sw.dx < (sw.base ? -SWW * .7 : -SWW * .4) ? -SWW : 0, true); };
document.addEventListener("pointerup", swEnd); document.addEventListener("pointercancel", swEnd);
document.addEventListener("dragstart", e => { if (e.target.closest && e.target.closest(".swipe")) e.preventDefault(); });
document.addEventListener("click", e => { // runs before the app's own handlers
  const del = e.target.closest("[data-swdel]");
  if (del) { e.preventDefault(); e.stopPropagation(); return delAppt(del.dataset.swdel); }
  const el = e.target.closest(".swipe"); if (!el) return;
  if (Date.now() - sw.moved < 350) { e.preventDefault(); e.stopPropagation(); }
  else if (el.classList.contains("open")) { e.preventDefault(); e.stopPropagation(); swSet(el, 0, true); }
}, true);
let undoT;
function undoBar(msg, back) {
  let u = $("#undo"); if (!u) { u = document.createElement("div"); u.id = "undo"; u.setAttribute("role", "status"); document.body.appendChild(u); }
  u.innerHTML = `<span>${esc(msg)}</span><button>เลิกทำ</button>`; u.classList.add("show");
  clearTimeout(undoT); undoT = setTimeout(() => u.classList.remove("show"), 6000);
  u.querySelector("button").onclick = () => { u.classList.remove("show"); back(); };
}
function delAppt(id) {
  const ot = id.startsWith("ot:"), arr = ot ? S.otLog : S.planner.appts, i = arr.findIndex(x => x.id === (ot ? id.slice(3) : id)); if (i < 0) return; const [a] = arr.splice(i, 1);
  audit(ot ? "ot" : "appt", ot ? `ลบ OT ${dShort(a.date)}` : `ลบนัด ${a.title}`); commit();
  undoBar(ot ? `ลบ OT ${dShort(a.date)} แล้ว` : `ลบ "${a.title}"${a.repeat && a.repeat !== "none" ? " ทุกครั้งที่ซ้ำ" : ""}แล้ว`, () => { (ot ? S.otLog : S.planner.appts).splice(i, 0, a); commit(); });
}
/* ───────── tick an appointment that has arrived: tick → strike through → gone (undo for 6 s) ───────── */
const TICK = `<svg class="tk" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5"/><path d="M9.5 16.8 14.2 21.4 22.8 11.6"/></svg>`;
document.addEventListener("click", e => { const b = e.target.closest("[data-done]"); if (b) doneAppt(b, b.dataset.done, b.dataset.d); });
function doneAppt(btn, id, d) {
  const row = btn.closest(".swipe"), i = S.planner.appts.findIndex(x => x.id === id), a = S.planner.appts[i]; if (!a || !row || row.classList.contains("doing")) return;
  const rep = a.repeat && a.repeat !== "none", was = a.doneTo;
  if (rep) a.doneTo = d; else S.planner.appts.splice(i, 1);
  audit("appt", `ทำแล้ว: ${a.title} ${dShort(d)}`); view.justDone = Date.now(); view.catTap = 0; commit({ render: false });   // saved first; the animation only follows
  try { navigator.vibrate && navigator.vibrate([10, 40, 14]); } catch (x) {}
  row.classList.add("doing"); const h = row.offsetHeight, rm = RM();
  setTimeout(() => { row.style.height = h + "px"; void row.offsetHeight; row.classList.add("gone"); row.style.height = "0px"; }, rm ? 350 : 1000);
  setTimeout(() => { if (!document.querySelector(".sheet.show")) render(); setTimeout(() => { if (view.tab === "home" && !document.querySelector(".sheet.show,.swipe.drag,.swipe.doing")) render(); }, 6100); }, rm ? 400 : 1360);
  undoBar(rep ? `ทำ "${a.title}" รอบนี้แล้ว` : `ทำ "${a.title}" แล้ว ลบออกให้`, () => { if (rep) { if (was) a.doneTo = was; else delete a.doneTo; } else if (!S.planner.appts.includes(a)) S.planner.appts.splice(i, 0, a); view.justDone = 0; commit(); });
}
