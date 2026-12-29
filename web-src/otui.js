/* ───────── OT tab: quick calculator · history · summary · whole month ───────── */
const OE = E.O;
const OT_TABS = [["calc", "คำนวณ"], ["hist", "ประวัติ"], ["sum", "สรุป"], ["month", "ทั้งเดือน"]];
const MULT_COL = { 1: "#5B7FD6", 1.5: "#4C8A1E", 2: "#A66F00", 3: "#D9442F" }, multCol = m => MULT_COL[m] || "#6A4FD0";
const oc = () => { S.otCfg = Object.assign(OE.defaults(), S.otCfg || {}); S.otLog = Array.isArray(S.otLog) ? S.otLog : []; S.otMonth = S.otMonth || {}; return S.otCfg; };
const ov = { tab: "calc", mode: "h", min: 0, raw: "", mult: null, date: null, note: "", start: "", end: "", brk: 0, edit: null, more: false, hm: null, hd: null, hf: null, kind: "cycle", at: null, want: "", wantMult: null, mk: null, lock: 0 };
const EYE = on => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>${on ? "" : '<path d="M4 20 20 4"/>'}</svg>`;
const omoney = (n, d = 2) => oc().hide ? "฿••••" : baht(n, d);
const hmTxt = m => { const h = Math.floor(m / 60), r = m % 60; return h ? `${fmt(h)} ชม.${r ? ` ${r} นาที` : ""}` : `${r} นาที`; };
const buzz = n => { try { oc().haptic && navigator.vibrate && navigator.vibrate(n); } catch (e) {} };
const oWage = () => ov.edit ? ov.edit.w : OE.wageOf(S.pay, oc());
const oMult = () => ov.mult ?? oc().mult;
const oDate = () => ov.date || today();
const oMin = () => { const c = oc(); return ov.edit && !ov.touched ? ov.min : OE.roundMin(ov.min, c.round); };

function pOT() {
  const c = oc(), ready = OE.wageOf(S.pay, c).b > 0;
  const body = !ready ? otSetup() : { calc: otCalcView, hist: otHist, sum: otSum, month: otMonthView }[ov.tab]();
  return `${sampleBanner()}<div class="top ot-top"><div class="who"><div class="sub">${dLong(today())}</div><h1 class="hi">คิด OT</h1></div>
    ${ready ? `<button class="b3 sq" data-o="eye" aria-label="${c.hide ? "แสดง" : "ซ่อน"}จำนวนเงิน" aria-pressed="${!!c.hide}">${EYE(!c.hide)}</button><button class="b3 sq" data-o="set" aria-label="ตั้งค่าค่าจ้างและ OT">${art("gear", 30, "flat")}</button>` : ""}</div>
    ${ready ? `<div class="oseg" role="group" aria-label="หน้า OT">${OT_TABS.map(([k, l]) => `<button data-o="tab" data-k="${k}" aria-pressed="${ov.tab === k}">${l}</button>`).join("")}</div>` : ""}${body}`;
}

/* ── 1. calculator ── */
function otHero() {
  const w = oWage(), m = oMult(), min = oMin(), a = OE.amount(w, m, min);
  return { amt: omoney(a), line: min ? `${hmTxt(min)} × ${m} เท่า` : "ใส่ชั่วโมงแล้วเห็นเงินทันที", rate: `ชั่วโมงละ ${omoney(OE.hourly(w, m))}`, a, min };
}
function otCalcView() {
  const c = oc(), h = otHero(), mults = [...OE.MULTS, ...c.custom], w = oWage(), sp = OE.span(ov.start, ov.end, ov.brk), sh = shiftOf(oDate());
  return `<div class="ocalc">
  ${ov.edit ? `<div class="warnbox oedit"><span>กำลังแก้รายการวันที่ ${dShort(ov.edit.date)} ใช้ค่าแรงเดิมตอนที่จด</span><button class="link" data-o="editOff">ยกเลิก</button></div>` : ""}
  <section class="ohero" aria-live="polite"><span>เงินโอทีที่ได้รับ</span><b id="oAmt">${h.amt}</b><p><span id="oLine">${h.line}</span><span id="oRate">${h.rate}</span></p></section>
  <div class="oseg sm" role="group" aria-label="วิธีกรอกเวลา"><button data-o="mode" data-k="h" aria-pressed="${ov.mode === "h"}">กรอกชั่วโมง</button><button data-o="mode" data-k="t" aria-pressed="${ov.mode === "t"}">เวลาเริ่ม–เลิก</button></div>
  ${ov.mode === "h" ? `<div class="ohrs"><button class="b3" data-o="add" data-n="-30" aria-label="ลด 30 นาที">−</button>
      <label><input id="oHrs" data-oi="hrs" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(ov.raw)}" aria-label="จำนวนชั่วโมง OT" aria-describedby="oRead"><small id="oRead">${otRead()}</small></label>
      <button class="b3" data-o="add" data-n="30" aria-label="เพิ่ม 30 นาที">+</button></div>
    <div class="oquick">${[[15, "+15 นาที"], [30, "+30 นาที"], [60, "+1 ชม."], [120, "+2 ชม."]].map(([n, l]) => `<button data-o="add" data-n="${n}">${l}</button>`).join("")}<button data-o="zero">ล้าง</button></div>`
  : `<div class="otime"><label>เริ่ม<input type="time" data-oi="start" value="${ov.start}"></label><label>เลิก<input type="time" data-oi="end" value="${ov.end}"></label><label>พัก (นาที)<input inputmode="numeric" data-oi="brk" value="${ov.brk || ""}" placeholder="0"></label></div><p class="onote" id="oSpan">${otSpanTxt(sp)}</p>`}
  <div class="omult" role="group" aria-label="เรต OT">${mults.map(m => `<button data-o="mult" data-m="${m}" aria-pressed="${m === oMult()}">×${m}</button>`).join("")}${mults.includes(oMult()) ? "" : `<button data-o="mult" data-m="${oMult()}" aria-pressed="true">×${oMult()}</button>`}<button data-o="multNew" aria-label="กำหนดเรตเอง">กำหนดเอง</button></div>
  <div class="osave"><label class="odate"><small>${oDate() === today() ? "วันนี้" : "วันที่"} · ${SHN[sh.c]}</small><b>${dShort(oDate())}</b><input type="date" data-oi="date" value="${oDate()}" aria-label="วันที่ทำ OT"></label>
    <button class="btn primary" data-o="save" id="oSave" ${h.min ? "" : "disabled"}>${ov.edit ? "บันทึกที่แก้" : "บันทึกโอที"}</button></div>
  <details class="card omore" ${ov.more ? "open" : ""} data-o-more><summary>หมายเหตุและวิธีคิด</summary>
    <div class="f"><label for="oNote">หมายเหตุ</label><input type="text" id="oNote" data-oi="note" maxlength="80" value="${esc(ov.note)}" placeholder="เช่น แทนกะ B"></div>
    <div id="oSteps">${otSteps(w)}</div></details>
  <p class="onote">เป็นยอดประมาณจากค่าที่ตั้งไว้ เงินจริงขึ้นอยู่กับสิทธิและเงื่อนไขของบริษัท</p></div>`;
}
const otRead = () => ov.bad ? `<span class="obad">ใส่เป็น 1.5 หรือ 1:30</span>` : oMin() !== ov.min ? `${hmTxt(ov.min)} ปัดเป็น ${hmTxt(oMin())}` : ov.min ? hmTxt(ov.min) : "ชั่วโมง เช่น 1.5 หรือ 1:30";
const otSpanTxt = sp => sp.err ? `<span class="obad">${sp.err}</span>` : ov.start && ov.end ? `รวม ${hmTxt(sp.min)}${sp.over ? " ข้ามเที่ยงคืนไปเลิกวันถัดไป" : ""}` : "เลิกหลังเที่ยงคืนก็ใส่ได้เลย แอปคิดข้ามวันให้";
function otSteps(w) {
  const c = oc(), m = oMult(), min = oMin(), e = ov.edit, b = w.b / 100;
  const how = w.d === 60 ? "ค่าแรงต่อชั่วโมง" : w.d <= 1440 ? `${fmt(b, 2)} ÷ ${fmt(w.d / 60, w.d % 60 ? 2 : 0)} ชม.` : `${fmt(b, 2)} ÷ 30 วัน ÷ ${fmt(w.d / 1800, w.d % 1800 ? 2 : 0)} ชม.`;
  const L = (l, r, k = "") => `<div class="ostep ${k}"><span>${l}</span><b>${r}</b></div>`;
  return c.hide ? `<p class="onote">ซ่อนจำนวนเงินอยู่ แตะรูปดวงตาด้านบนเพื่อดู</p>` : L(how, fmt(OE.hourly(w), 4)) + L(`${fmt(OE.hourly(w), 4)} × ${m} เท่า`, fmt(OE.hourly(w, m), 4)) + L(`× ${min} นาที ÷ 60`, baht(OE.amount(w, m, min), 2), "tot");
}
/* light refresh while typing: keeps focus and the keyboard open */
let oAnim = 0, oShown = 0;
function otLive() {
  const h = otHero(), el = $("#oAmt"); if (!el) return;
  $("#oLine").textContent = h.line; $("#oRate").textContent = h.rate; $("#oSteps").innerHTML = otSteps(oWage());
  const sv = $("#oSave"); sv.disabled = !h.min || !!ov.bad; const rd = $("#oRead"); if (rd) rd.innerHTML = otRead(); const sp = $("#oSpan"); if (sp) sp.innerHTML = otSpanTxt(OE.span(ov.start, ov.end, ov.brk));
  const id = ++oAnim, from = oShown, t0 = performance.now(); oShown = h.a;
  if (oc().hide || RM() || from === h.a) { el.textContent = h.amt; return; }
  const step = t => { if (id !== oAnim || !el.isConnected) return; const k = Math.min(1, (t - t0) / 260); el.textContent = k < 1 ? baht(from + (h.a - from) * (1 - Math.pow(1 - k, 3)), 2) : h.amt; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function oSetMin(m) { ov.min = Math.max(0, Math.min(1440, m)); ov.raw = ov.min ? (ov.min % 60 === 0 || ov.min % 60 === 30 ? String(ov.min / 60) : `${Math.floor(ov.min / 60)}:${E.pad(ov.min % 60)}`) : ""; ov.bad = false; ov.touched = true; }
function oReset() { Object.assign(ov, { min: 0, raw: "", bad: false, start: "", end: "", brk: 0, note: "", date: null, mult: null, edit: null, touched: false }); oShown = 0; }
function otSave() {
  if (Date.now() < ov.lock) return; const w = oWage(), min = oMin(), mult = oMult(); if (!min || ov.bad) return;
  ov.lock = Date.now() + 1200;
  const rec = { date: oDate(), min, mult, w, amt: OE.amount(w, mult, min), note: ov.note.trim(), at: Date.now() };
  if (ov.mode === "t" && ov.start) Object.assign(rec, { start: ov.start, end: ov.end, brk: +ov.brk || 0 });
  const goal = oc().goal, r = OE.range("cycle", rec.date, oc().cut), before = OE.summary(OE.inRange(S.otLog, r)).amt;
  if (ov.edit) { const i = S.otLog.findIndex(x => x.id === ov.edit.id); if (i >= 0) S.otLog[i] = Object.assign({ id: ov.edit.id }, rec); } else S.otLog.push(Object.assign({ id: E.uid() }, rec));
  const after = OE.summary(OE.inRange(S.otLog, r)).amt, was = !!ov.edit; oReset(); if (was) ov.tab = "hist";
  buzz([12, 40, 18]); commit(); toast(`บันทึกแล้ว ${omoney(rec.amt)} · ${hmTxt(rec.min)}`); if (goal && before < goal && after >= goal) { confetti(); toast("ถึงเป้า OT รอบนี้แล้ว!"); }
}

/* ── 2. history ── */
const otRow = x => swipeRow("ot:" + x.id, `<button class="li" data-o="edit" data-id="${x.id}"><span class="omx" style="--c:${multCol(x.mult)}">×${x.mult}</span><div class="t"><b>${hmTxt(x.min)}</b><small>${[x.start ? `${x.start}–${x.end}${x.brk ? ` พัก ${x.brk} นาที` : ""}` : "", esc(x.note || "")].filter(Boolean).join(" · ") || `ชั่วโมงละ ${omoney(OE.hourly(x.w, x.mult))}`}</small></div><span class="v">${omoney(x.amt)}</span></button>`);
function otHist() {
  const td = today(), mk = ov.hm || E.monthKey(td), all = OE.inRange(S.otLog, OE.range("month", mk + "-01")), s = OE.summary(all), mults = Object.keys(s.mult).map(Number).sort((a, b) => a - b);
  if (ov.hf && !mults.includes(ov.hf)) ov.hf = null; if (ov.hd && ov.hd.slice(0, 7) !== mk) ov.hd = null;
  const list = all.filter(x => (!ov.hd || x.date === ov.hd) && (!ov.hf || x.mult === ov.hf)), by = {}; list.forEach(x => (by[x.date] = by[x.date] || []).push(x));
  const lead = E.parse(mk + "-01").getDay(), n = E.daysInMonth(mk);
  return `<div class="card ocal"><div class="between"><button class="icon-btn" data-o="hm" data-n="-1" aria-label="เดือนก่อน">${I.l}</button><b>${mLabel(mk)}</b><button class="icon-btn" data-o="hm" data-n="1" aria-label="เดือนถัดไป">${I.r}</button></div>
    <div class="ogrid" aria-hidden="true">${["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map(x => `<small>${x}</small>`).join("")}</div>
    <div class="ogrid">${"<i></i>".repeat(lead)}${Array.from({ length: n }, (_, i) => { const d = `${mk}-${E.pad(i + 1)}`, a = s.days[d]; return `<button data-o="hd" data-d="${d}" aria-pressed="${ov.hd === d}" class="${a ? "has" : ""} ${d === td ? "td" : ""}" aria-label="${dShort(d)}${a ? ` มี OT ${omoney(a)}` : ""}">${i + 1}</button>`; }).join("")}</div>
    <div class="ototal"><div><small>เงิน OT เดือนนี้</small><b class="money">${omoney(s.amt)}</b></div><div><small>รวมเวลา</small><b>${hmTxt(s.min)}</b></div></div></div>
  ${mults.length > 1 ? `<div class="chips ochips"><button class="chip" data-o="hf" data-m="" aria-pressed="${!ov.hf}">ทุกเรต</button>${mults.map(m => `<button class="chip" data-o="hf" data-m="${m}" aria-pressed="${ov.hf === m}">×${m}</button>`).join("")}</div>` : ""}
  ${list.length ? Object.keys(by).sort().reverse().map(d => `<div class="oday"><span>${dLong(d).replace(/ \d{4}$/, "")}</span><span>${omoney(OE.summary(by[d]).amt)}</span></div><div class="card olist"><div class="list">${by[d].sort((a, b) => b.at - a.at).map(otRow).join("")}</div></div>`).join("") + `<p class="onote">แตะเพื่อแก้ ปัดซ้ายเพื่อลบ</p>`
  : `<div class="card empty">${miloSVG("idle", { cls: "mini" })}<b>${ov.hd ? `${dShort(ov.hd)} ไม่ได้ทำ OT` : "เดือนนี้ยังไม่ได้จด OT"}</b><button class="btn primary sm" style="margin-top:12px" data-o="addOn" data-d="${ov.hd || ""}">จด OT${ov.hd ? ` วันที่ ${dShort(ov.hd)}` : ""}</button></div>`}`;
}

/* ── 3. summary ── */
const KINDS = [["cycle", "รอบจ่าย"], ["month", "เดือน"], ["week", "สัปดาห์"], ["year", "ปี"]];
function otBars(s, r, kind) {
  let it; if (kind === "year") it = Array.from({ length: 12 }, (_, i) => { const mk = `${r.from.slice(0, 4)}-${E.pad(i + 1)}`; return { l: MONS[i].replace(/\./g, ""), n: mLabel(mk), v: E.sum(Object.entries(s.days).filter(([d]) => d.startsWith(mk)).map(x => x[1])) }; });
  else { it = []; for (let d = r.from; d <= r.to; d = E.addDays(d, 1)) { const D = E.parse(d); it.push({ l: kind === "week" ? DOWL[D.getDay()].replace("วัน", "").slice(0, 2) : it.length % 5 === 0 ? D.getDate() : "", n: dShort(d), v: s.days[d] || 0 }); } }
  const mx = Math.max(...it.map(x => x.v)); if (!mx) return "";
  const top = it.find(x => x.v === mx);
  return `<div class="card"><b>รายได้ OT แต่ละ${kind === "year" ? "เดือน" : "วัน"}</b><p class="sub">สูงสุด ${top.n} ได้ ${omoney(mx)}</p><div class="obars" role="img" aria-label="กราฟรายได้ OT สูงสุด ${top.n}">${it.map(x => `<div title="${x.n} ${omoney(x.v)}"><i style="height:${x.v ? Math.max(4, x.v / mx * 100) : 0}%" class="${x.v === mx ? "mx" : ""}"></i><small>${x.l}</small></div>`).join("")}</div></div>`;
}
function otSum() {
  const c = oc(), at = ov.at || today(), k = ov.kind, r = OE.range(k, at, c.cut), s = OE.summary(OE.inRange(S.otLog, r)), pr = OE.range(k, OE.shiftRange(k, at, -1, c.cut), c.cut), p = OE.summary(OE.inRange(S.otLog, pr));
  const kn = { cycle: "รอบก่อน", month: "เดือนก่อน", week: "สัปดาห์ก่อน", year: "ปีก่อน" }[k], live = r.from <= today() && today() <= r.to, dif = p.amt ? Math.round((s.amt - p.amt) / p.amt * 100) : null;
  const title = k === "year" ? `ปี ${+r.from.slice(0, 4) + 543}` : k === "month" ? mLabel(r.from.slice(0, 7)) : `${dShort(r.from)} – ${dShort(r.to)}`;
  const w = OE.wageOf(S.pay, c), mult = ov.wantMult ?? c.mult, left = Math.max(0, E.r2(c.goal - s.amt)), pct = c.goal ? Math.min(100, s.amt / c.goal * 100) : 0;
  let work = 0; for (let d = r.from; d <= r.to; d = E.addDays(d, 1)) if (isWork(shiftOf(d).c)) work++;
  const base = c.type === "month" ? w.b / 100 : E.r2(c.wage * work * (c.type === "hour" ? OE.pos(c.hpd) || 8 : 1)), pay2 = k === "cycle" || k === "month";
  const parts = Object.entries(s.mult).map(([m, x]) => ({ m: +m, v: x.amt, min: x.min, c: multCol(+m) })).sort((a, b) => b.v - a.v);
  return `<div class="oseg sm" role="group" aria-label="ช่วงเวลา">${KINDS.map(([x, l]) => `<button data-o="kind" data-k="${x}" aria-pressed="${k === x}">${l}</button>`).join("")}</div>
  <section class="ohero sum"><div class="between"><button class="oar" data-o="at" data-n="-1" aria-label="ก่อนหน้า">${I.l}</button><span>${title}</span><button class="oar" data-o="at" data-n="1" aria-label="ถัดไป">${I.r}</button></div><b class="money">${omoney(s.amt)}</b>
    <p><span>${dif === null ? `${kn}ยังไม่มีข้อมูล` : `${dif >= 0 ? "มากกว่า" : "น้อยกว่า"}${kn} ${Math.abs(dif)}%`}${live && dif !== null ? " (ช่วงนี้ยังไม่จบ)" : ""}</span></p></section>
  <div class="ototal three card"><div><small>เวลารวม</small><b>${hmTxt(s.min)}</b></div><div><small>ทำ OT</small><b>${s.n} วัน</b></div><div><small>เฉลี่ยต่อวัน</small><b>${omoney(s.avg, 0)}</b></div></div>
  ${s.amt ? "" : `<div class="card empty">${miloSVG("think", { cls: "mini" })}<b>ช่วงนี้ยังไม่มี OT ที่จดไว้</b><button class="btn primary sm" style="margin-top:12px" data-o="tab" data-k="calc">ไปจด OT</button></div>`}
  <div class="mgrid"><div class="stack">${pay2 ? `<div class="card"><b>รายได้รวมโดยประมาณ</b>${c.type !== "month" && !work ? `<p class="sub">ยังไม่มีข้อมูลวันทำงานช่วงนี้</p>` : `<div class="ostep"><span>${c.type === "month" ? "เงินเดือนและค่าจ้างประจำ" : `ค่าแรง ${work} วันตามตารางกะ`}</span><b>${omoney(base)}</b></div><div class="ostep"><span>เงิน OT</span><b>${omoney(s.amt)}</b></div><div class="ostep tot"><span>รวมก่อนหัก</span><b>${omoney(base + s.amt)}</b></div>`}</div>` : ""}
    ${pay2 ? `<div class="card"><div class="between"><b>เป้า OT ต่อเดือน</b><span class="ogoal">฿<input inputmode="numeric" data-oi="goal" value="${c.goal || ""}" placeholder="5000" aria-label="เป้าเงิน OT ต่อเดือน"></span></div>
      ${c.goal ? `<div class="bar" style="margin-top:12px" role="progressbar" aria-valuenow="${Math.floor(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><p class="sub" style="margin-top:8px">${left ? `ได้ ${Math.floor(pct)}% ขาดอีก ${omoney(left)} ต้องทำ ×${c.mult} อีก <b>${hmTxt(OE.minutesFor(w, c.mult, left))}</b>` : "<b>ถึงเป้าแล้ว!</b>"}</p>` : `<p class="sub">ใส่เป้าแล้วแอปจะบอกว่าต้องทำอีกกี่ชั่วโมง</p>`}</div>` : ""}
    <div class="card"><b>อยากได้เงินเท่านี้ ต้องทำกี่ชั่วโมง</b><div class="between" style="margin-top:10px"><span class="ogoal big2">฿<input inputmode="decimal" data-oi="want" value="${esc(ov.want)}" placeholder="1000" aria-label="จำนวนเงินที่อยากได้"></span><b id="oWant" class="owant">${otWant()}</b></div>
      <div class="omult" style="margin-top:10px">${[...OE.MULTS, ...c.custom].map(m => `<button data-o="wm" data-m="${m}" aria-pressed="${m === mult}">×${m}</button>`).join("")}</div></div></div>
  <div class="stack">${otBars(s, r, k)}${parts.length ? `<div class="card"><b>แยกตามเรต</b><div class="odonut">${c.hide ? "" : donut(parts, 132)}<div>${parts.map(x => `<div class="ostep"><span><i style="background:${x.c}"></i>×${x.m} · ${hmTxt(x.min)}</span><b>${omoney(x.v)}</b></div>`).join("")}</div></div></div>` : ""}</div></div>`;
}
const otWant = () => { const n = num(ov.want); return n > 0 ? hmTxt(OE.minutesFor(OE.wageOf(S.pay, oc()), ov.wantMult ?? oc().mult, n)) : "—"; };

/* ── 4. whole month (payslip steps) ── */
const omk = () => ov.mk || OE.cycleKey(today(), oc().cut);
function omData(mk) {
  if (S.otMonth[mk]) return S.otMonth[mk];
  const c = oc(), log = OE.inRange(S.otLog, OE.cycle(mk, c.cut)), prev = S.otMonth[Object.keys(S.otMonth).filter(k => k < mk).sort().pop()] || {}, old = (S.ot[mk] || {}).values, m = {};
  for (const k of ["env", "diligence", "sso", "pvd", "loan", "tax"]) m[k] = prev[k] ?? ({ env: S.pay.env, diligence: S.pay.diligence, loan: S.pay.loanDeduct, pvd: E.r2(S.pay.salary * (S.pay.pvdRate || 0)) }[k] || "");
  if (log.length) Object.assign(m, OE.monthFromLog(log));
  else if (old) { for (const [k] of OE.M_OT) m[k] = old[k] || null; for (const [k, , , rk] of OE.M_DAY) m[k] = old[k] && S.pay[rk] ? E.r2(old[k].v / S.pay[rk]) : ""; }
  if (c.type !== "month") { let n = 0; const r = OE.cycle(mk, c.cut); for (let d = r.from; d <= r.to; d = E.addDays(d, 1)) if (isWork(shiftOf(d).c)) n++; m.work = c.type === "hour" ? n * (OE.pos(c.hpd) || 8) : n; }
  return m;                         // stored only once the user edits something
}
function otMonthView() {
  const c = oc(), mk = omk(), m = omData(mk), r = OE.cycle(mk, c.cut), x = OE.monthCalc(m, S.pay, c);
  const inp = (p, v, l, u = "") => `<span class="omi ${u ? "u" : ""}"><input data-om="${p}" inputmode="decimal" placeholder="0" value="${v || v === 0 && 0 ? esc(String(v)) : ""}" aria-label="${l}">${u ? `<i>${u}</i>` : ""}</span>`;
  const mon = (p, l, v) => `<div class="omr mon"><span>${l}</span>${inp(p, v, l)}</div>`;
  return `<div class="omwrap"><section class="ohero net"><div class="between"><button class="oar" data-o="mk" data-n="-1" aria-label="รอบก่อน">${I.l}</button><span>รับสุทธิ ${mLabel(mk)}</span><button class="oar" data-o="mk" data-n="1" aria-label="รอบถัดไป">${I.r}</button></div><b id="omNet">${omoney(x.net)}</b><p><span>รอบ ${dShort(r.from)} – ${dShort(r.to)}</span><span id="omOt">OT ${omoney(x.sum.ot)}</span></p></section>
  <div class="mgrid"><div class="stack">
  <details class="card omsec" ${c.hide || x.base ? "" : "open"}><summary>รายได้ที่ใช้คิดเรต OT <b id="omBase">${omoney(x.base)}</b></summary>${c.type === "month" ? [["salary", "ฐานเงินเดือน"], ["living", "ค่าครองชีพ"], ["position", "ค่าตำแหน่ง"], ["rent", "ค่าเช่าบ้าน"]].map(([k, l]) => mon("pay." + k, l, c.hide ? "" : S.pay[k])).join("") + (c.hide ? `<p class="onote">ซ่อนจำนวนเงินอยู่ แตะรูปดวงตาเพื่อดูและแก้</p>` : "") : mon("work", c.type === "day" ? `วันทำงานปกติ × ${omoney(c.wage)}` : `ชั่วโมงทำงานปกติ × ${omoney(c.wage)}`, m.work)}</details>
  <section class="card omsec"><h2>ชั่วโมง OT</h2><div id="omPull"></div>
    ${OE.M_OT.map(([k, l]) => `<div class="omr ot"><span>${l}</span>${inp(k + ".h", (m[k] || {}).h, l + " ชั่วโมง", "ชม.")}${inp(k + ".m", (m[k] || {}).m, l + " นาที", "น.")}<b data-oa="${k}"></b></div>`).join("")}${m.oth && m.oth.min ? `<div class="omr mon"><span>OT เรตอื่น ${hmTxt(m.oth.min)}</span><b>${omoney(m.oth.amt)}</b></div>` : ""}</section>
  <section class="card omsec"><h2>ค่าข้าวและค่ากะ</h2>${OE.M_DAY.map(([k, l, u, rk]) => `<div class="omr ot"><span>${l}</span>${inp(k, m[k], `${l} จำนวน${u}`, u)}${inp("pay." + rk, S.pay[rk], `${l} บาทต่อ${u}`, "฿")}<b data-oa="${k}"></b></div>`).join("")}</section>
  <section class="card omsec"><h2>รายได้อื่น</h2><p class="sub">ไม่เอาไปคิดเรต OT</p>${OE.M_INC.map(([k, l]) => mon(k, l, m[k])).join("")}</section>
  <section class="card omsec"><h2>รายการหัก</h2>${OE.M_DED.map(([k, l]) => mon(k, l, m[k])).join("")}</section>
  <button class="btn ghost sm" data-o="mclear">ล้างค่ารอบนี้</button></div>
  <div class="card omsteps"><h2>วิธีคิด</h2><div id="omSteps"></div></div></div></div>`;
}
function omLive() {
  if (!$("#omSteps")) return; const c = oc(), m = omData(omk()), x = OE.monthCalc(m, S.pay, c), L = (l, r, k = "") => `<div class="ostep ${k}"><span>${l}</span><b>${c.hide ? "••••" : r}</b></div>`, f2 = n => fmt(n, 2), hm = t => `${Math.floor(t / 60)}:${E.pad(t % 60)}`;
  const log = OE.inRange(S.otLog, OE.cycle(omk(), c.cut)), lx = OE.monthCalc(OE.monthFromLog(log), S.pay, c);   // logged entries vs what is typed here
  $("#omPull").innerHTML = log.length ? `<div class="opull"><span>จดไว้ในรอบนี้ ${hmTxt(lx.min)}</span>${lx.min === x.min && lx.sum.ot === x.sum.ot ? `<span class="tag g">ตรงกันแล้ว</span>` : `<button class="btn sm primary" data-o="pull">ดึงมาใส่</button>`}</div>` : "";
  $("#omNet").textContent = omoney(x.net); $("#omOt").textContent = `OT ${omoney(x.sum.ot)}`; $("#omBase").textContent = omoney(x.base);
  [...x.ot, ...x.day].forEach(i => { const e = document.querySelector(`[data-oa="${i.k}"]`); if (e) { e.textContent = c.hide ? "••" : f2(i.amt); e.classList.toggle("z", !i.amt); } });
  const w = x.w, P = S.pay, H = t => `<h3>${t}</h3>`;
  $("#omSteps").innerHTML = H("1. หาเรตต่อชั่วโมง") + (c.type === "month" ? L(c.hide ? "รวมฐาน" : [P.salary, P.living, P.position, P.rent].map(Number).filter(Boolean).map(n => fmt(n)).join(" + ") || "ยังไม่ได้ใส่เงินเดือน", f2(x.base)) + L(`÷ 30 วัน ÷ ${fmt(w.d / 1800, w.d % 1800 ? 2 : 0)} ชม.`, fmt(x.rate, 4), "tot") : L("เรตต่อชั่วโมง", fmt(x.rate, 4), "tot"))
    + H("2. คิดเงิน OT") + (x.ot.filter(i => i.min).map(i => L(i.mult ? `${c.hide ? "เรต" : fmt(x.rate, 4)} × ${i.mult} × ${hm(i.min)} ชม.` : `${i.name} ${hm(i.min)} ชม.`, f2(i.amt))).join("") || L("ยังไม่ได้ใส่ชั่วโมง OT", "0.00")) + L("รวม OT", f2(x.sum.ot), "tot")
    + H("3. รวมรายได้") + L("ค่าจ้างประจำ", f2(x.base)) + L("เงิน OT", f2(x.sum.ot)) + x.day.filter(i => i.n).map(i => L(`${i.name} ${fmt(i.n, i.n % 1 ? 2 : 0)} ${i.unit} × ${fmt(i.per)}`, f2(i.amt))).join("") + x.inc.filter(i => i.amt).map(i => L(i.name, f2(i.amt))).join("") + L("รวมรายได้", f2(x.gross), "tot")
    + H("4. หักออก") + (x.ded.filter(i => i.amt).map(i => L(i.name, "−" + f2(i.amt))).join("") || L("ยังไม่ได้ใส่รายการหัก", "0.00")) + L("รับสุทธิ", f2(x.net), "tot");
}

/* ── wage + OT settings (first run shows the same fields inline) ── */
function otFields(first) {
  const c = oc(), p = S.pay, F = (n, l, v, a = "") => `<div class="f" ${a}><label>${l}</label><input type="text" name="${n}" inputmode="decimal" autocomplete="off" value="${v || ""}" placeholder="0"></div>`;
  return `<div class="oseg sm otype" role="radiogroup" aria-label="ประเภทค่าจ้าง">${Object.entries(OE.TYPES).map(([k, l]) => `<label><input type="radio" name="type" value="${k}" ${c.type === k ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>
  <div class="fgrid" style="margin-top:14px">${F("salary", "ฐานเงินเดือน (บาท)", p.salary, 'data-w="month"')}${F("living", "ค่าครองชีพ", p.living, 'data-w="month"')}${F("position", "ค่าตำแหน่ง", p.position, 'data-w="month"')}${F("rent", "ค่าเช่าบ้าน", p.rent, 'data-w="month"')}${F("wage", "ค่าแรง (บาท)", c.wage, 'data-w="other"')}
    ${F("hpd", "ชั่วโมงทำงานปกติต่อวัน", c.hpd)}<div class="f"><label>เรตที่ใช้บ่อย</label><select name="mult">${[...new Set([...OE.MULTS, ...c.custom, c.mult])].map(m => `<option value="${m}" ${m === c.mult ? "selected" : ""}>×${m}</option>`).join("")}</select></div>
    <div class="f"><label>วันตัดรอบเงินเดือน</label><select name="cut">${Array.from({ length: 31 }, (_, i) => i + 1).map(d => `<option value="${d}" ${d === c.cut ? "selected" : ""}>${d === 31 ? "สิ้นเดือน" : `วันที่ ${d}`}</option>`).join("")}</select></div></div>
  <div class="orate"><span>ค่าแรงต่อชั่วโมง</span><b data-orate></b></div><p class="obad" data-oerr role="alert"></p>`;
}
const otSetup = () => `<form class="card osetup" data-form="otset" data-t="${oc().type}" novalidate><div class="osh">${miloSVG("coin", { cls: "mini" })}<div><h2>ใส่ค่าจ้างครั้งเดียว</h2><p class="sub">ต่อไปแค่กรอกชั่วโมง ก็รู้เงิน OT ทันที</p></div></div>${otFields(true)}<button class="btn primary wide" type="submit">เริ่มใช้งาน</button><p class="onote">เก็บไว้ในข้อมูลแอปของคุณคนเดียว</p></form>`;
function sheetOtSet() {
  const c = oc();
  openSheet(`<div class="grab"></div><h3>ตั้งค่าค่าจ้างและ OT</h3><form data-form="otset" data-t="${c.type}" novalidate style="margin-top:14px">${otFields()}
    <div class="fgrid"><div class="f"><label>ปัดเศษเวลา</label><select name="round">${opt(OE.ROUND, c.round)}</select></div><div class="f"><label>เรตที่กำหนดเอง</label><input type="text" name="custom" inputmode="decimal" value="${c.custom.join(", ")}" placeholder="เช่น 1.25, 2.5"></div>
      ${NATIVE ? `<div class="f full"><label>เตือนให้จด OT ทุกวันทำงาน</label><input type="time" name="remind" value="${c.remind}"></div>` : ""}</div>
    <label class="row ochk"><input type="checkbox" name="haptic" ${c.haptic ? "checked" : ""}> สั่นเบาๆ ตอนกด</label>
    <p class="onote">แก้ค่าจ้างแล้วรายการที่จดไว้ก่อนหน้าไม่เปลี่ยน เพราะเก็บค่าแรง ณ วันที่จดไว้ด้วย</p>
    <div class="acts"><button type="button" class="btn ghost" data-act="closeSheet">ยกเลิก</button><button class="btn primary" type="submit">บันทึก</button></div></form>
    <div class="oexp"><b>ข้อมูล OT</b><div class="row"><button class="btn ghost sm" data-o="xlsx">Excel</button><button class="btn ghost sm" data-o="pdf">PDF</button><button class="btn danger sm" data-o="wipe">ล้างข้อมูล OT</button></div><p class="onote">สำรองและกู้คืนทั้งแอปอยู่ในหน้าโปรไฟล์</p></div>`);
  otRateLive($("#sheetBody form"));
}
const otRead2 = f => { const v = formData(f); return { v, cfg: { type: v.type, wage: num(v.wage), hpd: num(v.hpd) }, pay: { salary: num(v.salary), living: num(v.living), position: num(v.position), rent: num(v.rent) } }; };
function otRateLive(f) { if (!f) return; f.dataset.t = f.type.value; const { cfg, pay } = otRead2(f); f.querySelector("[data-orate]").textContent = baht(OE.hourly(OE.wageOf(pay, cfg)), 2); }
function otSetSave(f) {
  const { v, cfg, pay } = otRead2(f), er = m => { f.querySelector("[data-oerr]").textContent = m; };
  if (["salary", "living", "position", "rent", "wage", "hpd"].some(k => /-/.test(v[k] || "") || (v[k] && !/^[\d,.\s]+$/.test(v[k])))) return er("ใส่ได้เฉพาะตัวเลขที่ไม่ติดลบ");
  if (!(cfg.hpd > 0 && cfg.hpd <= 24)) return er("ชั่วโมงทำงานต่อวันต้องอยู่ระหว่าง 1 ถึง 24"); if (!OE.wageOf(pay, cfg).b) return er(cfg.type === "month" ? "ใส่ฐานเงินเดือนก่อน" : "ใส่ค่าแรงก่อน");
  const c = oc(); Object.assign(c, cfg, { mult: +v.mult, cut: +v.cut }); if (cfg.type === "month") Object.assign(S.pay, pay);
  if ("round" in v) { c.round = v.round; c.haptic = !!v.haptic; c.custom = [...new Set(v.custom.split(/[,\s]+/).map(Number).filter(n => n > 0 && n <= 10 && !OE.MULTS.includes(n)))].slice(0, 5); if ("remind" in v) c.remind = v.remind; }
  ov.mult = null; closeSheet(); commit(); if (typeof scheduleNotifications === "function") scheduleNotifications(); toast("บันทึกค่าจ้างแล้ว");
}
async function otExport(k) {
  const L = S.otLog.slice().sort((a, b) => a.date.localeCompare(b.date)); if (!L.length) return toast("ยังไม่มี OT ที่จดไว้"); const s = OE.summary(L), stamp = today();
  try {
    toast("กำลังเตรียมไฟล์…"); const cdn = "https://cdnjs.cloudflare.com/ajax/libs/";
    if (k === "xlsx") { await loadScript(cdn + "xlsx/0.18.5/xlsx.full.min.js");
      const wb = XLSX.utils.book_new(), ws = XLSX.utils.aoa_to_sheet([["วันที่", "ชั่วโมง", "นาทีรวม", "เรต", "ค่าแรงต่อชม.", "เงิน OT", "หมายเหตุ"], ...L.map(x => [x.date, `${Math.floor(x.min / 60)}:${E.pad(x.min % 60)}`, x.min, x.mult, E.r2(OE.hourly(x.w)), x.amt, x.note || ""]), ["รวม", `${Math.floor(s.min / 60)}:${E.pad(s.min % 60)}`, s.min, "", "", s.amt, ""]]); ws["!cols"] = [12, 9, 9, 7, 13, 12, 30].map(wch => ({ wch }));
      XLSX.utils.book_append_sheet(wb, ws, "OT"); return saveFile(`OT-${stamp}.xlsx`, new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })])); }
    await loadScript(cdn + "html2canvas/1.4.1/html2canvas.min.js"); await loadScript(cdn + "jspdf/2.5.1/jspdf.umd.min.js");
    const pdf = new window.jspdf.jsPDF({ unit: "pt", format: "a4" }), stg = $("#pdfstage"), N = 26;
    for (let i = 0; i < L.length; i += N) { const td = (x, r) => `<td style="padding:7px 6px;border-bottom:1px solid #ddd;text-align:${r ? "right" : "left"}">${x}</td>`;
      stg.innerHTML = `<div style="padding:40px;font-family:var(--font);color:#2C3820;background:#fff"><div style="font-size:24px;font-weight:700">รายการ OT ${esc(S.profile.name)}</div><div style="margin:4px 0 16px">รวม ${hmTxt(s.min)} · ${baht(s.amt, 2)} · ออกวันที่ ${dLong(stamp)}</div><table style="width:100%;border-collapse:collapse;font-size:13px"><tr style="font-weight:700">${td("วันที่")}${td("เวลา", 1)}${td("เรต", 1)}${td("เงิน OT", 1)}${td("หมายเหตุ")}</tr>${L.slice(i, i + N).map(x => `<tr>${td(dLong(x.date))}${td(hmTxt(x.min), 1)}${td("×" + x.mult, 1)}${td(baht(x.amt, 2), 1)}${td(esc(x.note || ""))}</tr>`).join("")}</table></div>`;
      const cv = await html2canvas(stg.firstElementChild, { scale: 2, backgroundColor: "#fff" }); if (i) pdf.addPage(); pdf.addImage(cv.toDataURL("image/jpeg", .92), "JPEG", 0, 0, 595, cv.height * 595 / cv.width); }
    stg.innerHTML = ""; return saveFile(`OT-${stamp}.pdf`, pdf.output("blob"));
  } catch (e) { toast("ส่งออกไม่สำเร็จ ต้องต่อเน็ตตอนส่งออก"); }
}
/* small line on Home: this pay cycle's OT */
function otMini() {
  const c = oc(); if (!OE.wageOf(S.pay, c).b && !S.otLog.length) return ""; const r = OE.range("cycle", today(), c.cut), s = OE.summary(OE.inRange(S.otLog, r));
  return `<button class="card omini" data-act="go" data-tab="ot">${art("timer", 42)}<span><small>OT รอบนี้ ถึง ${dShort(r.to)}</small><b>${s.min ? `${omoney(s.amt)} <i>${hmTxt(s.min)}</i>` : "ยังไม่ได้จด แตะเพื่อจด"}</b></span>${I.r}</button>`;
}

/* ── events ── */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-o]"); if (!b) return; const d = b.dataset, c = oc();
  ({
    tab: () => { ov.tab = d.k; render(); window.scrollTo(0, 0); }, eye: () => { c.hide = !c.hide; commit(); }, set: sheetOtSet,
    mode: () => { ov.mode = d.k; if (d.k === "t") { ov.min = OE.span(ov.start, ov.end, ov.brk).min; ov.touched = true; } else oSetMin(ov.min); render(); },
    add: () => { oSetMin(ov.min + +d.n); $("#oHrs").value = ov.raw; buzz(8); otLive(); }, zero: () => { oSetMin(0); $("#oHrs").value = ""; otLive(); },
    mult: () => { ov.mult = +d.m; ov.touched = true; buzz(8); document.querySelectorAll('.ocalc .omult [data-m]').forEach(x => x.setAttribute("aria-pressed", +x.dataset.m === ov.mult)); otLive(); },
    multNew: () => { openSheet(`<div class="grab"></div><h3>กำหนดเรตเอง</h3><form style="margin-top:14px"><div class="f"><label>ตัวคูณ</label><input type="text" name="m" inputmode="decimal" placeholder="เช่น 2.5" autocomplete="off"></div><div class="acts"><button type="button" class="btn ghost" data-act="closeSheet">ยกเลิก</button><button class="btn primary" type="submit">ใช้เรตนี้</button></div></form>`, f => { const n = E.r2(num(formData(f).m)); if (!(n > 0 && n <= 10)) return toast("ใส่ตัวคูณระหว่าง 0.01 ถึง 10"); if (!OE.MULTS.includes(n) && !c.custom.includes(n)) c.custom = [...c.custom, n].slice(-5); ov.mult = n; ov.touched = true; closeSheet(); commit(); }); },
    save: otSave, editOff: () => { oReset(); ov.tab = "hist"; render(); },
    edit: () => { const x = S.otLog.find(y => y.id === d.id); if (!x) return; oReset(); oSetMin(x.min); Object.assign(ov, { tab: "calc", edit: x, touched: false, mult: x.mult, date: x.date, note: x.note || "", mode: x.start ? "t" : "h", start: x.start || "", end: x.end || "", brk: x.brk || 0 }); oShown = x.amt; render(); window.scrollTo(0, 0); },
    addOn: () => { oReset(); ov.date = d.d || null; ov.tab = "calc"; render(); },
    hm: () => { ov.hm = E.addMonths(ov.hm || E.monthKey(today()), +d.n); ov.hd = null; render(); }, hd: () => { ov.hd = ov.hd === d.d ? null : d.d; render(); }, hf: () => { ov.hf = d.m ? +d.m : null; render(); },
    kind: () => { ov.kind = d.k; render(); }, at: () => { ov.at = OE.shiftRange(ov.kind, ov.at || today(), +d.n, c.cut); render(); }, wm: () => { ov.wantMult = +d.m; render(); },
    mk: () => { ov.mk = E.addMonths(omk(), +d.n); render(); },
    pull: () => { const mk = omk(); S.otMonth[mk] = Object.assign({ h15p: null }, omData(mk), OE.monthFromLog(OE.inRange(S.otLog, OE.cycle(mk, c.cut)))); S.otMonth[mk].h15p = null; commit(); toast("ใส่ชั่วโมงจากที่จดไว้แล้ว"); },
    mclear: () => { const mk = omk(), old = S.otMonth[mk]; S.otMonth[mk] = {}; commit(); undoBar("ล้างค่ารอบนี้แล้ว", () => { if (old) S.otMonth[mk] = old; else delete S.otMonth[mk]; commit(); }); },
    xlsx: () => otExport("xlsx"), pdf: () => otExport("pdf"),
    wipe: () => { if (!d.ok) { d.ok = 1; b.textContent = `แตะอีกครั้งเพื่อลบ ${S.otLog.length} รายการ`; return; } const L = S.otLog, M2 = S.otMonth; S.otLog = []; S.otMonth = {}; closeSheet(); commit(); undoBar("ล้างข้อมูล OT แล้ว", () => { S.otLog = L; S.otMonth = M2; commit(); }); }
  }[d.o] || (() => {}))();
});
document.addEventListener("input", e => {
  const el = e.target, k = el.dataset.oi, om = el.dataset.om; if (el.form && el.form.dataset.form === "otset") { el.form.querySelector("[data-oerr]").textContent = ""; otRateLive(el.form); return; }
  if (k === "hrs") { const m = OE.parseHours(el.value); ov.raw = el.value; ov.bad = m === null || m > 1440; ov.min = ov.bad ? 0 : m; ov.touched = true; el.setAttribute("aria-invalid", ov.bad); return otLive(); }
  if (k === "start" || k === "end" || k === "brk") { ov[k] = k === "brk" ? Math.max(0, num(el.value)) : el.value; ov.min = OE.span(ov.start, ov.end, ov.brk).min; ov.touched = true; return otLive(); }
  if (k === "note") { ov.note = el.value; return; }
  if (k === "want") { ov.want = el.value; $("#oWant").textContent = otWant(); return; }
  if (om) {
    const c = oc(); if (c.hide && om.startsWith("pay.s")) { el.value = ""; return toast("แตะรูปดวงตาเพื่อแสดงเงินก่อนแก้"); }
    const raw = el.value.replace(/[๐-๙]/g, x => "๐๑๒๓๔๕๖๗๘๙".indexOf(x)).replace(/[,\s]/g, ""), ok = raw === "" || /^(\d+\.?\d*|\.\d+)$/.test(raw), isM = om.endsWith(".m"), n = +raw; const bad = !ok || (isM && n > 59); el.setAttribute("aria-invalid", bad); if (bad) { toast(ok ? "นาทีต้องไม่เกิน 59" : "ใส่ได้เฉพาะตัวเลข"); return; }
    const v = raw === "" ? "" : n; if (om.startsWith("pay.")) S.pay[om.slice(4)] = +v || 0; else { const mk = omk(), m = S.otMonth[mk] = omData(mk), [a, p] = om.split("."); if (p) { m[a] = Object.assign({ h: 0, m: 0 }, m[a] || {}); m[a][p] = +v || 0; } else m[a] = v; }
    commit({ render: false }); omLive();
  }
});
document.addEventListener("change", e => {
  const el = e.target, k = el.dataset.oi; if (el.form && el.form.dataset.form === "otset") return otRateLive(el.form);
  if (k === "date" && el.value) { ov.date = el.value === today() ? null : el.value; render(); }
  if (k === "goal") { oc().goal = Math.max(0, num(el.value)); commit(); }
});
document.addEventListener("submit", e => { if (e.target.dataset.form === "otset") { e.preventDefault(); otSetSave(e.target); } });
document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches("[data-o-more]")) ov.more = e.target.open; }, true);
document.addEventListener("keydown", e => { if (e.key !== "Enter") return; const el = e.target; if (el.dataset.om) { e.preventDefault(); const a = [...document.querySelectorAll("[data-om]")].filter(x => x.offsetParent), n = a[a.indexOf(el) + 1]; if (n) { n.focus(); n.select(); } else el.blur(); } else if (el.dataset.oi) el.blur(); });
