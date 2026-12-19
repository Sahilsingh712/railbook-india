
const http = require("http");
const fs = require("fs");
const path = require("path");
const { STATIONS, TRAINS, CLASS_INFO } = require("./data");

const PORT = process.env.PORT || 3000;
const bookings = []; 
const CONVENIENCE_FEE = 15;
const GST_ON_FEE = 3;

function hashCode(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function round5(n) {
  return Math.max(5, Math.round(n / 5) * 5);
}

const SUPERFAST_CHARGE = { SL: 30, "3E": 45, "3A": 45, "2A": 45, "1A": 75, CC: 45, EC: 75 };

function fareFor(train, classCode, distanceKm, quota) {
  const info = CLASS_INFO[classCode];
  const isSuperfast = ["Superfast", "Rajdhani", "Vande Bharat", "Shatabdi", "Garib Rath", "Double Decker"].includes(train.type);
  const superfastCharge = isSuperfast ? SUPERFAST_CHARGE[classCode] : 0;
  const baseFare = Math.max(10, round5(distanceKm * info.perKm * train.fareFactor) - superfastCharge);
  const tatkalCharge =
    quota === "TQ"
      ? Math.min(info.tatkalCap, round5(baseFare * 0.3))
      : quota === "PT"
        ? Math.min(info.tatkalCap * 3, round5(baseFare * 0.75))
        : 0;
  return {
    baseFare,
    reservationCharge: info.reservation,
    superfastCharge,
    tatkalCharge,
    totalFare: baseFare + info.reservation + superfastCharge + tatkalCharge,
  };
}

function availabilityFor(trainNo, date, classCode, quota, from, to) {
  const h = hashCode(`${trainNo}|${date}|${classCode}|${quota}|${from}|${to}`);
  const roll = h % 100;
  const pool = {
    GN: { availableBelow: 48, racBelow: 68, maxAvl: 172, maxWl: 88 },
    TQ: { availableBelow: 34, racBelow: 48, maxAvl: 68, maxWl: 46 },
    PT: { availableBelow: 72, racBelow: 82, maxAvl: 40, maxWl: 18 },
    LD: { availableBelow: 45, racBelow: 62, maxAvl: 12, maxWl: 20 },
    SS: { availableBelow: 50, racBelow: 68, maxAvl: 16, maxWl: 24 },
  }[quota] || { availableBelow: 48, racBelow: 68, maxAvl: 172, maxWl: 88 };
  if (roll < pool.availableBelow) {
    const count = 2 + (h % pool.maxAvl);
    return { status: "AVAILABLE", count, label: `AVL ${count}` };
  }
  const noRac = classCode === "CC" || classCode === "EC" || classCode === "1A";
  if (!noRac && roll < pool.racBelow) {
    const count = 3 + (h % 38);
    return { status: "RAC", count, label: `RAC ${count}` };
  }
  const count = 2 + (h % pool.maxWl);
  const prefix = quota === "TQ" ? "TQWL" : quota === "PT" ? "PTWL" : "WL";
  return { status: "WL", count, label: `${prefix} ${count}` };
}

function minutesOf(time, day) {
  const [hh, mm] = time.split(":").map(Number);
  return day * 1440 + hh * 60 + mm;
}

function findLeg(train, from, to) {
  const fromIdx = train.stops.findIndex((s) => s[0] === from);
  const toIdx = train.stops.findIndex((s) => s[0] === to);
  if (fromIdx < 0 || toIdx < 0 || toIdx <= fromIdx) return null;
  const f = train.stops[fromIdx];
  const t = train.stops[toIdx];
  return {
    departTime: f[1],
    arriveTime: t[1],
    arriveDayOffset: t[2] - f[2],
    durationMins: minutesOf(t[1], t[2]) - minutesOf(f[1], f[2]),
    distanceKm: t[3] - f[3],
  };
}

function searchTrains(from, to, date, quota) {
  const results = [];
  for (const train of TRAINS) {
    const leg = findLeg(train, from, to);
    if (!leg) continue;
    results.push({
      trainNo: train.no,
      trainName: train.name,
      trainType: train.type,
      ...leg,
      classes: train.classes.map((classCode) => ({
        classCode,
        classLabel: CLASS_INFO[classCode].label,
        ...availabilityFor(train.no, date, classCode, quota, from, to),
        ...fareFor(train, classCode, leg.distanceKm, quota),
      })),
    });
  }
  return results.sort((a, b) => a.departTime.localeCompare(b.departTime));
}

function createBooking(body) {
  const train = TRAINS.find((t) => t.no === body.trainNo);
  if (!train) throw new Error("Train not found");
  const leg = findLeg(train, body.from, body.to);
  if (!leg) throw new Error("Train does not run between these stations");
  if ((body.quota === "TQ" || body.quota === "PT") &&
      bookings.some((b) => (b.quota === "TQ" || b.quota === "PT") && b.journeyDate === body.date && b.status !== "CANCELLED")) {
    throw new Error("One active Tatkal booking per user for this date. Cancel the earlier Tatkal ticket first.");
  }
  const avail = availabilityFor(train.no, body.date, body.classCode, body.quota, body.from, body.to);
  const fare = fareFor(train, body.classCode, leg.distanceKm, body.quota);
  const status = avail.status === "AVAILABLE" ? "CONFIRMED" : avail.status;
  const seed = hashCode(train.no + body.date + Date.now());
  const coach = CLASS_INFO[body.classCode].coachPrefix + (1 + (seed % 8));
  const berths = ["LB", "MB", "UB", "LB", "MB", "UB", "SL", "SU"];
  const passengers = body.passengers.map((p, i) => {
    if (status === "CONFIRMED") {
      const seat = 1 + ((seed >> (i * 3)) % 64) + i;
      return { ...p, statusLabel: `CNF/${coach}/${seat}/${berths[(seat - 1) % 8]}` };
    }
    if (status === "RAC") return { ...p, statusLabel: `RAC ${Math.max(1, avail.count - i)}` };
    return { ...p, statusLabel: `${body.quota === "TQ" ? "TQWL" : "WL"} ${avail.count + i}` };
  });
  const booking = {
    pnr: String(1000000000 + (seed % 9000000000)),
    trainNo: train.no,
    trainName: train.name,
    from: body.from,
    to: body.to,
    journeyDate: body.date,
    departTime: leg.departTime,
    arriveTime: leg.arriveTime,
    arriveDayOffset: leg.arriveDayOffset,
    classCode: body.classCode,
    quota: body.quota,
    status,
    paymentMethod: body.paymentMethod,
    loginId: body.loginId || "",
    totalFare: fare.totalFare * body.passengers.length + CONVENIENCE_FEE + GST_ON_FEE,
    passengers,
  };
  bookings.unshift(booking);
  return booking;
}

function sendJson(res, code, data) {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === "/api/stations") return sendJson(res, 200, { stations: STATIONS });
  if (url.pathname === "/api/trains") {
    return sendJson(res, 200, { trains: TRAINS.map((t) => ({ trainNo: t.no, trainName: t.name })) });
  }
  if (url.pathname === "/api/search") {
    const { from, to, date, quota } = Object.fromEntries(url.searchParams);
    return sendJson(res, 200, { trains: searchTrains(from, to, date, quota || "GN") });
  }
  if (url.pathname === "/api/bookings" && req.method === "GET") {
    const loginId = url.searchParams.get("loginId") || "";
    return sendJson(res, 200, { bookings: loginId ? bookings.filter((b) => b.loginId === loginId) : bookings });
  }
  if (url.pathname === "/api/pnr") {
    const booking = bookings.find((b) => b.pnr === url.searchParams.get("pnr")) || null;
    return sendJson(res, 200, { booking });
  }
  if ((url.pathname === "/api/book" || url.pathname === "/api/cancel") && req.method === "POST") {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try {
        const body = JSON.parse(raw || "{}");
        if (url.pathname === "/api/book") return sendJson(res, 200, { booking: createBooking(body) });
        const booking = bookings.find((b) => b.pnr === body.pnr);
        if (!booking) throw new Error("PNR not found");
        booking.status = "CANCELLED";
        booking.refundAmount = Math.round((booking.totalFare - CONVENIENCE_FEE - GST_ON_FEE) * 0.75);
        return sendJson(res, 200, { booking });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    });
    return;
  }

  // Static files from ./public
  const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const filePath = path.join(__dirname, "public", file);
  if (!filePath.startsWith(path.join(__dirname, "public")) || !fs.existsSync(filePath)) {
    res.writeHead(404);
    return res.end("Not found");
  }
  const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
  res.writeHead(200, { "Content-Type": types[path.extname(filePath)] || "text/plain" });
  fs.createReadStream(filePath).pipe(res);
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Railway Ticket Booking System (demo) running at http://localhost:${PORT}`);
  });
}

module.exports = server;
