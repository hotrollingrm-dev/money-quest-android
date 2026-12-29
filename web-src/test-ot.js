/* OT engine tests — run: node test-ot.js */
const O = require("./ot.js"); let p = 0, f = 0;
const eq = (n, a, b) => { const k = JSON.stringify(a) === JSON.stringify(b); k ? p++ : f++; if (!k) console.log("FAIL", n, JSON.stringify(a), "want", JSON.stringify(b)); };
const pay = { salary: 15000, living: 0, position: 0, rent: 0, mealRate: 50, mealOtRate: 35, shiftRate: 120 }, cfg = O.defaults(), w = O.wageOf(pay, cfg);
// examples from the spec
eq("rate", O.hourly(w), 62.5); eq("x1.5", O.hourly(w, 1.5), 93.75); eq("x2", O.hourly(w, 2), 125); eq("x3", O.hourly(w, 3), 187.5); eq("5h x1.5", O.amount(w, 1.5, 300), 468.75);
eq("daily", O.hourly(O.wageOf(pay, { ...cfg, type: "day", wage: 400 })), 50); eq("hourly", O.hourly(O.wageOf(pay, { ...cfg, type: "hour", wage: 77 })), 77);
eq("zero hours per day never divides by zero", O.hourly(O.wageOf(pay, { ...cfg, hpd: 0 })), 62.5); eq("negative ignored", O.amount(w, 1.5, -60), 0); eq("no wage", O.amount(O.wageOf({}, cfg), 1.5, 60), 0);
eq("half satang rounds up", O.amount({ b: 1, d: 60 }, 1.5, 60), .02);
// BigInt cross-check over many inputs
let bad = 0; for (let i = 0; i < 4000; i++) { const b = 1 + (i * 7919) % 9000000, m = [100, 150, 200, 300, 125][i % 5], t = (i * 37) % 1441, d = [14400, 480, 60, 13500][i % 4];
  const n = BigInt(b) * BigInt(m) * BigInt(t), q = 100n * BigInt(d); if (Number((2n * n + q) / (2n * q)) / 100 !== O.amount({ b, d }, m / 100, t)) bad++; } eq("matches exact arithmetic", bad, 0);
eq("parse", ["1.5", "1:30", "๒", "", "1:75", "-2", "abc", ".25"].map(O.parseHours), [90, 90, 120, 0, null, null, null, 15]);
eq("over midnight", O.span("20:00", "02:30", 30), { min: 360, over: true, err: "" }); eq("break too long", O.span("08:00", "08:30", 60).min, 0);
eq("round", [O.roundMin(74, "none"), O.roundMin(74, "down15"), O.roundMin(74, "near15"), O.roundMin(74, "down30")], [74, 60, 75, 60]);
eq("cycle cut 15", O.cycle("2027-01", 15), { from: "2026-12-16", to: "2027-01-15" }); eq("cycle key", [O.cycleKey("2026-12-15", 15), O.cycleKey("2026-12-16", 15)], ["2026-12", "2027-01"]);
eq("cut 31 = calendar month", O.cycle("2027-02", 31), { from: "2027-02-01", to: "2027-02-28" }); eq("cut 30 over February", O.cycle("2027-03", 30), { from: "2027-03-01", to: "2027-03-30" });
eq("week starts Monday", O.range("week", "2026-12-27", 15), { from: "2026-12-21", to: "2026-12-27" });
eq("shift cycle", O.range("cycle", O.shiftRange("cycle", "2026-12-29", -1, 15), 15), { from: "2026-11-16", to: "2026-12-15" });
const t = O.minutesFor(w, 1.5, 5000); eq("reverse is the smallest that reaches the target", [O.amount(w, 1.5, t) >= 5000, O.amount(w, 1.5, t - 1) < 5000], [true, true]);
const s = O.summary([{ date: "2026-12-01", min: 60, mult: 1.5, amt: 93.75 }, { date: "2026-12-01", min: 60, mult: 3, amt: 187.5 }, { date: "2026-12-02", min: 120, mult: 1.5, amt: 187.5 }]);
eq("summary", [s.amt, s.min, s.n, s.avg, s.mult["1.5"].min], [468.75, 240, 2, 234.38, 180]);
// same numbers as the OT_Calculator.html formula
const up = { salary: 18000, living: 1500, position: 0, rent: 1500, mealRate: 50, mealOtRate: 35, shiftRate: 120 }, m = { h15: { h: 20, m: 30 }, h3: { h: 12, m: 0 }, h2p: { h: 8 }, meal: 22, mealOt: 10, shift: 11, env: 500, diligence: 700, sso: 875, pvd: 540 };
const c = O.monthCalc(m, up, cfg); eq("month", [c.rate, c.sum.ot, c.sum.day, c.gross, c.net], [87.5, 7240.63, 2770, 32210.63, 30795.63]);
eq("month from log", O.monthFromLog([{ mult: 1.5, min: 90, amt: 1 }, { mult: 2, min: 60, amt: 1 }, { mult: 2.5, min: 30, amt: 9 }]), { h1: null, h15: { h: 1, m: 30 }, h3: null, h2p: { h: 1, m: 0 }, oth: { min: 30, amt: 9 } });
console.log(`${p} passed, ${f} failed`); process.exit(f ? 1 : 0);
