

const $ = (id) => document.getElementById(id);
let stations = [];
let currentSearch = null;
let draft = null;
let captchaCode = "";
let failedAttempts = 0;
let blockedUntil = 0;

const money = (n) => "₹" + n.toLocaleString("en-IN");
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const stationName = (code) => (stations.find((s) => s.code === code) || {}).name || code;


document.querySelectorAll(".nav").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".nav").forEach((b) => b.classList.toggle("active", b === btn));
    ["book", "bookings", "pnr", "fare"].forEach((t) => ($("tab-" + t).hidden = t !== btn.dataset.tab));
    if (btn.dataset.tab === "bookings") loadBookings();
  };
});

async function loadStations() {
  const res = await fetch("/api/stations");
  stations = (await res.json()).stations;
  const options = stations
    .map((s) => `<option value="${s.code}">${s.name} (${s.code})</option>`)
    .join("");
  $("from").innerHTML = options;
  $("to").innerHTML = options;
  $("from").value = "BRC";
  $("to").value = "NDLS";
  $("fare-from").innerHTML = options;
  $("fare-to").innerHTML = options;
  $("fare-from").value = "BRC";
  $("fare-to").value = "NDLS";
  const trainsRes = await fetch("/api/trains");
  const allTrains = (await trainsRes.json()).trains;
  $("fare-train").innerHTML = allTrains.map((t) => `<option value="${t.trainNo}">${t.trainNo} · ${esc(t.trainName)}</option>`).join("");
  $("fare-train").value = "12925";
  $("fare-date").value = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000);
  $("date").value = tomorrow.toISOString().slice(0, 10);
}

$("swap").onclick = () => {
  const t = $("from").value;
  $("from").value = $("to").value;
  $("to").value = t;
};

async function search(from, to, date, quota) {
  currentSearch = { from, to, date, quota };
  $("results").innerHTML = "<p>Searching trains…</p>";
  $("booking-flow").innerHTML = "";
  const res = await fetch(`/api/search?from=${from}&to=${to}&date=${date}&quota=${quota}`);
  const { trains } = await res.json();
  if (!trains.length) {
    $("results").innerHTML = `<div class="card">No direct trains ${stationName(from)} → ${stationName(to)}. Try NZM instead of NDLS, or another date.</div>`;
    return trains;
  }
  $("results").innerHTML =
    `<h2>${stationName(from)} → ${stationName(to)} · ${date} · ${quota}</h2>` +
    trains
      .map(
        (t) => `<article class="train">
          <h3>${t.trainNo} · ${t.trainName} <small>(${t.trainType})</small></h3>
          <div class="times"><span>${t.departTime} ${from}</span><span>${Math.floor(t.durationMins / 60)}h ${t.durationMins % 60}m</span><span>${t.arriveTime}${t.arriveDayOffset ? " +" + t.arriveDayOffset + "d" : ""} ${to}</span></div>
          <div class="classes">
            ${t.classes
              .map(
                (c) => `<button class="cls ${c.status}" onclick="startBooking('${t.trainNo}','${c.classCode}')">
                  <b>${c.classCode}</b> · ${money(c.totalFare)}<br>
                  <small>${c.classLabel}</small><br>
                  <strong>${c.status === "AVAILABLE" ? "Available " + c.count : c.label}</strong>
                </button>`,
              )
              .join("")}
          </div>
        </article>`,
      )
      .join("");
  window._trains = trains;
  return trains;
}

$("search-form").onsubmit = (e) => {
  e.preventDefault();
  if ($("from").value === $("to").value) return alert("From and To cannot be the same");
  search($("from").value, $("to").value, $("date").value, $("quota").value);
};

// AI assistant: simple natural-language parser in JavaScript
$("ai-ask").onclick = async () => {
  const text = " " + $("ai-input").value.toLowerCase() + " ";
  const found = stations
    .map((s) => ({ s, i: Math.min(...[s.name, s.city, s.code].map((n) => {
      const idx = text.indexOf(n.toLowerCase());
      return idx < 0 ? 9999 : idx;
    })) }))
    .filter((x) => x.i < 9999 && x.s.code !== "NZM" && x.s.code !== "CYI")
    .sort((a, b) => a.i - b.i);
  const unique = [...new Map(found.map((x) => [x.s.code, x.s])).values()];
  if (unique.length < 2) {
    $("ai-answer").textContent = "Tell me both stations, e.g. “Vadodara to Delhi tomorrow sleeper”.";
    return;
  }
  const date = /today|aaj/.test(text)
    ? new Date().toISOString().slice(0, 10)
    : new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const quota = /premium/.test(text) ? "PT" : /tatkal/.test(text) ? "TQ" : "GN";
  $("from").value = unique[0].code;
  $("to").value = unique[1].code;
  $("date").value = date;
  $("quota").value = quota;
  const trains = await search(unique[0].code, unique[1].code, date, quota);
  if (trains.length) {
    const best = trains[0];
    const cls = [...best.classes].sort((a, b) => a.totalFare - b.totalFare)[0];
    $("ai-answer").textContent = `🤖 Found ${trains.length} trains. My pick: ${best.trainNo} ${best.trainName} at ${best.departTime}, ${cls.classCode} ${cls.label} at ${money(cls.totalFare)}. Tap a class below to book.`;
  }
};

function makeCaptcha() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  captchaCode = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return captchaCode;
}

window.startBooking = function (trainNo, classCode) {
  if (Date.now() < blockedUntil) {
    alert("ID blocked due to suspicious activity. Wait " + Math.ceil((blockedUntil - Date.now()) / 1000) + "s.");
    return;
  }
  const train = window._trains.find((t) => t.trainNo === trainNo);
  const cls = train.classes.find((c) => c.classCode === classCode);
  draft = { train, cls, ...currentSearch };
  const isTatkal = draft.quota === "TQ" || draft.quota === "PT";
  $("booking-flow").innerHTML = `<div class="card">
    <h3>Passenger details — ${train.trainNo} ${train.trainName} · ${classCode} · ${cls.label}</h3>
    <div class="row">
      <label>Full name <input id="p-name" placeholder="e.g. Gaurav Kumar"></label>
      <label>Age <input id="p-age" type="number" min="1" max="120" placeholder="20"></label>
      <label>Gender <select id="p-gender"><option>Male</option><option>Female</option><option>Transgender</option></select></label>
      <label>Berth preference <select id="p-berth"><option>No Preference</option><option>Lower Berth</option><option>Middle Berth</option><option>Upper Berth</option><option>Side Lower</option><option>Side Upper</option></select></label>
    </div>
    ${isTatkal ? `<p class="warn">🛡️ Tatkal anti-bot check: enter the captcha. 3 wrong attempts block your ID.</p>
    <div class="row"><span class="captcha" id="captcha-code">${makeCaptcha()}</span>
    <input id="captcha-input" placeholder="Enter code" style="text-transform:uppercase">
    <button type="button" onclick="document.getElementById('captcha-code').textContent = makeCaptcha()">↻ New code</button></div>` : ""}
    <p><b>Fare breakup (${classCode}):</b> base fare ${money(cls.baseFare)} + reservation ${money(cls.reservationCharge)}${cls.superfastCharge ? ` + superfast charge ${money(cls.superfastCharge)}` : ""}${cls.tatkalCharge ? ` + Tatkal charge ${money(cls.tatkalCharge)}` : ""} = ticket fare <b>${money(cls.totalFare)}</b>; + convenience fee ₹15 + GST ₹3 = <b>Total ${money(cls.totalFare + 18)}</b></p>
    <h4>Payment (demo — no real money, use test details only)</h4>
    <div class="row">
      <label>Method <select id="pay-method"><option>UPI</option><option>Card</option><option>Net Banking</option></select></label>
      <label id="pay-detail-label">UPI ID <input id="pay-detail" placeholder="yourname@okhdfcbank"></label>
    </div>
    <button class="primary" id="pay-btn">Pay ${money(cls.totalFare + 18)} (demo)</button>
    <p id="book-error" style="color:#b3261e;font-weight:600"></p>
  </div>`;
  $("booking-flow").scrollIntoView({ behavior: "smooth" });
  $("pay-method").onchange = (e) => {
    $("pay-detail-label").firstChild.textContent =
      e.target.value === "UPI" ? "UPI ID " : e.target.value === "Card" ? "Test card (4111 1111 1111 1111) " : "Bank name ";
  };
  $("pay-btn").onclick = pay;
};
window.makeCaptcha = makeCaptcha;

async function pay() {
  if (!currentUser) {
    pendingPay = true;
    openLogin("Please log in with your User ID to continue booking. New here? Register free, or use the demo account.");
    return;
  }
  const name = $("p-name").value.trim();
  const age = Number($("p-age").value);
  const err = (m) => ($("book-error").textContent = m);
  if (!name) return err("Enter passenger name.");
  if (!age || age < 1 || age > 120) return err("Enter a valid age.");
  if (draft.quota === "TQ" || draft.quota === "PT") {
    if ($("captcha-input").value.trim().toUpperCase() !== captchaCode) {
      failedAttempts++;
      if (failedAttempts >= 3) {
        blockedUntil = Date.now() + 60000;
        failedAttempts = 0;
        return err("🚫 ID blocked due to suspicious activity (3 wrong captcha attempts). Try after 60 seconds.");
      }
      $("captcha-code").textContent = makeCaptcha();
      return err(`Wrong captcha. Failed attempt ${failedAttempts}/3.`);
    }
  }
  $("pay-btn").textContent = "Processing payment…";
  $("pay-btn").disabled = true;
  await new Promise((r) => setTimeout(r, 1400)); // simulated gateway
  const res = await fetch("/api/book", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      trainNo: draft.train.trainNo,
      from: draft.from,
      to: draft.to,
      date: draft.date,
      classCode: draft.cls.classCode,
      quota: draft.quota,
      paymentMethod: $("pay-method").value,
      loginId: currentUser.userId,
      passengers: [{ name, age, gender: $("p-gender").value, berth: $("p-berth").value }],
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    $("pay-btn").disabled = false;
    $("pay-btn").textContent = "Pay again (demo)";
    return err(data.error || "Booking failed");
  }
  $("booking-flow").innerHTML = `<h2>✅ Payment successful — ticket booked!</h2>` + ticketHtml(data.booking);
  $("booking-flow").scrollIntoView({ behavior: "smooth" });
}

function ticketHtml(b) {
  return `<article class="ticket">
    <div class="ticket-head"><span>PNR <span class="pnr">${b.pnr}</span></span><b>${b.status}</b></div>
    <div class="ticket-body">
      <b>${b.trainNo} · ${b.trainName}</b> · ${b.classCode} · ${b.quota} quota · Paid via ${esc(b.paymentMethod)} (demo)${b.loginId ? ` · Booked by User ID <b>${esc(b.loginId)}</b>` : ""}<br>
      ${b.departTime} ${stationName(b.from)} (${b.from}) → ${b.arriveTime}${b.arriveDayOffset ? " +" + b.arriveDayOffset + "d" : ""} ${stationName(b.to)} (${b.to}) · ${b.journeyDate}
      <ul>${b.passengers.map((p) => `<li>${esc(p.name)} · ${esc(p.age)} · ${esc(p.gender)} — <b>${esc(p.statusLabel)}</b></li>`).join("")}</ul>
      Total paid (demo): <b>${money(b.totalFare)}</b>
      ${b.status === "CANCELLED" ? `<br>Refund: <b>${money(b.refundAmount || 0)}</b>` : `<br><button onclick="cancelTicket('${b.pnr}')">Cancel ticket</button>`}
    </div>
  </article>`;
}

window.cancelTicket = async function (pnr) {
  if (!confirm("Cancel ticket " + pnr + "?")) return;
  await fetch("/api/cancel", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pnr }),
  });
  loadBookings();
};

async function loadBookings() {
  if (!currentUser) {
    $("my-bookings").innerHTML = "<div class='card'>Please log in to see your bookings. Bookings are tied to your User ID.<br><br><button class='primary' onclick='openLogin()'>Login / Register</button></div>";
    return;
  }
  const { bookings } = await (await fetch("/api/bookings?loginId=" + encodeURIComponent(currentUser.userId))).json();
  $("my-bookings").innerHTML = bookings.length
    ? bookings.map(ticketHtml).join("")
    : "<div class='card'>No bookings yet for User ID " + esc(currentUser.userId) + ". Book a demo ticket first.</div>";
}
window.openLogin = openLogin;

$("pnr-form").onsubmit = async (e) => {
  e.preventDefault();
  const pnr = $("pnr-input").value.trim();
  if (!/^\d{10}$/.test(pnr)) {
    $("pnr-result").innerHTML = "<p class='warn'>PNR must be exactly 10 digits.</p>";
    return;
  }
  const { booking } = await (await fetch("/api/pnr?pnr=" + pnr)).json();
  $("pnr-result").innerHTML = booking ? ticketHtml(booking) : "<p class='warn'>No booking found for this PNR.</p>";
};


const DEMO = { name: "Gaurav Kumar", userId: "gaurav123", password: "railbook123" };
let currentUser = JSON.parse(localStorage.getItem("rb_user") || "null");
let loginCaptcha = "";
let pendingPay = false;
const failCounts = JSON.parse(localStorage.getItem("rb_fail_counts") || "{}");
const blockedIds = JSON.parse(localStorage.getItem("rb_blocked_ids") || "{}");

const loadAccounts = () => JSON.parse(localStorage.getItem("rb_accounts") || "[]");
const hashPw = (pw) => { let h = 5381; for (let i = 0; i < pw.length; i++) h = ((h << 5) + h + pw.charCodeAt(i)) >>> 0; return "h" + h.toString(36); };
const userIdTaken = (id) => id.trim().toLowerCase() === DEMO.userId || loadAccounts().some((a) => a.userId.toLowerCase() === id.trim().toLowerCase());

function renderUserArea() {
  $("user-area").innerHTML = currentUser
    ? `<span>👤 ${esc(currentUser.name)} <small>(${esc(currentUser.userId)})</small></span><button id="logout-btn" class="nav">Logout</button>`
    : `<button id="login-btn" class="primary">Login</button>`;
  const loginBtn = $("login-btn");
  if (loginBtn) loginBtn.onclick = () => openLogin();
  const logoutBtn = $("logout-btn");
  if (logoutBtn) logoutBtn.onclick = () => {
    currentUser = null;
    localStorage.removeItem("rb_user");
    renderUserArea();
    alert("Logged out successfully.");
  };
}

function openLogin(message) {
  $("login-modal").hidden = false;
  $("login-error").textContent = message || "";
  $("login-info").textContent = "";
  loginCaptcha = makeCaptcha();
  $("login-captcha-code").textContent = loginCaptcha;
}
function closeLogin() { $("login-modal").hidden = true; }
$("login-close").onclick = closeLogin;
$("login-captcha-refresh").onclick = () => { loginCaptcha = makeCaptcha(); $("login-captcha-code").textContent = loginCaptcha; };
document.querySelectorAll(".tab").forEach((tab) => {
  tab.onclick = () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === tab));
    ["login", "register", "forgot"].forEach((v) => ($("view-" + v).hidden = v !== tab.dataset.view));
    $("login-error").textContent = "";
    $("login-info").textContent = "";
  };
});
$("fill-demo").onclick = () => {
  $("login-userid").value = DEMO.userId;
  $("login-password").value = DEMO.password;
  $("login-info").textContent = "Demo User ID and password filled. Enter the captcha and tap Login.";
};

function loginSuccess(userId, name) {
  currentUser = { userId, name };
  localStorage.setItem("rb_user", JSON.stringify(currentUser));
  renderUserArea();
  closeLogin();
  if (pendingPay) { pendingPay = false; pay(); }
}

function registerFailure(id) {
  const key = id.trim().toLowerCase();
  failCounts[key] = (failCounts[key] || 0) + 1;
  if (failCounts[key] >= 3) {
    blockedIds[key] = Date.now() + 60000;
    failCounts[key] = 0;
    localStorage.setItem("rb_blocked_ids", JSON.stringify(blockedIds));
    $("login-error").textContent = `🚫 User ID "${id}" blocked due to suspicious activity (3 failed attempts). Try after 60 seconds.`;
  }
  localStorage.setItem("rb_fail_counts", JSON.stringify(failCounts));
}

$("view-login").onsubmit = (e) => {
  e.preventDefault();
  const id = $("login-userid").value.trim();
  const pw = $("login-password").value;
  const err = (m) => ($("login-error").textContent = m);
  if (!id) return err("Enter your User ID.");
  const until = blockedIds[id.toLowerCase()] || 0;
  if (until > Date.now()) return err(`🚫 User ID "${id}" is blocked due to suspicious activity. Try again in ${Math.ceil((until - Date.now()) / 1000)}s.`);
  if ($("login-captcha").value.trim().toUpperCase() !== loginCaptcha) {
    loginCaptcha = makeCaptcha();
    $("login-captcha-code").textContent = loginCaptcha;
    registerFailure(id);
    if (!$("login-error").textContent.includes("blocked")) err("Wrong captcha. A new code has been generated. (3 failures block the User ID)");
    return;
  }
  if (id.toLowerCase() === DEMO.userId && pw === DEMO.password) return loginSuccess(DEMO.userId, DEMO.name);
  const account = loadAccounts().find((a) => a.userId.toLowerCase() === id.toLowerCase());
  if (!account) { registerFailure(id); return err(`User ID "${id}" not found. Register a free account, or use the demo account.`); }
  if (account.passwordHash !== hashPw(pw)) { registerFailure(id); return err("Wrong password for this User ID. (3 failures block the User ID)"); }
  loginSuccess(account.userId, account.name);
};

$("reg-userid").oninput = () => {
  const id = $("reg-userid").value.trim();
  const status = $("reg-userid-status");
  if (!id) return (status.textContent = "");
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,19}$/.test(id)) return (status.textContent = "4–20 characters, start with a letter; letters, numbers, underscore only.");
  status.textContent = userIdTaken(id) ? `✗ User ID "${id}" is already taken` : `✓ User ID "${id}" is available`;
  status.style.color = userIdTaken(id) ? "#b3261e" : "#177245";
  status.style.fontWeight = "700";
};

$("view-register").onsubmit = (e) => {
  e.preventDefault();
  const err = (m) => ($("login-error").textContent = m);
  const name = $("reg-name").value.trim();
  const userId = $("reg-userid").value.trim();
  const email = $("reg-email").value.trim();
  const mobile = $("reg-mobile").value.trim();
  const pw = $("reg-password").value;
  if (!name) return err("Enter your full name.");
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,19}$/.test(userId)) return err("User ID must be 4–20 characters and start with a letter.");
  if (userIdTaken(userId)) return err(`User ID "${userId}" is already taken. Choose another.`);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err("Enter a valid email address.");
  if (!/^[6-9]\d{9}$/.test(mobile)) return err("Enter a valid 10-digit Indian mobile number.");
  if (pw.length < 6) return err("Password must be at least 6 characters.");
  if (pw !== $("reg-confirm").value) return err("Passwords do not match.");
  const account = { name, userId, email, mobile, passwordHash: hashPw(pw) };
  localStorage.setItem("rb_accounts", JSON.stringify([...loadAccounts(), account]));
  loginSuccess(userId, name);
};

$("view-forgot").onsubmit = (e) => {
  e.preventDefault();
  const id = $("forgot-id").value.trim();
  const account = loadAccounts().find((a) => a.userId.toLowerCase() === id.toLowerCase() || a.email.toLowerCase() === id.toLowerCase());
  if (id.toLowerCase() === DEMO.userId) $("login-info").textContent = `Demo account password is "${DEMO.password}".`;
  else if (account) $("login-info").textContent = `Password reset link sent to ${account.email} (demo). Your User ID is "${account.userId}".`;
  else $("login-error").textContent = "No account found with that User ID / email. Please register first.";
};

$("fare-form").onsubmit = async (e) => {
  e.preventDefault();
  const trainNo = $("fare-train").value;
  const from = $("fare-from").value;
  const to = $("fare-to").value;
  const date = $("fare-date").value;
  const quota = $("fare-quota").value;
  const res = await fetch(`/api/search?from=${from}&to=${to}&date=${date}&quota=${quota}`);
  const { trains } = await res.json();
  const train = trains.find((t) => t.trainNo === trainNo);
  if (!train) {
    $("fare-result").innerHTML = `<div class="card">Train ${trainNo} does not run from ${from} to ${to}. Pick stations on its route (e.g. 12925: BRC → NDLS).</div>`;
    return;
  }
  $("fare-result").innerHTML =
    `<h3>${train.trainNo} ${esc(train.trainName)} · ${from} → ${to} · ${train.distanceKm} km · ${quota} quota</h3>` +
    train.classes.map((c) => `<div class="card">
      <b>${c.classCode} ${esc(c.classLabel)}</b> · ${c.label}<br>
      Base fare ${money(c.baseFare)} + reservation ${money(c.reservationCharge)}${c.superfastCharge ? ` + superfast charge ${money(c.superfastCharge)}` : ""}${c.tatkalCharge ? ` + Tatkal charge ${money(c.tatkalCharge)}` : ""}<br>
      Ticket fare <b>${money(c.totalFare)}</b> + convenience fee ₹15 + GST ₹3 = <b>Total fare ${money(c.totalFare + 18)}</b>
    </div>`).join("");
};

renderUserArea();
loadStations();
