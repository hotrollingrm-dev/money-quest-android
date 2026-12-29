/* OT engine — pure functions, no DOM. Exported as MQ.O.
   Money is integer satang and time is integer minutes; the only rounding is the final amount (half up, 2 decimals). */
(function (root) {
"use strict";
const M = typeof module !== "undefined" ? require("./engine.js") : root.MQ;
const { r2, pad, parse, addDays, addMonths, monthKey, clampDay, sum } = M;
const TYPES = { month: "รายเดือน", day: "รายวัน", hour: "รายชั่วโมง" };
const ROUND = { none: "ไม่ปัด", down15: "ปัดลงทีละ 15 นาที", near15: "ปัดใกล้สุด 15 นาที", down30: "ปัดลงทีละ 30 นาที" };
const MULTS = [1, 1.5, 2, 3];
const defaults = () => ({ type: "month", wage: 0, hpd: 8, mult: 1.5, custom: [], cut: 15, goal: 0, round: "none", hide: false, haptic: true, remind: "" });
const pos = n => { n = Number(n); return isFinite(n) && n > 0 ? n : 0; };
const st = n => Math.round(pos(n) * 100);                       // baht → satang
const divRound = (n, d) => d > 0 ? Math.floor((2 * n + d) / (2 * d)) : 0;

/** Wage snapshot {b: satang, d: minutes that wage covers}. rate per hour = b/100 ÷ d × 60 */
function wageOf(pay, cfg) {
  const hm = Math.round(Math.min(24, pos(cfg.hpd) || 8) * 60);
  if (cfg.type === "day") return { b: st(cfg.wage), d: hm };
  if (cfg.type === "hour") return { b: st(cfg.wage), d: 60 };
  return { b: st(pay.salary) + st(pay.living) + st(pay.position) + st(pay.rent), d: 30 * hm };
}
const hourly = (w, mult = 1) => w.d ? w.b * mult * 60 / w.d / 100 : 0;                                    // for display only
const amount = (w, mult, min) => divRound(w.b * Math.round(pos(mult) * 100) * Math.round(pos(min)), 100 * w.d) / 100;
/** Fewest whole minutes whose pay reaches the target. */
function minutesFor(w, mult, target) {
  if (!w.b || !pos(mult) || !pos(target)) return 0;
  let m = Math.max(0, Math.floor(st(target) * 100 * w.d / (w.b * Math.round(mult * 100))) - 2);
  while (amount(w, mult, m) < r2(target)) m++;
  return m;
}
/** "1.5" → 90, "1:30" → 90, Thai digits allowed; null when it is not a time. */
function parseHours(raw) {
  const s = String(raw ?? "").replace(/[๐-๙]/g, d => "๐๑๒๓๔๕๖๗๘๙".indexOf(d)).replace(/[\s,]/g, "");
  if (s === "") return 0;
  let m = s.match(/^(\d{1,3}):(\d{1,2})$/); if (m) return +m[2] > 59 ? null : +m[1] * 60 + +m[2];
  return /^(\d+\.?\d*|\.\d+)$/.test(s) ? Math.round(Number(s) * 60) : null;
}
/** Minutes between two clock times, over midnight if needed, minus the break. */
function span(a, b, brk = 0) {
  if (!a || !b) return { min: 0, over: false, err: "" };
  const t = x => { const [h, m] = x.split(":").map(Number); return h * 60 + m; };
  let m = t(b) - t(a); const over = m < 0; if (over) m += 1440;
  m -= Math.round(pos(brk)); return m < 0 ? { min: 0, over, err: "เวลาพักนานกว่าเวลาทำ OT" } : { min: m, over, err: "" };
}
function roundMin(min, mode) { return mode === "down15" ? Math.floor(min / 15) * 15 : mode === "near15" ? Math.round(min / 15) * 15 : mode === "down30" ? Math.floor(min / 30) * 30 : min; }

/* pay cycle named after the month it ends in; cut 15: "2027-01" = 16 Dec – 15 Jan. cut 31 = calendar month */
function cycle(mk, cut) { return { from: addDays(clampDay(addMonths(mk, -1), cut), 1), to: clampDay(mk, cut) }; }
function cycleKey(date, cut) { const mk = monthKey(date); return date > clampDay(mk, cut) ? addMonths(mk, 1) : mk; }
function range(kind, date, cut) {
  if (kind === "week") { const from = addDays(date, -((parse(date).getDay() + 6) % 7)); return { from, to: addDays(from, 6) }; }
  if (kind === "year") return { from: date.slice(0, 4) + "-01-01", to: date.slice(0, 4) + "-12-31" };
  if (kind === "cycle") return cycle(cycleKey(date, cut), cut);
  const mk = monthKey(date); return { from: mk + "-01", to: clampDay(mk, 31) };
}
/** First day of the next/previous range of the same kind. */
function shiftRange(kind, date, n, cut) {
  if (kind === "week") return addDays(date, 7 * n);
  if (kind === "year") return `${+date.slice(0, 4) + n}-06-15`;
  if (kind === "cycle") return cycle(addMonths(cycleKey(date, cut), n), cut).to;
  return addMonths(monthKey(date), n) + "-01";
}
const inRange = (log, r) => log.filter(x => x.date >= r.from && x.date <= r.to);
function summary(list) {
  const days = {}, mult = {};
  for (const x of list) { days[x.date] = r2((days[x.date] || 0) + x.amt); const k = String(x.mult); (mult[k] = mult[k] || { min: 0, amt: 0 }).min += x.min; mult[k].amt = r2(mult[k].amt + x.amt); }
  const n = Object.keys(days).length, amt = r2(sum(list.map(x => x.amt)));
  return { amt, min: sum(list.map(x => x.min)), n, avg: n ? r2(amt / n) : 0, days, mult };
}

/* ── whole month, same steps as the payslip ── */
const M_OT = [["h1", "OT × 1", 1], ["h15", "OT × 1.5", 1.5], ["h3", "OT × 3", 3], ["h15p", "OT × 1.5 Public", 1.5], ["h2p", "OT × 2 Public", 2]];
const M_DAY = [["meal", "ค่าข้าว", "วัน", "mealRate"], ["mealOt", "ค่าข้าว O.T", "วัน", "mealOtRate"], ["shift", "ค่ากะ", "กะ", "shiftRate"]];
const M_INC = [["env", "ค่าสภาพแวดล้อม"], ["diligence", "เบี้ยขยัน"], ["bonus", "โบนัส"]];
const M_DED = [["sso", "ประกันสังคม"], ["pvd", "กองทุนสำรอง"], ["loan", "เงินกู้ยืม"], ["tax", "ภาษี"]];
function monthCalc(m, pay, cfg) {
  const w = wageOf(pay, cfg), base = cfg.type === "month" ? w.b / 100 : r2(pos(cfg.wage) * pos(m.work));
  const ot = M_OT.map(([k, name, mult]) => { const v = m[k] || {}, min = pos(v.h) * 60 + pos(v.m); return { k, name, mult, min, amt: amount(w, mult, min) }; });
  if (m.oth && m.oth.min) ot.push({ k: "oth", name: "OT เรตอื่น", mult: null, min: m.oth.min, amt: m.oth.amt });
  const day = M_DAY.map(([k, name, unit, rk]) => ({ k, name, unit, n: pos(m[k]), per: pos(pay[rk]), amt: r2(pos(m[k]) * pos(pay[rk])) }));
  const inc = M_INC.map(([k, name]) => ({ k, name, amt: r2(pos(m[k])) })), ded = M_DED.map(([k, name]) => ({ k, name, amt: r2(pos(m[k])) }));
  const t = a => r2(sum(a.map(x => x.amt))), s = { ot: t(ot), day: t(day), inc: t(inc), ded: t(ded) };
  const gross = r2(base + s.ot + s.day + s.inc);
  return { w, base, rate: hourly(w), ot, day, inc, ded, sum: s, min: sum(ot.map(x => x.min)), gross, net: r2(gross - s.ded) };
}
/** Turn logged entries into the month form's OT cells (each entry keeps the pay it was saved with only in `oth`). */
function monthFromLog(list) {
  const o = { h1: 0, h15: 0, h3: 0, h2p: 0 }, map = { 1: "h1", 1.5: "h15", 2: "h2p", 3: "h3" }, oth = { min: 0, amt: 0 };
  for (const x of list) map[x.mult] ? o[map[x.mult]] += x.min : (oth.min += x.min, oth.amt = r2(oth.amt + x.amt));
  return Object.assign(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v ? { h: Math.floor(v / 60), m: v % 60 } : null])), { oth: oth.min ? oth : null });
}
const O = { TYPES, ROUND, MULTS, M_OT, M_DAY, M_INC, M_DED, defaults, wageOf, hourly, amount, minutesFor, parseHours, span, roundMin, cycle, cycleKey, range, shiftRange, inRange, summary, monthCalc, monthFromLog, pos };
M.O = O;
if (typeof module !== "undefined") module.exports = O;
})(this);
