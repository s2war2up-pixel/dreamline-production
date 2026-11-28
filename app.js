/* Dreamline Production - Attendance & Leave Management */
const STORAGE_KEY = "dreamline_prod_state_v3";
const CLOUD_KEY = "dreamline_prod_supabase_v1";

// Baked Supabase Cloud Credentials for Dreamline Production
const DEFAULT_CLOUD = {
  url: "https://ztdcqocwoxwswitcvsje.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0ZGNxb2N3b3h3c3dpdGN2c2plIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MDE0ODcsImV4cCI6MjExMTM3NzQ4N30.mNcNbI_xZWA2BPTX7C3j7Wr-YyT5RZ6BpMS-2y9YQVc"
};

let state = loadState();
let cloud = loadCloud();
let pendingLocationResolve = null;
let pendingSelfieResolve = null;
let desktopSection = "dashboard";
let lastKnownSessionCount = state.sessions.length;
let lastKnownLeaveCount = state.leaves.length;

function loadCloud() {
  try {
    const saved = JSON.parse(localStorage.getItem(CLOUD_KEY) || "null");
    if (saved && saved.url && saved.anonKey) return saved;
  } catch (_) {}
  return { ...DEFAULT_CLOUD };
}

function isCloudConfigured() {
  return Boolean(cloud.url && cloud.anonKey);
}

function defaultState() {
  const today = todayStr();
  return {
    mode: "demo",
    sessionUser: null,
    accessToken: null,
    company: {
      name: "Dreamline Production",
      idPrefix: "DLP-A",
      address: "Tilottama Plaza, 85 Karunamoyee Ghat Rd, Haridevpur, Kolkata 700082",
      shiftStart: "09:30",
      graceMinutes: 15,
      officeLat: 22.4850486,
      officeLng: 88.3339622,
      radiusMeters: 200,
      requireSelfie: false,
      qrCode: "DREAMLINE-HQ-01"
    },
    branches: [
      { id: "br-1", name: "Main Office (Dreamline HQ)", address: "Tilottama Plaza, 85 Karunamoyee Ghat Rd, Kolkata", lat: 22.4850486, lng: 88.3339622, radius: 200, selfie: false },
      { id: "br-2", name: "2nd Office (USG Building Area)", address: "USG Automobiles Building, Kolkata", lat: 22.5541925, lng: 88.364106, radius: 200, selfie: false }
    ],
    departments: ["Production", "Operations", "Field Team", "Administration"],
    designations: ["Director", "Supervisor", "Field Officer", "Coordinator", "Executive"],
    joinRequests: [],
    wfhRequests: [],
    officers: [
      { id: "adm-main", empId: "ADMIN", name: "Dreamline Admin", email: "s2war2up@gmail.com", phone: "+91 82400 54002", blood: "B+", pass: "12345678", role: "admin", designation: "Main Admin", deviceId: null, cl: 12, sl: 7, pl: 15 },
      { id: "emp-1", empId: "DLP-A001", name: "Rony Santra", email: "santrarony9@gmail.com", phone: "+91 82400 54002", blood: "O+", pass: "12345678", role: "admin", designation: "Admin", deviceId: null, cl: 12, sl: 7, pl: 15 },
      { id: "emp-2", empId: "DLP-A002", name: "Priyanka Santra", email: "priyanka.chanda1994@gmail.com", phone: "+91 98754 60683", blood: "O+", pass: "12345678", role: "admin", designation: "Admin", deviceId: null, cl: 12, sl: 7, pl: 15 },
      { id: "emp-3", empId: "DLP-A003", name: "Aditya Kumar Singh", email: "adityasingh0803@gmail.com", phone: "+91 87778 45294", blood: "A+", pass: "12345678", role: "officer", designation: "Employee", deviceId: null, cl: 12, sl: 7, pl: 15 },
      { id: "emp-4", empId: "DLP-A004", name: "Piyali Biswas", email: "piyalibiswas08@gmail.com", phone: "+91 74391 87733", blood: "B+", pass: "12345678", role: "officer", designation: "Employee", deviceId: null, cl: 12, sl: 7, pl: 15 },
      { id: "emp-5", empId: "DLP-A005", name: "George Swarup Roy", email: "george.dlp005@dreamlineproduction.com", phone: "+91 82407 90660", blood: "B+", pass: "12345678", role: "officer", designation: "Employee", deviceId: null, cl: 12, sl: 7, pl: 15 },
      { id: "emp-6", empId: "DLP-A006", name: "Akash Lohara", email: "akashlohara28@gmail.com", phone: "+91 91230 73803", blood: "O+", pass: "12345678", role: "officer", designation: "Employee", deviceId: null, cl: 12, sl: 7, pl: 15 },
      { id: "emp-7", empId: "DLP-A007", name: "Sohan Samanta", email: "sohansamanta@proton.me", phone: "+91 91239 02753", blood: "B+", pass: "12345678", role: "officer", designation: "Employee", deviceId: null, cl: 12, sl: 7, pl: 15 },
      { id: "emp-8", empId: "DLP-A008", name: "Goutam Ghosh", email: "arryanknight@gmail.com", phone: "+91 98311 10856", blood: "O+", pass: "12345678", role: "officer", designation: "Employee", deviceId: null, cl: 12, sl: 7, pl: 15 },
      { id: "emp-9", empId: "DLP-A009", name: "Sougata Halder", email: "sougatah63@gmail.com", phone: "+91 62895 83573", blood: "O+", pass: "12345678", role: "officer", designation: "Employee", deviceId: null, cl: 12, sl: 7, pl: 15 },
      { id: "emp-10", empId: "DLP-A010", name: "Ankur Bhattacharji", email: "ankurbhattacharji@gmail.com", phone: "+91 96746 00690", blood: "O+", pass: "12345678", role: "officer", designation: "Employee", deviceId: null, cl: 12, sl: 7, pl: 15 }
    ],
    sessions: [],
    leaves: [],
    holidays: [
      { date: "2026-01-26", name: "Republic Day" },
      { date: "2026-08-15", name: "Independence Day" },
      { date: "2026-10-02", name: "Gandhi Jayanti" },
      { date: "2026-10-20", name: "Durga Puja / Dussehra" },
      { date: "2026-11-08", name: "Diwali" },
      { date: "2026-12-25", name: "Christmas" }
    ],
    lastDate: today
  };
}

function loadState() {
  let s = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) s = JSON.parse(raw);
  } catch (_) {}

  if (!s.company) s.company = defaultState().company;
  s.company.officeLat = 22.4850486;
  s.company.officeLng = 88.3339622;
  if (!s.company.radiusMeters || s.company.radiusMeters < 200) s.company.radiusMeters = 200;

  const defaultBranches = [
    { id: "br-1", name: "Main Office (Dreamline HQ)", address: "Tilottama Plaza, 85 Karunamoyee Ghat Rd, Kolkata", lat: 22.4850486, lng: 88.3339622, radius: 200, selfie: false },
    { id: "br-2", name: "2nd Office (USG Building Area)", address: "USG Automobiles Building, Kolkata", lat: 22.5541925, lng: 88.364106, radius: 200, selfie: false }
  ];

  if (!Array.isArray(s.branches) || s.branches.length === 0) {
    s.branches = defaultBranches;
  } else {
    defaultBranches.forEach((defB) => {
      const exists = s.branches.some((b) => Math.abs(Number(b.lat) - defB.lat) < 0.001 && Math.abs(Number(b.lng) - defB.lng) < 0.001);
      if (!exists) {
        s.branches.push(defB);
      } else {
        const item = s.branches.find((b) => Math.abs(Number(b.lat) - defB.lat) < 0.001 && Math.abs(Number(b.lng) - defB.lng) < 0.001);
        if (item) {
          item.lat = defB.lat;
          item.lng = defB.lng;
          item.name = defB.name;
          item.address = defB.address;
        }
      }
    });
  }

  return s;
}

function getOfficesList() {
  const list = [];
  if (Array.isArray(state && state.branches)) {
    state.branches.forEach((b) => {
      if (b.lat && b.lng) {
        list.push({
          id: b.id,
          name: b.name || "Office",
          address: b.address || "",
          lat: Number(b.lat),
          lng: Number(b.lng),
          radius: Number(b.radius || (state && state.company ? state.company.radiusMeters : 200) || 200)
        });
      }
    });
  }
  if (list.length === 0) {
    list.push(
      { id: "br-1", name: "Main Office (Dreamline HQ)", address: "Tilottama Plaza", lat: 22.4850486, lng: 88.3339622, radius: 200 },
      { id: "br-2", name: "2nd Office (USG Building Area)", address: "USG Automobiles Building", lat: 22.5541925, lng: 88.364106, radius: 200 }
    );
  }
  return list;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayStr() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function fmtTime(iso) {
  if (!iso) return "--:--";
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.add("hidden"), 2800);
}

/* Native Android Bridge Helpers */
function getDeviceId() {
  if (window.AndroidBridge && AndroidBridge.getDeviceId) {
    return AndroidBridge.getDeviceId();
  }
  let id = localStorage.getItem("deamline_web_devid");
  if (!id) {
    id = "WEB-" + Math.random().toString(36).slice(2, 10).toUpperCase();
    localStorage.setItem("deamline_web_devid", id);
  }
  return id;
}

window.__onNativeLocation = function (lat, lng, acc) {
  if (pendingLocationResolve) {
    const res = pendingLocationResolve;
    pendingLocationResolve = null;
    res({ lat, lng, acc });
  }
};

function getLocation() {
  return new Promise((resolve) => {
    if (window.AndroidBridge && AndroidBridge.getCurrentLocation) {
      pendingLocationResolve = resolve;
      AndroidBridge.getCurrentLocation();
      setTimeout(() => {
        if (pendingLocationResolve) {
          pendingLocationResolve = null;
          resolve(null);
        }
      }, 5000);
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
        (err) => {
          console.warn("Geolocation initial attempt error:", err);
          navigator.geolocation.getCurrentPosition(
            (p2) => resolve({ lat: p2.coords.latitude, lng: p2.coords.longitude, acc: p2.coords.accuracy }),
            (err2) => {
              console.warn("Geolocation retry failed:", err2);
              resolve(null);
            },
            { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
          );
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 30000 }
      );
    } else {
      resolve(null);
    }
  });
}

window.__onNativeSelfie = function (dataUrl) {
  if (pendingSelfieResolve) {
    const res = pendingSelfieResolve;
    pendingSelfieResolve = null;
    res(dataUrl || null);
  }
};

function captureLiveSelfie() {
  return new Promise((resolve) => {
    if (window.AndroidBridge && AndroidBridge.captureSelfie) {
      pendingSelfieResolve = resolve;
      AndroidBridge.captureSelfie();
    } else {
      // Browser live front-camera fallback
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.capture = "user";
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return resolve(null);
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      };
      input.click();
    }
  });
}

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/* Auth */
function togglePass(id) {
  const el = document.getElementById(id);
  el.type = el.type === "password" ? "text" : "password";
}

function switchAuthMode(mode) {
  document.getElementById("signup-form-box").classList.toggle("hidden", mode !== "signup");
  document.getElementById("signin-form-box").classList.toggle("hidden", mode !== "signin");
}

async function supabaseFetch(path, opts = {}, _retried = false) {
  const headers = {
    apikey: cloud.anonKey,
    "Content-Type": "application/json",
    ...(state.accessToken ? { Authorization: `Bearer ${state.accessToken}` } : { Authorization: `Bearer ${cloud.anonKey}` }),
    ...(opts.headers || {})
  };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${cloud.url.replace(/\/$/, "")}${path}`, { ...opts, headers, signal: ctrl.signal });
    if (res.status === 401 && !_retried && state.refreshToken && !path.includes("/auth/v1/token")) {
      const refRes = await fetch(`${cloud.url.replace(/\/$/, "")}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: { apikey: cloud.anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: state.refreshToken })
      });
      if (refRes.ok) {
        const refData = await refRes.json();
        state.accessToken = refData.access_token;
        state.refreshToken = refData.refresh_token;
        saveState();
        return supabaseFetch(path, opts, true);
      }
    }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
    if (!res.ok) throw new Error((data && (data.msg || data.message || data.error_description)) || `Error ${res.status}`);
    return data;
  } catch (err) {
    if (err.name === "AbortError") throw new Error("Connection timed out (15s). Check internet/ISP.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function handleSignUp() {
  const companyName = document.getElementById("su-company").value.trim() || "Deamline Production";
  const fullName = document.getElementById("su-name").value.trim();
  const email = document.getElementById("su-email").value.trim().toLowerCase();
  const pass = document.getElementById("su-pass").value;

  if (!fullName || !email || pass.length < 8) {
    return toast("Fill all fields (password min 8 chars)");
  }

  if (isCloudConfigured()) {
    try {
      const auth = await supabaseFetch("/auth/v1/signup", {
        method: "POST",
        body: JSON.stringify({ email, password: pass, data: { full_name: fullName, company_name: companyName } })
      });
      if (auth.access_token) {
        state.accessToken = auth.access_token;
      state.refreshToken = auth.refresh_token || null;
        state.refreshToken = auth.refresh_token || null;
        const userId = auth.user.id;
        const comp = await supabaseFetch("/rest/v1/companies", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({ name: companyName, owner_id: userId })
        });
        const compId = comp[0].id;
        await supabaseFetch("/rest/v1/profiles", {
          method: "POST",
          body: JSON.stringify({ id: userId, company_id: compId, emp_id: "ADMIN", full_name: fullName, email, role: "admin", device_id: getDeviceId() })
        });
        if (window.IS_ADMIN_PORTAL && p.role !== "admin") {
        throw new Error("Admin Portal only! Please use the Employee App link.");
      }
      state.mode = "cloud";
        state.sessionUser = { id: userId, empId: "ADMIN", name: fullName, email, role: "admin", companyId: compId, cl: 12, sl: 7, pl: 15 };
        state.company.name = companyName;
        saveState();
        enterApp();
        return toast("Cloud account created!");
      } else {
        return toast("Check your email to confirm signup, then Sign in.");
      }
    } catch (e) {
      return toast(e.message);
    }
  }

  // Local / Demo Mode
  const devId = getDeviceId();
  const newAdmin = { id: "adm-" + Date.now(), name: fullName, email, pass, role: "admin", designation: "Admin", deviceId: devId, cl: 12, sl: 7, pl: 15 };
  state.company.name = companyName;
  state.officers[0] = newAdmin;
  state.sessionUser = newAdmin;
  state.mode = "demo";
  saveState();
  enterApp();
  toast("Account created!");
}

async function handleSignIn() {
  const loginInput = document.getElementById("si-email").value.trim().toLowerCase();
  const pass = document.getElementById("si-pass").value;
  if (!loginInput || !pass) return toast("Enter Employee ID / Email & password");

  if (isCloudConfigured()) {
    try {
      let emailToAuth = loginInput;
      if (!loginInput.includes("@")) {
        const localMatch = state.officers.find((o) => o.empId && o.empId.toLowerCase() === loginInput);
        if (localMatch) {
          emailToAuth = localMatch.email;
        } else {
          throw new Error("Enter registered Email or Employee ID (e.g. ADMIN, DLP-A001)");
        }
      }
      const auth = await supabaseFetch("/auth/v1/token?grant_type=password", {
        method: "POST",
        body: JSON.stringify({ email: emailToAuth, password: pass })
      });
      state.accessToken = auth.access_token;
      state.refreshToken = auth.refresh_token || null;
      const profiles = await supabaseFetch(`/rest/v1/profiles?id=eq.${auth.user.id}&select=*`);
      let p = profiles[0];
      if (!p) {
        const meta = (auth.user && auth.user.user_metadata) || {};
        const comp = await supabaseFetch("/rest/v1/companies", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({ name: meta.company_name || "Dreamline Production", owner_id: auth.user.id })
        });
        const compId = comp[0].id;
        const created = await supabaseFetch("/rest/v1/profiles", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            id: auth.user.id,
            company_id: compId,
            emp_id: "ADMIN",
            full_name: meta.full_name || "Dreamline Admin",
            email: auth.user.email,
            role: "admin",
            device_id: getDeviceId()
          })
        });
        p = created[0];
      }
      const devId = getDeviceId();
      if (p.device_lock_enabled && p.device_id && p.device_id !== devId) {
        throw new Error("Account locked to another device. Ask Admin to reset.");
      }
      if (!p.device_id) {
        await supabaseFetch(`/rest/v1/profiles?id=eq.${p.id}`, { method: "PATCH", body: JSON.stringify({ device_id: devId }) });
      }
      if (window.IS_ADMIN_PORTAL && p.role !== "admin") {
        throw new Error("Admin Portal only! Please use the Employee App link.");
      }
      state.mode = "cloud";
      state.sessionUser = { id: p.id, empId: p.emp_id || "DLP-NEW", name: p.full_name, email: p.email, phone: p.phone || "", blood: p.blood_group || "", role: p.role, companyId: p.company_id, locRequired: p.loc_required !== false, cl: p.cl_balance, sl: p.sl_balance, pl: p.pl_balance };
      saveState();
      await syncCloudData();
      enterApp();
      return;
    } catch (e) {
      return toast(e.message);
    }
  }

  const found = state.officers.find((o) =>
    (o.email.toLowerCase() === loginInput || (o.empId && o.empId.toLowerCase() === loginInput)) && o.pass === pass
  );
  if (!found) return toast("Invalid Employee ID / Email or password");
  const devId = getDeviceId();
  if (found.deviceId && found.deviceId !== devId) {
    return toast("Locked to another phone! Ask Admin to reset Device Lock.");
  }
  if (!found.deviceId) found.deviceId = devId;
  state.sessionUser = found;
  saveState();
  enterApp();
}

function demoQuickLogin() {
  const listHtml = state.officers.map((o) => `
    <div class="session-card" style="cursor:pointer;" onclick="loginAsDemo('${o.id}')">
      <div class="session-left">
        <span class="dot active"></span>
        <div>
          <div><span class="pill pill-orange" style="margin-right:5px;">${o.empId || "ID"}</span>${o.name}</div>
          <div style="font-size:11px;color:var(--muted);">${o.phone || ""} • ${o.email}</div>
        </div>
      </div>
      <span class="pill ${o.role === "admin" ? "pill-green" : "pill-gray"}">${o.role}</span>
    </div>
  `).join("");
  openModal("Select Employee ID (Quick Login)", listHtml);
}

function loginAsDemo(id) {
  const found = state.officers.find((o) => o.id === id);
  if (!found) return;
  state.sessionUser = found;
  state.mode = "demo";
  saveState();
  closeModal();
  enterApp();
}

function handleSignOut() {
  state.sessionUser = null;
  state.accessToken = null;
  saveState();
  document.getElementById("app-screen").classList.add("hidden");
  document.getElementById("auth-screen").classList.remove("hidden");
  switchAuthMode("signin");
}

async function syncCloudData() {
  if (state.mode !== "cloud" || !state.sessionUser) return;
  try {
    const cid = state.sessionUser.companyId;
    const [comps, profs, sess, lvs] = await Promise.all([
      supabaseFetch(`/rest/v1/companies?id=eq.${cid}&select=*`),
      supabaseFetch(`/rest/v1/profiles?company_id=eq.${cid}&select=*`),
      supabaseFetch(`/rest/v1/attendance_sessions?company_id=eq.${cid}&order=check_in_at.desc&limit=200`),
      supabaseFetch(`/rest/v1/leave_requests?company_id=eq.${cid}&order=created_at.desc&limit=100`)
    ]);
    if (comps[0]) {
      state.company.name = comps[0].name;
      state.company.shiftStart = comps[0].shift_start;
      state.company.graceMinutes = comps[0].grace_minutes;
      state.company.requireSelfie = comps[0].require_selfie;
      state.company.qrCode = comps[0].qr_secret;
    }
    state.officers = profs.map((p) => ({
      id: p.id, empId: p.emp_id || "DLP-EMP", name: p.full_name, email: p.email, phone: p.phone || "", blood: p.blood_group || "", role: p.role,
      designation: p.designation || "Officer", deviceId: p.device_id, locRequired: p.loc_required !== false,
      cl: p.cl_balance, sl: p.sl_balance, pl: p.pl_balance
    }));
    const me = state.officers.find((o) => o.id === state.sessionUser.id);
    if (me) state.sessionUser.locRequired = me.locRequired;
    state.sessions = sess.map((s) => ({
      id: s.id, userId: s.user_id, date: s.session_date, activity: s.activity_type,
      checkInAt: s.check_in_at, checkOutAt: s.check_out_at, distance: s.distance_meters,
      outOfRadius: s.out_of_radius, isLate: s.is_late, method: s.check_in_method, selfie: s.selfie_data,
      lat: s.check_in_lat != null ? Number(s.check_in_lat) : null,
      lng: s.check_in_lng != null ? Number(s.check_in_lng) : null
    }));
    state.leaves = lvs.map((l) => ({
      id: l.id, userId: l.user_id, type: l.leave_type, start: l.start_date,
      end: l.end_date, halfDay: l.is_half_day, reason: l.reason, status: l.status
    }));
    saveState();
  } catch (e) {
    console.warn("Cloud sync error:", e);
  }
}

/* App Shell */
function enterApp() {
  document.getElementById("auth-screen").classList.add("hidden");
  const shell = document.getElementById("app-screen");
  shell.classList.remove("hidden");
  shell.classList.toggle("is-desktop-admin", state.sessionUser.role === "admin");
  document.getElementById("top-company").textContent = state.company.name;
  document.getElementById("top-role-badge").textContent = `${state.sessionUser.empId || "EMP"} • ${state.sessionUser.role === "admin" ? "Admin" : "Officer"}`;
  document.getElementById("nav-admin-btn").classList.toggle("hidden", state.sessionUser.role !== "admin");
  const selfieToggle = document.getElementById("selfie-toggle");
  selfieToggle.checked = Boolean(state.company.requireSelfie);
  selfieToggle.disabled = Boolean(state.company.requireSelfie);
  renderIdCard();
  if (state.sessionUser.role === "admin") {
    switchTab("admin");
  } else {
    renderAll();
  }
  initDailyNotifications();
}

function notifyUser(title, body) {
  toast(`${title}: ${body}`);
  if (window.AndroidBridge && AndroidBridge.showNotification) {
    AndroidBridge.showNotification(title, body);
    return;
  }
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(title, { body, icon: "logo.png" });
    } catch (_) {}
  }
}

function initDailyNotifications() {
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }
  // Daily shift reminder for employees if not checked in yet
  if (state.sessionUser && state.sessionUser.role !== "admin") {
    const remKey = "dreamline_rem_" + todayStr();
    if (!localStorage.getItem(remKey) && getMyTodaySessions().length === 0) {
      localStorage.setItem(remKey, "1");
      setTimeout(() => {
        if (getMyTodaySessions().length === 0) {
          notifyUser("Dreamline Shift Reminder", `Good day ${state.sessionUser.name}! Please mark your Check-In.`);
        }
      }, 4000);
    }
  }
  // Real-time 5s polling for live sync in Cloud mode
  if (!window.__cloudPollStarted) {
    window.__cloudPollStarted = true;
    setInterval(async () => {
      if (document.hidden || state.mode !== "cloud" || !state.sessionUser) return;
      const prevSesIds = new Set(state.sessions.map((s) => s.id));
      const prevLvIds = new Set(state.leaves.map((l) => l.id));
      await syncCloudData();
      if (state.sessionUser.role === "admin") {
        const newSes = state.sessions.find((s) => !prevSesIds.has(s.id));
        if (newSes) {
          const emp = state.officers.find((o) => o.id === newSes.userId);
          notifyUser("New Attendance", `${emp ? emp.name : "Employee"} checked in (${newSes.activity})`);
        }
        const newLv = state.leaves.find((l) => !prevLvIds.has(l.id));
        if (newLv) {
          const emp = state.officers.find((o) => o.id === newLv.userId);
          notifyUser("New Leave Request", `${emp ? emp.name : "Employee"} requested ${newLv.type}`);
        }
      }
      renderAll();
    }, 5000);
  }
}

function renderIdCard() {
  const u = state.sessionUser;
  if (!u) return;
  const parts = (u.name || "U").trim().split(/\s+/);
  const initials = parts.length >= 2 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : parts[0].slice(0, 2).toUpperCase();
  document.getElementById("card-emp-id").textContent = u.empId || "DLP-EMP";
  document.getElementById("card-initials").textContent = initials;
  document.getElementById("card-emp-name").textContent = (u.name || "").toUpperCase();
  document.getElementById("card-emp-contact").textContent = `${u.phone || "+91 82400 54002"} • 🩸 ${u.blood || "O+"}`;
  document.getElementById("card-emp-email").textContent = u.email || "";
  document.getElementById("card-emp-role").textContent = `${(u.role || "officer").toUpperCase()} • Tilottama Plaza, Kolkata`;
}

function switchTab(tab) {
  ["home", "history", "leaves", "tools", "admin"].forEach((t) => {
    document.getElementById(`tab-${t}`).classList.toggle("hidden", t !== tab);
  });
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  if (tab === "tools") openMobileTool("tool-workdays");
  renderAll();
}

function updateClock() {
  const now = new Date();
  const h = now.getHours();
  const greet = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  if (state.sessionUser) {
    document.getElementById("home-greeting").textContent = `${greet}, ${state.sessionUser.name}`;
  }
  document.getElementById("home-date").textContent = now.toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
  document.getElementById("home-clock").textContent = now.toLocaleTimeString("en-US", {
    hour: "numeric", minute: "2-digit", hour12: true
  }).toLowerCase();
}

function promptGpsCheckIn(activity = "Work") {
  openModal("📍 Location Permission", `
    <div style="text-align:center;padding:12px 6px;">
      <div style="font-size:42px;margin-bottom:8px;">📍</div>
      <h3 style="margin:0 0 8px;font-size:17.5px;color:#002677;">Check In with GPS Location?</h3>
      <p style="font-size:13.5px;color:#475569;margin:0 0 20px;line-height:1.5;">
        Would you like to turn on GPS to share your live check-in location on the Admin map?
      </p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <button class="btn-outline" style="padding:12px 8px;font-weight:700;font-size:13.5px;border-color:#94a3b8;color:#475569;" onclick="closeModal(); handleCheckIn('${activity}', false)">
          ❌ No (No GPS)
        </button>
        <button class="btn-primary" style="padding:12px 8px;font-weight:700;font-size:13.5px;background:#002677;" onclick="closeModal(); handleCheckIn('${activity}', true)">
          ✅ Yes (Turn On GPS)
        </button>
      </div>
    </div>
  `);
}

/* Attendance Actions */
async function handleCheckIn(activity = "Work", withGps = null) {
  if (withGps === null) {
    promptGpsCheckIn(activity);
    return;
  }

  if (state.mode === "cloud" && state.sessionUser) {
    try {
      const latest = await supabaseFetch(`/rest/v1/profiles?id=eq.${state.sessionUser.id}&select=loc_required`);
      if (latest && latest[0]) state.sessionUser.locRequired = latest[0].loc_required !== false;
    } catch (_) {}
  }
  const needSelfie = document.getElementById("selfie-toggle").checked || state.company.requireSelfie;
  let selfieData = null;
  if (needSelfie) {
    toast("Opening front camera for live selfie...");
    selfieData = await captureLiveSelfie();
    if (!selfieData) return toast("Live selfie is required to check in!");
  }

  let loc = null;
  let distance = 0;
  let outOfRadius = false;
  let method = "No GPS";
  let matchedOffice = null;

  if (withGps === true) {
    toast("Fetching GPS location...");
    loc = await getLocation();
    if (loc && loc.lat != null && loc.lng != null) {
      const offices = getOfficesList();
      let minDistance = Infinity;
      let inAnyOffice = false;
      matchedOffice = offices[0];

      offices.forEach((off) => {
        const d = Math.round(haversineMeters(loc.lat, loc.lng, off.lat, off.lng));
        const rad = off.radius || (state.company ? state.company.radiusMeters : 200) || 200;
        if (d <= rad) {
          inAnyOffice = true;
          matchedOffice = off;
        }
        if (d < minDistance) {
          minDistance = d;
          if (!inAnyOffice) matchedOffice = off;
        }
      });

      distance = minDistance;
      outOfRadius = !inAnyOffice;
      method = inAnyOffice ? "GPS (In Office)" : "GPS";
    } else {
      toast("⚠️ GPS unavailable or permission denied. Checked in as No GPS.");
      method = "No GPS";
    }
  } else if (typeof withGps === "string" && withGps !== "GPS" && withGps !== "No GPS") {
    method = withGps; // e.g. "QR"
  } else {
    method = "No GPS";
  }

  const now = new Date();
  const [sh, sm] = state.company.shiftStart.split(":").map(Number);
  const shiftTime = new Date(now);
  shiftTime.setHours(sh, sm + Number(state.company.graceMinutes || 0), 0, 0);
  const myToday = getMyTodaySessions();
  const isLate = myToday.length === 0 && now > shiftTime;

  const newSession = {
    id: "ses-" + Date.now(),
    userId: state.sessionUser.id,
    date: todayStr(),
    activity,
    checkInAt: now.toISOString(),
    checkOutAt: null,
    lat: loc ? loc.lat : null,
    lng: loc ? loc.lng : null,
    distance,
    outOfRadius,
    isLate,
    method: needSelfie ? "Selfie+" + method : method,
    selfie: selfieData
  };

  if (state.mode === "cloud") {
    try {
      const inserted = await supabaseFetch("/rest/v1/attendance_sessions", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          company_id: state.sessionUser.companyId,
          user_id: state.sessionUser.id,
          session_date: newSession.date,
          activity_type: activity,
          check_in_at: newSession.checkInAt,
          check_in_lat: newSession.lat,
          check_in_lng: newSession.lng,
          distance_meters: distance,
          out_of_radius: outOfRadius,
          is_late: isLate,
          check_in_method: newSession.method,
          selfie_data: selfieData,
          exception_status: outOfRadius || isLate ? "pending" : "none"
        })
      });
      if (inserted[0]) newSession.id = inserted[0].id;
    } catch (e) {
      return toast("Cloud save failed: " + e.message);
    }
  }

  state.sessions.unshift(newSession);
  saveState();
  renderHome();
  if (loc) {
    if (!outOfRadius && matchedOffice) {
      toast(`Checked in successfully! 📍 Within ${matchedOffice.name} (${distance}m)`);
    } else if (matchedOffice) {
      toast(`Checked in successfully! 📍 GPS Captured (${distance}m from ${matchedOffice.name})`);
    } else {
      toast(`Checked in successfully with GPS! 📍 (${distance}m)`);
    }
  } else {
    toast("Checked in successfully! (No GPS marked)");
  }
}

async function handleCheckOut() {
  const active = getMyActiveSession();
  if (!active) return;
  const nowIso = new Date().toISOString();
  active.checkOutAt = nowIso;

  if (state.mode === "cloud") {
    try {
      await supabaseFetch(`/rest/v1/attendance_sessions?id=eq.${active.id}`, {
        method: "PATCH",
        body: JSON.stringify({ check_out_at: nowIso })
      });
    } catch (e) {
      return toast("Cloud checkout failed: " + e.message);
    }
  }
  saveState();
  renderHome();
  toast("Checked out!");
}

async function handleTakeBreak() {
  await handleCheckOut();
  promptGpsCheckIn("Break");
}

function openActivityPicker() {
  const types = ["Work", "Break", "Field Visit", "Training"];
  openModal("Switch Activity", types.map((t) => `
    <button class="btn-outline" style="margin-bottom:8px;" onclick="switchActivity('${t}')">${t}</button>
  `).join(""));
}

async function switchActivity(type) {
  closeModal();
  await handleCheckOut();
  promptGpsCheckIn(type);
}

function handleQrCheckIn() {
  openModal("Office QR Check-In", `
    <div class="field">
      <label>Enter or Scan Office QR Code</label>
      <div class="input-box"><input id="qr-input" type="text" placeholder="e.g. DEAMLINE-HQ-01" /></div>
    </div>
    <button class="btn-primary" onclick="verifyQrAndCheckIn()">Verify &amp; Check In</button>
  `);
}

async function verifyQrAndCheckIn() {
  const code = document.getElementById("qr-input").value.trim();
  if (code !== state.company.qrCode) return toast("Invalid Office QR Code!");
  closeModal();
  await handleCheckIn("Work", "QR");
}

function getMyTodaySessions() {
  const t = todayStr();
  return state.sessions.filter((s) => s.userId === state.sessionUser.id && s.date === t);
}

function getMyActiveSession() {
  return getMyTodaySessions().find((s) => !s.checkOutAt);
}

function renderHome() {
  if (!state.sessionUser) return;
  const todaySes = getMyTodaySessions();
  const active = getMyActiveSession();

  document.getElementById("working-badge-wrap").classList.toggle("hidden", !active);
  document.getElementById("working-actions").classList.toggle("hidden", !active);
  document.getElementById("idle-actions").classList.toggle("hidden", Boolean(active));

  const inoutEl = document.getElementById("inout-summary");
  if (!active && todaySes.length > 0) {
    const firstIn = todaySes[todaySes.length - 1].checkInAt;
    const lastOut = todaySes[0].checkOutAt;
    document.getElementById("sum-in").textContent = fmtTime(firstIn);
    document.getElementById("sum-out").textContent = fmtTime(lastOut);
    inoutEl.classList.remove("hidden");
    document.getElementById("checkin-btn-label").textContent = "Check In Again";
  } else {
    inoutEl.classList.add("hidden");
    document.getElementById("checkin-btn-label").textContent = "Check In";
  }

  if (active) {
    document.getElementById("working-since-text").textContent = `🕒 Working since ${fmtTime(active.checkInAt)}`;
    document.getElementById("current-activity-label").textContent = active.activity;
    const geoPill = document.getElementById("geo-status-pill");
    geoPill.classList.remove("hidden", "geo-ok", "geo-warn");
    if (!active.lat || !active.lng || (active.method && active.method.includes("No GPS"))) {
      geoPill.classList.add("geo-warn");
      geoPill.textContent = "📍 No GPS (Checked in without location)";
    } else {
      geoPill.classList.add(active.outOfRadius ? "geo-warn" : "geo-ok");
      geoPill.textContent = active.outOfRadius
        ? `⚠️ Outside Radius (${active.distance || 0}m)`
        : `📍 Within Office (${active.distance || 0}m)`;
    }
  } else {
    document.getElementById("geo-status-pill").classList.add("hidden");
  }

  document.getElementById("sessions-count").textContent = `${todaySes.length} session${todaySes.length === 1 ? "" : "s"} ›`;
  const listEl = document.getElementById("today-sessions-list");
  if (todaySes.length === 0) {
    listEl.innerHTML = `<div class="empty-sessions">No sessions yet today</div>`;
  } else {
    listEl.innerHTML = todaySes.map((s) => `
      <div class="session-card">
        <div class="session-left">
          <span class="dot ${s.checkOutAt ? "" : "active"}"></span>
          <span>${s.activity}</span>
          ${s.isLate ? `<span class="pill pill-red">Late</span>` : ""}
        </div>
        <div class="session-time">${fmtTime(s.checkInAt)} — ${s.checkOutAt ? fmtTime(s.checkOutAt) : "now"}</div>
      </div>
    `).join("");
  }
}

/* History Tab */
function renderHistory() {
  if (!state.sessionUser) return;
  const mine = state.sessions.filter((s) => s.userId === state.sessionUser.id);
  const uniqueDays = new Set(mine.map((s) => s.date)).size;
  const lateCount = mine.filter((s) => s.isLate).length;
  let totalMs = 0;
  mine.forEach((s) => {
    const end = s.checkOutAt ? new Date(s.checkOutAt) : new Date();
    totalMs += Math.max(0, end - new Date(s.checkInAt));
  });
  document.getElementById("hist-present").textContent = uniqueDays;
  document.getElementById("hist-late").textContent = lateCount;
  document.getElementById("hist-hours").textContent = (totalMs / 3600000).toFixed(1) + "h";

  const el = document.getElementById("history-list");
  if (mine.length === 0) {
    el.innerHTML = `<div class="empty-sessions">No attendance records yet.</div>`;
    return;
  }
  el.innerHTML = mine.slice(0, 30).map((s) => `
    <div class="session-card">
      <div style="display:flex;align-items:center;gap:10px;">
        ${s.selfie ? `<img class="thumb" src="${s.selfie}" alt="Selfie" style="cursor:pointer;" onclick="openPhotoModal('${s.selfie}', '${state.sessionUser ? state.sessionUser.name : "Employee"}')" title="Click to view full photo" />` : ""}
        <div>
          <div style="font-size:13px;font-weight:700;">${s.date} • ${s.activity}</div>
          <div style="font-size:12px;color:var(--muted);">${fmtTime(s.checkInAt)} — ${s.checkOutAt ? fmtTime(s.checkOutAt) : "Active"} (${s.method})</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        ${(s.lat != null && s.lng != null) ? `<button class="icon-chip" onclick="openLocationMapModal('${s.id}')" title="View Location on Map">📍 Map</button>` : ""}
        <span class="pill ${s.outOfRadius ? "pill-red" : "pill-green"}">${s.outOfRadius ? "Outside" : "OK"}</span>
        <button class="icon-chip" onclick="openEditSessionModal('${s.id}')" title="Edit Entry">✏️</button>
        <button class="icon-chip" style="color:var(--danger);" onclick="adminDeleteSession('${s.id}')" title="Delete Entry">🗑️</button>
      </div>
    </div>
  `).join("");
}

/* Leaves Tab */
async function submitLeave() {
  const type = document.getElementById("lv-type").value;
  const start = document.getElementById("lv-start").value;
  const end = document.getElementById("lv-end").value;
  const halfDay = document.getElementById("lv-half").checked;
  const reason = document.getElementById("lv-reason").value.trim();
  if (!start || !end) return toast("Select start and end dates");

  const lv = {
    id: "lv-" + Date.now(),
    userId: state.sessionUser.id,
    type, start, end, halfDay, reason: reason || "Personal", status: "pending"
  };

  if (state.mode === "cloud") {
    try {
      await supabaseFetch("/rest/v1/leave_requests", {
        method: "POST",
        body: JSON.stringify({
          company_id: state.sessionUser.companyId,
          user_id: state.sessionUser.id,
          leave_type: type,
          start_date: start,
          end_date: end,
          is_half_day: halfDay,
          reason: lv.reason
        })
      });
    } catch (e) {
      return toast(e.message);
    }
  }
  state.leaves.unshift(lv);
  saveState();
  renderLeaves();
  toast("Leave request submitted!");
}

function renderLeaves() {
  if (!state.sessionUser) return;
  document.getElementById("bal-cl").textContent = state.sessionUser.cl ?? 12;
  document.getElementById("bal-sl").textContent = state.sessionUser.sl ?? 7;
  document.getElementById("bal-pl").textContent = state.sessionUser.pl ?? 15;

  const mine = state.leaves.filter((l) => l.userId === state.sessionUser.id);
  document.getElementById("my-leaves-list").innerHTML = mine.length === 0
    ? `<div class="empty-sessions">No leave requests yet.</div>`
    : mine.map((l) => `
      <div class="session-card">
        <div>
          <div style="font-size:13px;font-weight:700;">${l.type} • ${l.start} to ${l.end} ${l.halfDay ? "(Half)" : ""}</div>
          <div style="font-size:12px;color:var(--muted);">${l.reason}</div>
        </div>
        <span class="pill ${l.status === "approved" ? "pill-green" : l.status === "rejected" ? "pill-red" : "pill-orange"}">${l.status}</span>
      </div>
    `).join("");

  document.getElementById("holidays-list").innerHTML = state.holidays.map((h) => `
    <div class="session-card">
      <div style="font-size:13px;font-weight:600;">${h.name}</div>
      <div style="font-size:12px;color:var(--muted);">${h.date}</div>
    </div>
  `).join("");
}

/* Admin Tab */
function renderAdmin() {
  if (!state.sessionUser || state.sessionUser.role !== "admin") return;
  const officers = state.officers;
  const t = todayStr();
  const activeCount = new Set(state.sessions.filter((s) => s.date === t && !s.checkOutAt).map((s) => s.userId)).size;
  const excCount = state.sessions.filter((s) => s.date === t && (s.outOfRadius || s.isLate)).length;

  document.getElementById("adm-total").textContent = officers.length;
  document.getElementById("adm-in").textContent = activeCount;
  document.getElementById("adm-exc").textContent = excCount;

  document.getElementById("admin-officers-list").innerHTML = officers.map((o) => {
    const todaySes = state.sessions.find((s) => s.userId === o.id && s.date === t);
    const statusPill = todaySes
      ? (todaySes.checkOutAt ? `<span class="pill pill-gray">Out</span>` : `<span class="pill pill-green">Working</span>`)
      : `<span class="pill pill-red">Absent</span>`;
    const mapChip = (todaySes && todaySes.lat != null && todaySes.lng != null)
      ? `<button class="icon-chip" onclick="openLocationMapModal('${todaySes.id}')" title="View Check-In Location on Map">📍 Map</button>`
      : "";
    return `
      <div class="session-card">
        <div>
          <div style="font-size:13px;font-weight:700;"><span class="pill pill-orange" style="margin-right:5px;">${o.empId || "ID"}</span>${o.name}</div>
          <div style="font-size:11px;color:var(--muted);">${o.phone || ""} • ${o.deviceId ? "🔒 Locked" : "🔓 Unlocked"}</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          ${mapChip}
          ${statusPill}
          ${o.deviceId ? `<button class="icon-chip" onclick="resetDeviceLock('${o.id}')">Reset</button>` : ""}
        </div>
      </div>
    `;
  }).join("");

  const pendingLeaves = state.leaves.filter((l) => l.status === "pending");
  document.getElementById("admin-approvals-list").innerHTML = pendingLeaves.length === 0
    ? `<div class="empty-sessions">No pending approvals.</div>`
    : pendingLeaves.map((l) => {
      const emp = state.officers.find((o) => o.id === l.userId);
      return `
        <div class="session-card">
          <div>
            <div style="font-size:13px;font-weight:700;">${emp ? emp.name : "Officer"} (${l.type})</div>
            <div style="font-size:12px;color:var(--muted);">${l.start} to ${l.end} • ${l.reason}</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="icon-chip" style="color:var(--green);" onclick="reviewLeave('${l.id}','approved')">✓</button>
            <button class="icon-chip" style="color:var(--danger);" onclick="reviewLeave('${l.id}','rejected')">✕</button>
          </div>
        </div>
      `;
    }).join("");

  document.getElementById("cfg-start").value = state.company.shiftStart;
  document.getElementById("cfg-grace").value = state.company.graceMinutes;
  document.getElementById("cfg-radius").value = state.company.radiusMeters;
  document.getElementById("cfg-qr").value = state.company.qrCode;
  document.getElementById("cfg-req-selfie").checked = Boolean(state.company.requireSelfie);
}

async function resetDeviceLock(uid) {
  const off = state.officers.find((o) => o.id === uid);
  if (off) off.deviceId = null;
  if (state.mode === "cloud") {
    await supabaseFetch(`/rest/v1/profiles?id=eq.${uid}`, { method: "PATCH", body: JSON.stringify({ device_id: null }) });
  }
  saveState();
  renderAdmin();
  toast("Device lock cleared!");
}

async function reviewLeave(id, status) {
  const lv = state.leaves.find((l) => l.id === id);
  if (lv) lv.status = status;
  if (state.mode === "cloud") {
    await supabaseFetch(`/rest/v1/leave_requests?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
  }
  saveState();
  renderAdmin();
  toast(`Leave ${status}`);
}

function openAddOfficerModal() {
  openModal("Add Officer", `
    <div class="field"><label>Full Name</label><div class="input-box"><input id="ao-name" type="text" placeholder="Officer Name" /></div></div>
    <div class="field"><label>Email</label><div class="input-box"><input id="ao-email" type="email" placeholder="officer8@deamline.com" /></div></div>
    <div class="field"><label>Password (min 8 chars)</label><div class="input-box"><input id="ao-pass" type="text" value="12345678" /></div></div>
    <div class="field"><label>Designation</label><div class="input-box"><input id="ao-desig" type="text" value="Field Officer" /></div></div>
    <button class="btn-primary" onclick="addOfficer()">Create Officer Account</button>
  `);
}

async function addOfficer() {
  const name = document.getElementById("ao-name").value.trim();
  const email = document.getElementById("ao-email").value.trim().toLowerCase();
  const pass = document.getElementById("ao-pass").value;
  const designation = document.getElementById("ao-desig").value.trim() || "Officer";
  if (!name || !email || pass.length < 8) return toast("Enter valid name, email & 8+ char password");

  if (state.mode === "cloud") {
    try {
      const auth = await supabaseFetch("/auth/v1/signup", {
        method: "POST",
        body: JSON.stringify({ email, password: pass, data: { full_name: name } })
      });
      if (auth.user && auth.user.id) {
        await supabaseFetch("/rest/v1/profiles", {
          method: "POST",
          body: JSON.stringify({
            id: auth.user.id, company_id: state.sessionUser.companyId,
            full_name: name, email, designation, role: "officer"
          })
        });
      }
    } catch (e) {
      return toast(e.message);
    }
  }

  state.officers.push({ id: "off-" + Date.now(), name, email, pass, role: "officer", designation, deviceId: null, cl: 12, sl: 7, pl: 15 });
  saveState();
  closeModal();
  renderAdmin();
  toast("Officer added!");
}

async function setCurrentGpsAsOffice() {
  const loc = await getLocation();
  if (!loc) return toast("Could not get GPS location");
  state.company.officeLat = loc.lat;
  state.company.officeLng = loc.lng;
  saveState();
  toast(`Office GPS set (${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)})`);
}

async function saveCompanyRules() {
  state.company.shiftStart = document.getElementById("cfg-start").value;
  state.company.graceMinutes = Number(document.getElementById("cfg-grace").value || 15);
  state.company.radiusMeters = Number(document.getElementById("cfg-radius").value || 150);
  state.company.qrCode = document.getElementById("cfg-qr").value.trim() || "DEAMLINE-HQ-01";
  state.company.requireSelfie = document.getElementById("cfg-req-selfie").checked;
  if (state.mode === "cloud") {
    await supabaseFetch(`/rest/v1/companies?id=eq.${state.sessionUser.companyId}`, {
      method: "PATCH",
      body: JSON.stringify({
        shift_start: state.company.shiftStart,
        grace_minutes: state.company.graceMinutes,
        require_selfie: state.company.requireSelfie,
        qr_secret: state.company.qrCode
      })
    });
  }
  saveState();
  toast("Office rules saved!");
}

/* Admin Manual Attendance & Force Check-Out */
function openManualAttendanceModal() {
  const empOptions = state.officers.filter((o) => o.role !== "admin").map((o) =>
    `<option value="${o.id}">${o.empId || "EMP"} — ${o.name}</option>`
  ).join("");
  openModal("Mark Employee Attendance (Admin)", `
    <div class="field"><label>Select Employee</label><div class="input-box"><select id="ma-emp">${empOptions}</select></div></div>
    <div class="field"><label>Date</label><div class="input-box"><input id="ma-date" type="date" value="${todayStr()}" /></div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
      <div class="field"><label>Check-In Time</label><div class="input-box"><input id="ma-in" type="time" value="09:30" /></div></div>
      <div class="field"><label>Check-Out Time (Optional)</label><div class="input-box"><input id="ma-out" type="time" value="18:30" /></div></div>
    </div>
    <div class="field"><label>Activity</label><div class="input-box"><select id="ma-act"><option value="Work">Work</option><option value="Field Visit">Field Visit</option><option value="Training">Training</option></select></div></div>
    <button class="btn-primary" onclick="submitManualAttendance()">Save Attendance</button>
  `);
}

async function submitManualAttendance() {
  const userId = document.getElementById("ma-emp").value;
  const date = document.getElementById("ma-date").value;
  const inTime = document.getElementById("ma-in").value;
  const outTime = document.getElementById("ma-out").value;
  const activity = document.getElementById("ma-act").value;
  if (!userId || !date || !inTime) return toast("Select employee, date & check-in time");

  const checkInAt = new Date(`${date}T${inTime}:00`).toISOString();
  const checkOutAt = outTime ? new Date(`${date}T${outTime}:00`).toISOString() : null;

  const newSes = {
    id: "ses-" + Date.now(),
    userId, date, activity, checkInAt, checkOutAt,
    distance: 0, outOfRadius: false, isLate: false, method: "GPS", selfie: null
  };

  if (state.mode === "cloud") {
    try {
      const inserted = await supabaseFetch("/rest/v1/attendance_sessions", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          company_id: state.sessionUser.companyId,
          user_id: userId,
          session_date: date,
          activity_type: activity,
          check_in_at: checkInAt,
          check_out_at: checkOutAt,
          distance_meters: 0,
          out_of_radius: false,
          is_late: false,
          check_in_method: "GPS",
          exception_status: "approved"
        })
      });
      if (inserted[0]) newSes.id = inserted[0].id;
    } catch (e) {
      return toast("Cloud save failed: " + e.message);
    }
  }

  state.sessions.unshift(newSes);
  saveState();
  closeModal();
  renderAll();
  toast("Manual attendance marked!");
}

async function adminForceCheckOut(sessionId) {
  const s = state.sessions.find((x) => x.id === sessionId);
  if (!s) return;
  const nowIso = new Date().toISOString();
  s.checkOutAt = nowIso;
  saveState();
  renderAll();
  if (state.mode === "cloud") {
    try {
      await supabaseFetch(`/rest/v1/attendance_sessions?id=eq.${sessionId}`, {
        method: "PATCH",
        body: JSON.stringify({ check_out_at: nowIso })
      });
    } catch (e) {
      console.warn("Cloud force check out notice:", e);
    }
  }
  toast("Checked out by Admin!");
}

async function adminDeleteSession(sessionId) {
  if (!confirm("Are you sure you want to delete this attendance record?")) return;
  state.sessions = state.sessions.filter((s) => s.id !== sessionId);
  saveState();
  closeModal();
  renderAll();
  if (state.mode === "cloud") {
    try {
      await supabaseFetch(`/rest/v1/attendance_sessions?id=eq.${sessionId}`, { method: "DELETE" });
    } catch (e) {
      console.warn("Cloud delete session notice:", e);
    }
  }
  toast("Session deleted successfully");
}

/* =========================================================
   Admin Modals: Edit & Delete Capabilities & Photo Preview
   ========================================================= */

function openPhotoModal(imgSrc, title) {
  if (!imgSrc) return toast("No photo available");
  openModal(`📸 Selfie — ${title || "Employee"}`, `
    <div style="text-align:center;padding:10px 0;">
      <div style="max-height:60vh;overflow:hidden;border-radius:12px;margin-bottom:14px;box-shadow:0 4px 14px rgba(0,0,0,0.15);background:#0f172a;display:inline-block;">
        <img src="${imgSrc}" alt="Selfie" style="max-width:100%;max-height:55vh;object-fit:contain;display:block;margin:0 auto;" />
      </div>
      <div style="display:flex;justify-content:center;gap:10px;margin-top:6px;">
        <a href="${imgSrc}" download="selfie-${Date.now()}.jpg" class="btn-primary btn-sm" style="text-decoration:none;display:inline-flex;align-items:center;gap:4px;">⬇ Download Photo</a>
        <button class="btn-outline btn-sm" onclick="closeModal()">Close</button>
      </div>
    </div>
  `);
}

function fmtTime24(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  } catch (e) {
    return "";
  }
}

function parseDateTimeToIso(dateStr, timeStr) {
  if (!dateStr) return new Date().toISOString();
  if (!timeStr) return new Date(dateStr + "T00:00:00").toISOString();
  const parts = timeStr.split(":").map(Number);
  const d = new Date(dateStr + "T00:00:00");
  d.setHours(parts[0] || 0, parts[1] || 0, 0, 0);
  return d.toISOString();
}

function openEditSessionModal(sessionId) {
  const s = state.sessions.find((x) => x.id === sessionId);
  if (!s) return toast("Session not found");
  const emp = state.officers.find((o) => o.id === s.userId);
  const empName = emp ? emp.name : (s.userId || "Employee");
  const empId = emp && emp.empId ? emp.empId : "";
  const inTime = fmtTime24(s.checkInAt);
  const outTime = fmtTime24(s.checkOutAt);

  openModal(`✏️ Edit Attendance — ${empName} (${empId})`, `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field">
          <label>Attendance Date</label>
          <div class="input-box"><input id="es-date" type="date" value="${s.date}" /></div>
        </div>
        <div class="field">
          <label>Activity</label>
          <div class="input-box">
            <select id="es-activity">
              ${["General", "Shift", "Meeting", "Site Visit", "Overtime", "WFH"].map((a) => `<option value="${a}" ${s.activity === a ? "selected" : ""}>${a}</option>`).join("")}
            </select>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field">
          <label>Check-In Time</label>
          <div class="input-box"><input id="es-in-time" type="time" value="${inTime}" /></div>
        </div>
        <div class="field">
          <label>Check-Out Time (Optional)</label>
          <div class="input-box"><input id="es-out-time" type="time" value="${outTime}" /></div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field">
          <label>Check-In Method</label>
          <div class="input-box">
            <select id="es-method">
              ${["GPS", "Selfie", "QR Code", "Manual", "No GPS"].map((m) => `<option value="${m}" ${s.method === m ? "selected" : ""}>${m}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="field">
          <label>Distance / Office Location Status</label>
          <div class="input-box">
            <select id="es-location-status">
              <option value="in-office" ${!s.outOfRadius ? "selected" : ""}>🟢 Mark In Office (Reset distance to 0m)</option>
              <option value="keep-outside" ${s.outOfRadius ? "selected" : ""}>🟠 Outside Office (${s.distance || 0}m)</option>
              <option value="no-gps">⚪ Clear GPS (No GPS stamp)</option>
            </select>
          </div>
        </div>
      </div>

      <div style="display:flex;gap:16px;align-items:center;background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;">
          <input id="es-late" type="checkbox" ${s.isLate ? "checked" : ""} />
          Mark as Late arrival
        </label>
        ${s.selfie ? `
          <button type="button" class="btn-sm btn-outline" style="margin-left:auto;" onclick="openPhotoModal('${s.selfie}', '${empName.replace(/'/g, "\\'")}')">
            📷 View Selfie
          </button>
        ` : ""}
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
        <button type="button" class="btn-outline btn-sm" style="color:var(--danger);border-color:#fca5a5;" onclick="adminDeleteSession('${s.id}')">
          🗑️ Delete Entry
        </button>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn-outline btn-sm" onclick="closeModal()">Cancel</button>
          <button type="button" class="btn-primary btn-sm" onclick="saveEditedSession('${s.id}')">💾 Save Changes</button>
        </div>
      </div>
    </div>
  `);
}

async function saveEditedSession(sessionId) {
  const s = state.sessions.find((x) => x.id === sessionId);
  if (!s) return toast("Session not found");

  const newDate = document.getElementById("es-date").value || s.date;
  const inTime = document.getElementById("es-in-time").value;
  const outTime = document.getElementById("es-out-time").value;
  const activity = document.getElementById("es-activity").value;
  const method = document.getElementById("es-method").value;
  const locStatus = document.getElementById("es-location-status").value;
  const isLate = document.getElementById("es-late").checked;

  s.date = newDate;
  s.activity = activity;
  s.method = method;
  s.isLate = isLate;

  if (inTime) {
    s.checkInAt = parseDateTimeToIso(newDate, inTime);
  }
  if (outTime) {
    s.checkOutAt = parseDateTimeToIso(newDate, outTime);
  } else if (outTime === "") {
    s.checkOutAt = null;
  }

  if (locStatus === "in-office") {
    s.distance = 0;
    s.outOfRadius = false;
    // Set coordinates to office location if coordinates were out of range
    if (state.company && state.company.officeLat) {
      s.lat = state.company.officeLat;
      s.lng = state.company.officeLng;
    }
  } else if (locStatus === "no-gps") {
    s.lat = null;
    s.lng = null;
    s.distance = 0;
    s.outOfRadius = false;
    s.method = "No GPS";
  } else if (locStatus === "keep-outside") {
    s.outOfRadius = true;
    if (!s.distance || s.distance === 0) s.distance = 900;
  }

  saveState();
  closeModal();
  renderAll();

  if (state.mode === "cloud") {
    try {
      await supabaseFetch(`/rest/v1/attendance_sessions?id=eq.${sessionId}`, {
        method: "PATCH",
        body: JSON.stringify({
          date: s.date,
          activity: s.activity,
          method: s.method,
          is_late: s.isLate,
          check_in_at: s.checkInAt,
          check_out_at: s.checkOutAt,
          distance_meters: s.distance,
          out_of_radius: s.outOfRadius,
          lat: s.lat,
          lng: s.lng
        })
      });
    } catch (e) {
      console.warn("Cloud session update notice:", e);
    }
  }

  toast("Session updated successfully!");
}

function openEditEmployeeModal(uid) {
  const o = state.officers.find((x) => x.id === uid);
  if (!o) return toast("Employee not found");

  openModal(`✏️ Edit Employee — ${o.name}`, `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field">
          <label>Employee ID</label>
          <div class="input-box"><input id="ee-empid" type="text" value="${o.empId || ""}" ${o.empId === "ADMIN" ? "readonly" : ""} /></div>
        </div>
        <div class="field">
          <label>Full Name</label>
          <div class="input-box"><input id="ee-name" type="text" value="${o.name || ""}" /></div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field">
          <label>Email</label>
          <div class="input-box"><input id="ee-email" type="email" value="${o.email || ""}" /></div>
        </div>
        <div class="field">
          <label>Phone Number</label>
          <div class="input-box"><input id="ee-phone" type="tel" value="${o.phone || ""}" /></div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field">
          <label>Designation</label>
          <div class="input-box"><input id="ee-desig" type="text" value="${o.designation || "Officer"}" /></div>
        </div>
        <div class="field">
          <label>Role</label>
          <div class="input-box">
            <select id="ee-role" ${o.empId === "ADMIN" ? "disabled" : ""}>
              <option value="officer" ${o.role === "officer" ? "selected" : ""}>Employee (Officer)</option>
              <option value="admin" ${o.role === "admin" ? "selected" : ""}>Admin</option>
            </select>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field">
          <label>Blood Group</label>
          <div class="input-box"><input id="ee-blood" type="text" value="${o.blood || "O+"}" /></div>
        </div>
        <div class="field">
          <label>Password</label>
          <div class="input-box"><input id="ee-pass" type="text" value="${o.pass || "12345678"}" /></div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
        ${o.empId !== "ADMIN" ? `
          <button type="button" class="btn-outline btn-sm" style="color:var(--danger);border-color:#fca5a5;" onclick="adminDeleteEmployee('${uid}')">
            🗑️ Delete Employee
          </button>
        ` : `<div></div>`}
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn-outline btn-sm" onclick="closeModal()">Cancel</button>
          <button type="button" class="btn-primary btn-sm" onclick="saveEditedEmployee('${uid}')">💾 Save Details</button>
        </div>
      </div>
    </div>
  `);
}

async function saveEditedEmployee(uid) {
  const o = state.officers.find((x) => x.id === uid);
  if (!o) return toast("Employee not found");

  const name = document.getElementById("ee-name").value.trim();
  const email = document.getElementById("ee-email").value.trim().toLowerCase();
  const phone = document.getElementById("ee-phone").value.trim();
  const desig = document.getElementById("ee-desig").value.trim();
  const blood = document.getElementById("ee-blood").value.trim();
  const pass = document.getElementById("ee-pass").value.trim();
  const roleEl = document.getElementById("ee-role");
  const role = roleEl ? roleEl.value : o.role;
  const empIdEl = document.getElementById("ee-empid");
  const empId = empIdEl ? empIdEl.value.trim().toUpperCase() : o.empId;

  if (!name || !email) return toast("Name and email are required");

  o.name = name;
  o.email = email;
  o.phone = phone;
  o.designation = desig;
  o.blood = blood;
  if (pass) o.pass = pass;
  if (empId) o.empId = empId;
  if (role) o.role = role;

  if (state.sessionUser && state.sessionUser.id === uid) {
    state.sessionUser.name = name;
    state.sessionUser.email = email;
    state.sessionUser.phone = phone;
    state.sessionUser.designation = desig;
  }

  saveState();
  closeModal();
  renderAll();

  if (state.mode === "cloud") {
    try {
      await supabaseFetch(`/rest/v1/profiles?id=eq.${uid}`, {
        method: "PATCH",
        body: JSON.stringify({
          full_name: name,
          email: email,
          phone: phone,
          designation: desig,
          blood_group: blood,
          role: role,
          employee_code: empId
        })
      });
    } catch (e) {
      console.warn("Cloud employee update notice:", e);
    }
  }

  toast("Employee updated successfully!");
}

async function adminDeleteEmployee(uid) {
  const o = state.officers.find((x) => x.id === uid);
  if (!o) return toast("Employee not found");
  if (o.empId === "ADMIN" || (o.role === "admin" && state.officers.filter((x) => x.role === "admin").length <= 1)) {
    return toast("Cannot delete the primary Administrator account!");
  }

  if (!confirm(`Are you sure you want to delete employee "${o.name}" (${o.empId})? All their sessions will remain in history.`)) return;

  state.officers = state.officers.filter((x) => x.id !== uid);
  saveState();
  closeModal();
  renderAll();

  if (state.mode === "cloud") {
    try {
      await supabaseFetch(`/rest/v1/profiles?id=eq.${uid}`, { method: "DELETE" });
    } catch (e) {
      console.warn("Cloud delete employee notice:", e);
    }
  }

  toast(`Employee "${o.name}" deleted`);
}

function adminEditLeaveStatus(leaveId, newStatus) {
  const l = state.leaves.find((x) => x.id === leaveId);
  if (!l) return;
  l.status = newStatus;
  saveState();
  renderAll();
  if (state.mode === "cloud") {
    supabaseFetch(`/rest/v1/leaves?id=eq.${leaveId}`, {
      method: "PATCH",
      body: JSON.stringify({ status: newStatus })
    }).catch((e) => console.warn("Cloud leave notice:", e));
  }
  toast(`Leave marked as ${newStatus}`);
}

function adminDeleteLeave(leaveId) {
  if (!confirm("Are you sure you want to delete this leave record?")) return;
  state.leaves = state.leaves.filter((x) => x.id !== leaveId);
  saveState();
  renderAll();
  if (state.mode === "cloud") {
    supabaseFetch(`/rest/v1/leaves?id=eq.${leaveId}`, { method: "DELETE" }).catch((e) => console.warn("Cloud delete leave notice:", e));
  }
  toast("Leave record deleted");
}

function openEditBranchModal(bid) {
  const b = (state.branches || []).find((x) => x.id === bid);
  if (!b) return toast("Location not found");

  openModal(`✏️ Edit Location — ${b.name}`, `
    <div class="field"><label>Branch / Site Name</label><div class="input-box"><input id="ebr-name" type="text" value="${b.name}" /></div></div>
    <div class="field"><label>Address</label><div class="input-box"><input id="ebr-addr" type="text" value="${b.address || ""}" /></div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
      <div class="field"><label>Latitude</label><div class="input-box"><input id="ebr-lat" type="number" step="any" value="${b.lat}" /></div></div>
      <div class="field"><label>Longitude</label><div class="input-box"><input id="ebr-lng" type="number" step="any" value="${b.lng}" /></div></div>
    </div>
    <div class="field"><label>Geofence Radius (meters)</label><div class="input-box"><input id="ebr-rad" type="number" value="${b.radius}" /></div></div>
    <div class="field"><label><input id="ebr-selfie" type="checkbox" ${b.selfie ? "checked" : ""} /> Require Selfie for check-in</label></div>
    <div style="display:flex;justify-content:space-between;margin-top:14px;">
      <button class="btn-outline btn-sm" style="color:var(--danger);" onclick="deleteBranch('${b.id}')">🗑️ Delete Location</button>
      <div style="display:flex;gap:8px;">
        <button class="btn-outline btn-sm" onclick="closeModal()">Cancel</button>
        <button class="btn-primary btn-sm" onclick="saveEditedBranch('${b.id}')">Save Changes</button>
      </div>
    </div>
  `);
}

function saveEditedBranch(bid) {
  const b = (state.branches || []).find((x) => x.id === bid);
  if (!b) return;
  b.name = document.getElementById("ebr-name").value.trim() || b.name;
  b.address = document.getElementById("ebr-addr").value.trim();
  b.lat = Number(document.getElementById("ebr-lat").value || b.lat);
  b.lng = Number(document.getElementById("ebr-lng").value || b.lng);
  b.radius = Number(document.getElementById("ebr-rad").value || b.radius);
  b.selfie = document.getElementById("ebr-selfie").checked;

  saveState();
  closeModal();
  renderAll();
  toast("Location updated!");
}

function openAddHolidayModal() {
  openModal("➕ Add Public Holiday", `
    <div class="field"><label>Holiday Name</label><div class="input-box"><input id="nh-name" type="text" placeholder="e.g. Independence Day" /></div></div>
    <div class="field"><label>Holiday Date</label><div class="input-box"><input id="nh-date" type="date" value="${todayStr()}" /></div></div>
    <button class="btn-primary" onclick="submitAddHoliday()">Save Holiday</button>
  `);
}

function submitAddHoliday() {
  const name = document.getElementById("nh-name").value.trim();
  const date = document.getElementById("nh-date").value;
  if (!name || !date) return toast("Enter name and date");
  if (!state.holidays) state.holidays = [];
  state.holidays.push({ name, date });
  state.holidays.sort((a, b) => a.date.localeCompare(b.date));
  saveState();
  closeModal();
  renderAll();
  toast("Holiday added!");
}

function openEditHolidayModal(idx) {
  const h = state.holidays[idx];
  if (!h) return;
  openModal("✏️ Edit Holiday", `
    <div class="field"><label>Holiday Name</label><div class="input-box"><input id="eh-name" type="text" value="${h.name}" /></div></div>
    <div class="field"><label>Holiday Date</label><div class="input-box"><input id="eh-date" type="date" value="${h.date}" /></div></div>
    <div style="display:flex;justify-content:space-between;margin-top:14px;">
      <button class="btn-outline btn-sm" style="color:var(--danger);" onclick="deleteHoliday(${idx})">🗑️ Delete</button>
      <div style="display:flex;gap:8px;">
        <button class="btn-outline btn-sm" onclick="closeModal()">Cancel</button>
        <button class="btn-primary btn-sm" onclick="saveEditedHoliday(${idx})">Save Changes</button>
      </div>
    </div>
  `);
}

function saveEditedHoliday(idx) {
  const h = state.holidays[idx];
  if (!h) return;
  const name = document.getElementById("eh-name").value.trim();
  const date = document.getElementById("eh-date").value;
  if (!name || !date) return toast("Enter name and date");
  h.name = name;
  h.date = date;
  state.holidays.sort((a, b) => a.date.localeCompare(b.date));
  saveState();
  closeModal();
  renderAll();
  toast("Holiday updated!");
}

function deleteHoliday(idx) {
  if (!confirm("Are you sure you want to delete this holiday?")) return;
  state.holidays.splice(idx, 1);
  saveState();
  closeModal();
  renderAll();
  toast("Holiday removed");
}

function adminDeleteWfh(id) {
  if (!confirm("Delete this WFH request?")) return;
  state.wfhRequests = (state.wfhRequests || []).filter((w) => w.id !== id);
  saveState();
  renderAll();
  toast("WFH request deleted");
}

function adminEditWfhStatus(id, status) {
  const w = (state.wfhRequests || []).find((x) => x.id === id);
  if (w) w.status = status;
  saveState();
  renderAll();
  toast(`WFH marked as ${status}`);
}

function adminDeleteJoinRequest(id) {
  if (!confirm("Delete this join request?")) return;
  state.joinRequests = (state.joinRequests || []).filter((j) => j.id !== id);
  saveState();
  renderAll();
  toast("Join request removed");
}

async function toggleEmployeeLocationMust(uid) {
  const o = state.officers.find((x) => x.id === uid);
  if (!o) return;
  o.locRequired = o.locRequired === false ? true : false;
  if (state.sessionUser && state.sessionUser.id === uid) {
    state.sessionUser.locRequired = o.locRequired;
  }
  if (state.mode === "cloud") {
    try {
      await supabaseFetch(`/rest/v1/profiles?id=eq.${uid}`, {
        method: "PATCH",
        body: JSON.stringify({ loc_required: o.locRequired })
      });
    } catch (e) {
      return toast("Cloud update failed: " + e.message);
    }
  }
  saveState();
  renderAll();
  toast(`${o.name}: Location Must is now ${o.locRequired ? "ON" : "OFF"}`);
}

function openEditQuotaModal(uid) {
  const o = state.officers.find((x) => x.id === uid);
  if (!o) return;
  openModal(`Edit Leave Quotas — ${o.name}`, `
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
      <div class="field"><label>CL</label><div class="input-box"><input id="eq-cl" type="number" value="${o.cl}" /></div></div>
      <div class="field"><label>SL</label><div class="input-box"><input id="eq-sl" type="number" value="${o.sl}" /></div></div>
      <div class="field"><label>PL</label><div class="input-box"><input id="eq-pl" type="number" value="${o.pl}" /></div></div>
    </div>
    <button class="btn-primary" onclick="saveEmployeeQuotas('${uid}')">Save Quotas</button>
  `);
}

async function saveEmployeeQuotas(uid) {
  const cl = Number(document.getElementById("eq-cl").value || 0);
  const sl = Number(document.getElementById("eq-sl").value || 0);
  const pl = Number(document.getElementById("eq-pl").value || 0);
  const o = state.officers.find((x) => x.id === uid);
  if (o) { o.cl = cl; o.sl = sl; o.pl = pl; }
  if (state.mode === "cloud") {
    await supabaseFetch(`/rest/v1/profiles?id=eq.${uid}`, { method: "PATCH", body: JSON.stringify({ cl_balance: cl, sl_balance: sl, pl_balance: pl }) });
  }
  saveState();
  closeModal();
  renderAll();
  toast("Leave quotas updated!");
}

function openAddBranchModal() {
  openModal("Add Branch / Location", `
    <div class="field"><label>Branch Name</label><div class="input-box"><input id="br-name" type="text" placeholder="Branch / Site Name" /></div></div>
    <div class="field"><label>Address</label><div class="input-box"><input id="br-addr" type="text" placeholder="Address" /></div></div>
    <div class="field"><label>Geofence Radius (m)</label><div class="input-box"><input id="br-rad" type="number" value="150" /></div></div>
    <div class="field"><label><input id="br-selfie" type="checkbox" /> Require Selfie</label></div>
    <button class="btn-primary" onclick="addBranch()">Save Location (Using Current GPS)</button>
  `);
}

async function addBranch() {
  const name = document.getElementById("br-name").value.trim() || "New Site";
  const address = document.getElementById("br-addr").value.trim();
  const radius = Number(document.getElementById("br-rad").value || 150);
  const selfie = document.getElementById("br-selfie").checked;
  const loc = await getLocation();
  const lat = loc ? loc.lat : state.company.officeLat;
  const lng = loc ? loc.lng : state.company.officeLng;
  if (!state.branches) state.branches = [];
  state.branches.push({ id: "br-" + Date.now(), name, address, lat, lng, radius, selfie });
  saveState();
  closeModal();
  renderAll();
  toast("Location added!");
}

function deleteBranch(id) {
  state.branches = (state.branches || []).filter((b) => b.id !== id);
  saveState();
  renderAll();
  toast("Location removed");
}

function copyJoinLink() {
  const msg = `Join Dreamline Production Attendance App:\nhttps://dreamline-production-app.netlify.app/\n\nOpen in Chrome -> Menu (⋮) -> Install App. Sign in with your Employee ID (e.g. DLP-A001) or Email.`;
  navigator.clipboard.writeText(msg).then(() => toast("Invite message copied!")).catch(() => toast("Copy: https://dreamline-production-app.netlify.app/"));
}

function renderReportTab(tab) {
  const slot = document.getElementById("d-report-slot");
  if (!slot) return;
  const empOnly = state.officers.filter((o) => o.role !== "admin");
  if (tab === "daily") {
    const dt = todayStr();
    const rows = state.sessions.filter((s) => s.date === dt);
    slot.innerHTML = `<div class="d-card"><table class="d-table"><thead><tr><th>Date</th><th>Employee</th><th>In</th><th>Out</th><th>Method</th><th>Status</th></tr></thead><tbody>${rows.length === 0 ? `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:24px;">No entries for ${dt}</td></tr>` : rows.map((s) => { const e = state.officers.find((o) => o.id === s.userId); return `<tr><td>${s.date}</td><td><strong>${e ? e.name : s.userId}</strong></td><td>${fmtTime(s.checkInAt)}</td><td>${s.checkOutAt ? fmtTime(s.checkOutAt) : "Active"}</td><td>${s.method}</td><td>${s.isLate ? "Late" : "Present"}</td></tr>`; }).join("")}</tbody></table></div>`;
  } else if (tab === "monthly") {
    slot.innerHTML = `<div class="d-card"><table class="d-table"><thead><tr><th>Employee ID</th><th>Name</th><th>Present Days</th><th>Late Marks</th><th>CL / SL / PL</th></tr></thead><tbody>${empOnly.map((o) => { const myS = state.sessions.filter((s) => s.userId === o.id); return `<tr><td><span class="pill pill-orange">${o.empId}</span></td><td><strong>${o.name}</strong></td><td>${new Set(myS.map((s) => s.date)).size}</td><td>${myS.filter((s) => s.isLate).length}</td><td>${o.cl} / ${o.sl} / ${o.pl}</td></tr>`; }).join("")}</tbody></table></div>`;
  } else if (tab === "employee") {
    const opts = empOnly.map((o) => `<option value="${o.id}">${o.empId} — ${o.name}</option>`).join("");
    slot.innerHTML = `<div class="field" style="max-width:320px;"><label>Select Employee</label><div class="input-box"><select id="rep-emp-sel" onchange="renderEmpReportBody()">${opts}</select></div></div><div id="rep-emp-body"></div>`;
    renderEmpReportBody();
  }
}

function renderEmpReportBody() {
  const sel = document.getElementById("rep-emp-sel");
  const body = document.getElementById("rep-emp-body");
  if (!sel || !body) return;
  const uid = sel.value;
  const myS = state.sessions.filter((s) => s.userId === uid);
  body.innerHTML = `<div class="d-card"><table class="d-table"><thead><tr><th>Date</th><th>Activity</th><th>In</th><th>Out</th><th>Method</th></tr></thead><tbody>${myS.length === 0 ? `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:20px;">No records</td></tr>` : myS.map((s) => `<tr><td>${s.date}</td><td>${s.activity}</td><td>${fmtTime(s.checkInAt)}</td><td>${s.checkOutAt ? fmtTime(s.checkOutAt) : "Active"}</td><td>${s.method}</td></tr>`).join("")}</tbody></table></div>`;
}

/* Join Requests, WFH, Departments, Rotating QR */
function openJoinRequestModal() {
  openModal("Request to Join Dreamline Production", `
    <div class="field"><label>Full Name <span class="req">*</span></label><div class="input-box"><input id="jr-name" type="text" placeholder="Your Full Name" /></div></div>
    <div class="field"><label>Email <span class="req">*</span></label><div class="input-box"><input id="jr-email" type="email" placeholder="you@gmail.com" /></div></div>
    <div class="field"><label>Phone <span class="req">*</span></label><div class="input-box"><input id="jr-phone" type="tel" placeholder="+91 98..." /></div></div>
    <button class="btn-primary" onclick="submitJoinRequest()">Submit Join Request</button>
  `);
}

function submitJoinRequest() {
  const name = document.getElementById("jr-name").value.trim();
  const email = document.getElementById("jr-email").value.trim().toLowerCase();
  const phone = document.getElementById("jr-phone").value.trim();
  if (!name || !email) return toast("Enter name and email");
  if (!state.joinRequests) state.joinRequests = [];
  state.joinRequests.unshift({ id: "jr-" + Date.now(), name, email, phone, status: "pending", date: todayStr() });
  saveState();
  closeModal();
  toast("Join request sent to Admin!");
}

function reviewJoinRequest(id, status) {
  const j = (state.joinRequests || []).find((x) => x.id === id);
  if (!j) return;
  j.status = status;
  if (status === "approved") {
    const nextNum = String(state.officers.length + 1).padStart(3, "0");
    state.officers.push({ id: "emp-" + Date.now(), empId: `DLP-A${nextNum}`, name: j.name, email: j.email, phone: j.phone, blood: "O+", pass: "12345678", role: "officer", designation: "Employee", deviceId: null, cl: 12, sl: 7, pl: 15 });
  }
  saveState();
  renderAll();
  toast(`Join request ${status}`);
}

function reviewWfh(id, status) {
  const w = (state.wfhRequests || []).find((x) => x.id === id);
  if (w) w.status = status;
  saveState();
  renderAll();
  toast(`WFH ${status}`);
}

function addDept() {
  const v = document.getElementById("new-dept").value.trim();
  if (!v) return;
  if (!state.departments) state.departments = [];
  state.departments.push(v);
  saveState();
  renderDesktopAdmin();
}
function removeDept(v) {
  state.departments = (state.departments || []).filter((d) => d !== v);
  saveState();
  renderDesktopAdmin();
}
function addDesig() {
  const v = document.getElementById("new-desig").value.trim();
  if (!v) return;
  if (!state.designations) state.designations = [];
  state.designations.push(v);
  saveState();
  renderDesktopAdmin();
}
function removeDesig(v) {
  state.designations = (state.designations || []).filter((d) => d !== v);
  saveState();
  renderDesktopAdmin();
}

function openRotatingQrDisplay() {
  let sec = 15;
  const genCode = () => `${state.company.qrCode}-${Math.floor(Date.now() / 15000).toString(36).toUpperCase()}`;
  openModal("Live Rotating Office QR (Anti-Proxy)", `
    <div style="text-align:center;padding:12px;">
      <div style="font-size:13px;color:var(--muted);margin-bottom:10px;">Refreshes every 15 seconds so screenshots cannot be shared remotely.</div>
      <div id="rot-qr-box" style="display:inline-block;padding:18px 26px;border:3px solid #002677;border-radius:14px;background:#f8fafc;font-family:monospace;font-size:22px;font-weight:800;color:#002677;letter-spacing:1.5px;">${genCode()}</div>
      <div id="rot-qr-timer" style="margin-top:10px;font-size:13px;font-weight:700;color:#059669;">Next refresh in 15s</div>
    </div>
  `);
  clearInterval(window.__rotQrTimer);
  window.__rotQrTimer = setInterval(() => {
    const box = document.getElementById("rot-qr-box");
    const tmr = document.getElementById("rot-qr-timer");
    if (!box || !tmr) return clearInterval(window.__rotQrTimer);
    sec--;
    if (sec <= 0) {
      sec = 15;
      box.textContent = genCode();
    }
    tmr.textContent = `Next refresh in ${sec}s`;
  }, 1000);
}
/* Exports */
function exportCsvRows(filename, rows) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  if (window.AndroidBridge && AndroidBridge.exportFile) {
    AndroidBridge.exportFile(filename, "text/csv", csv);
    return toast("Exported " + filename);
  }
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

function exportMyCsv() {
  const mine = state.sessions.filter((s) => s.userId === state.sessionUser.id);
  const rows = [["Date", "Activity", "Check In", "Check Out", "Method", "Distance(m)", "Late", "Outside"]];
  mine.forEach((s) => rows.push([s.date, s.activity, fmtTime(s.checkInAt), s.checkOutAt ? fmtTime(s.checkOutAt) : "Active", s.method, s.distance || 0, s.isLate ? "Yes" : "No", s.outOfRadius ? "Yes" : "No"]));
  exportCsvRows("my-attendance.csv", rows);
}

function exportTeamCsv() {
  const rows = [["Officer", "Email", "Date", "Activity", "Check In", "Check Out", "Method", "Distance(m)", "Late", "Outside"]];
  state.sessions.forEach((s) => {
    const emp = state.officers.find((o) => o.id === s.userId);
    rows.push([emp ? emp.name : s.userId, emp ? emp.email : "", s.date, s.activity, fmtTime(s.checkInAt), s.checkOutAt ? fmtTime(s.checkOutAt) : "Active", s.method, s.distance || 0, s.isLate ? "Yes" : "No", s.outOfRadius ? "Yes" : "No"]);
  });
  exportCsvRows("deamline-muster-roll.csv", rows);
}

function printMusterRoll() {
  window.print();
}

/* Change Password & Email (Verifies Old Password First) */
function openChangePassword() {
  const isAdm = state.sessionUser && state.sessionUser.role === "admin";
  openModal(isAdm ? "Account Security (Password & Email)" : "Change Your Password", `
    <p style="font-size:12px;color:var(--muted);margin-top:0;">Current Email: <strong>${state.sessionUser.email}</strong>. Verify your current password to update.</p>
    <div class="field"><label>Current Password <span class="req">*</span></label><div class="input-box"><input id="cp-old" type="password" placeholder="Enter current password" /></div></div>
    <hr style="border:none;border-top:1px solid var(--border);margin:14px 0;" />
    ${isAdm ? `<div class="field"><label>New Email (Optional — leave blank to keep same)</label><div class="input-box"><input id="cp-new-email" type="email" placeholder="new-admin@dreamlineproduction.com" /></div></div>` : `<input id="cp-new-email" type="hidden" value="" />`}
    <div class="field"><label>New Password (min 8 chars) <span class="req">*</span></label><div class="input-box"><input id="cp-new" type="password" placeholder="Enter new password" /></div></div>
    <div class="field"><label>Confirm New Password <span class="req">*</span></label><div class="input-box"><input id="cp-confirm" type="password" placeholder="Re-enter new password" /></div></div>
    <button class="btn-primary" onclick="submitChangePassword()">Verify &amp; Update</button>
  `);
}

async function submitChangePassword() {
  const oldPass = document.getElementById("cp-old").value;
  const newEmail = document.getElementById("cp-new-email").value.trim().toLowerCase();
  const newPass = document.getElementById("cp-new").value;
  const confirmPass = document.getElementById("cp-confirm").value;

  if (!oldPass) return toast("Enter current password to verify");
  if (!newEmail && !newPass) return toast("Enter a new email or new password");
  if (newPass && newPass.length < 8) return toast("New password must be at least 8 characters");
  if (newPass && newPass !== confirmPass) return toast("New passwords do not match");

  const payload = {};
  if (newEmail) payload.email = newEmail;
  if (newPass) payload.password = newPass;

  if (state.mode === "cloud") {
    try {
      const verify = await supabaseFetch("/auth/v1/token?grant_type=password", {
        method: "POST",
        body: JSON.stringify({ email: state.sessionUser.email, password: oldPass })
      });
      state.accessToken = verify.access_token;
      await supabaseFetch("/auth/v1/user", {
        method: "PUT",
        body: JSON.stringify(payload)
      });
      if (newEmail) {
        await supabaseFetch(`/rest/v1/profiles?id=eq.${state.sessionUser.id}`, {
          method: "PATCH",
          body: JSON.stringify({ email: newEmail })
        });
        state.sessionUser.email = newEmail;
      }
      saveState();
      closeModal();
      renderAll();
      return toast(newEmail ? "Updated! Confirm new email if prompted." : "Password updated in Cloud!");
    } catch (e) {
      return toast("Verification failed: " + e.message);
    }
  }

  const user = state.officers.find((o) => o.id === state.sessionUser.id);
  if (!user || user.pass !== oldPass) return toast("Current password is incorrect!");
  if (newPass) { user.pass = newPass; state.sessionUser.pass = newPass; }
  if (newEmail) { user.email = newEmail; state.sessionUser.email = newEmail; }
  saveState();
  closeModal();
  renderAll();
  toast("Account updated successfully!");
}

/* Cloud Config Modal */
function openCloudConfig() {
  openModal("Supabase Cloud Setup", `
    <p style="font-size:12px;color:var(--muted);margin-top:0;">Connect your free Supabase project so all 7 officers sync in real time. Leave blank to use Instant Demo Mode.</p>
    <div class="field"><label>Supabase Project URL</label><div class="input-box"><input id="cl-url" type="url" value="${cloud.url}" placeholder="https://xyz.supabase.co" /></div></div>
    <div class="field"><label>Supabase Anon Key</label><div class="input-box"><input id="cl-key" type="text" value="${cloud.anonKey}" placeholder="eyJhbGci..." /></div></div>
    <button class="btn-primary" onclick="saveCloudConfig()">Save Cloud Config</button>
  `);
}

function saveCloudConfig() {
  cloud.url = document.getElementById("cl-url").value.trim();
  cloud.anonKey = document.getElementById("cl-key").value.trim();
  localStorage.setItem(CLOUD_KEY, JSON.stringify(cloud));
  closeModal();
  toast(isCloudConfigured() ? "Cloud mode enabled!" : "Using Demo mode");
}

function openModal(title, html, isLg) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = html;
  const sheet = document.querySelector(".modal-sheet");
  if (sheet) {
    if (isLg) sheet.classList.add("modal-lg");
    else sheet.classList.remove("modal-lg");
  }
  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
  const sheet = document.querySelector(".modal-sheet");
  if (sheet) sheet.classList.remove("modal-lg");
  if (window.__activeMap) {
    try { window.__activeMap.remove(); } catch (_) {}
    window.__activeMap = null;
  }
}

function renderAll() {
  updateClock();
  renderHome();
  renderHistory();
  renderLeaves();
  renderAdmin();
  renderDesktopAdmin();
}

async function switchDesktopSection(sec) {
  desktopSection = sec;
  document.querySelectorAll(".d-nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.dsec === sec));
  renderDesktopAdmin();
  if (state.mode === "cloud") {
    await syncCloudData();
    renderDesktopAdmin();
  }
}

async function refreshCloudNow() {
  if (state.mode === "cloud") {
    toast("Refreshing...");
    await syncCloudData();
    renderAll();
    toast("Synced!");
  }
}

function renderDesktopAdmin() {
  if (!state.sessionUser || state.sessionUser.role !== "admin") return;
  const titleEl = document.getElementById("d-page-title");
  const actEl = document.getElementById("d-header-actions");
  const bodyEl = document.getElementById("d-main-body");
  if (!titleEl || !bodyEl) return;

  document.getElementById("d-company-name").textContent = state.company.name;
  document.getElementById("d-admin-email").textContent = state.sessionUser.email;
  const pendingLeaves = state.leaves.filter((l) => l.status === "pending");
  document.getElementById("d-pending-badge").textContent = pendingLeaves.length;
  const pendingJoins = (state.joinRequests || []).filter((j) => j.status === "pending");
  const jb = document.getElementById("d-join-badge");
  if (jb) jb.textContent = pendingJoins.length;

  const t = todayStr();
  const todaySess = state.sessions.filter((s) => s.date === t);
  const checkedInSet = new Set(todaySess.filter((s) => !s.checkOutAt).map((s) => s.userId));
  const empOnly = state.officers.filter((o) => o.role !== "admin");

  if (desktopSection === "dashboard") {
    titleEl.textContent = "Dashboard";
    actEl.innerHTML = `<button class="icon-chip" onclick="refreshCloudNow()">🔄 Refresh</button><button class="btn-outline btn-sm" onclick="exportTeamCsv()">⬇ Export Excel (CSV)</button><button class="btn-outline btn-sm" onclick="openManualAttendanceModal()">🕒 Mark Attendance</button><button class="btn-primary btn-sm" onclick="openAddOfficerModal()">+ Add Employee</button>`;
    bodyEl.innerHTML = `
      <div class="d-stats">
        <div class="d-stat-card"><div class="d-stat-num">${empOnly.length}</div><div class="d-stat-label">Total Employees</div></div>
        <div class="d-stat-card"><div class="d-stat-num">${checkedInSet.size}</div><div class="d-stat-label">Currently Working</div></div>
        <div class="d-stat-card"><div class="d-stat-num">${todaySess.filter((s) => s.isLate).length}</div><div class="d-stat-label">Late Today</div></div>
        <div class="d-stat-card"><div class="d-stat-num">${pendingLeaves.length}</div><div class="d-stat-label">Pending Leaves</div></div>
      </div>
      <div class="d-card">
        <table class="d-table">
          <thead><tr><th>Employee ID</th><th>Name</th><th>Selfie</th><th>Status Today</th><th>Check-In</th><th>Method</th><th>Location</th><th>Actions</th></tr></thead>
          <tbody>
            ${empOnly.map((o) => {
              const s = todaySess.find((x) => x.userId === o.id);
              const badge = s ? (s.checkOutAt ? `<span class="pill pill-gray">Checked Out</span>` : `<span class="pill pill-green">Working</span>`) : `<span class="pill pill-red">Absent</span>`;
              return `<tr>
                <td><span class="pill pill-orange">${o.empId || "ID"}</span></td>
                <td><strong>${o.name}</strong><div style="font-size:11.5px;color:var(--muted);">${o.phone || ""}</div></td>
                <td>
                  ${s && s.selfie ? `
                    <img src="${s.selfie}" style="width:34px;height:34px;border-radius:50%;object-fit:cover;cursor:pointer;border:2px solid #002677;vertical-align:middle;" onclick="openPhotoModal('${s.selfie}', '${o.name.replace(/'/g, "\\'")}')" title="Click to view full photo" />
                  ` : (s ? `<span class="pill pill-gray" style="font-size:10px;">No Photo</span>` : "—")}
                </td>
                <td>${badge}</td>
                <td>${s ? fmtTime(s.checkInAt) : "—"}</td>
                <td>${s ? s.method : "—"}</td>
                <td>
                  ${s ? `
                    ${s.outOfRadius ? `<span class="pill pill-orange">Outside (${s.distance || 0}m)</span>` : `<span class="pill pill-green">Within Office</span>`}
                    ${(s.lat != null && s.lng != null) ? `<button class="btn-sm btn-outline" style="padding:2px 6px;font-size:11px;margin-left:4px;" onclick="openLocationMapModal('${s.id}')">📍 Map</button>` : ""}
                  ` : "—"}
                </td>
                <td>
                  ${s ? `
                    <div style="display:flex;gap:4px;">
                      <button class="icon-chip" onclick="openEditSessionModal('${s.id}')" title="Edit Session">✏️</button>
                      <button class="icon-chip" style="color:var(--danger);" onclick="adminDeleteSession('${s.id}')" title="Delete Session">🗑️</button>
                    </div>
                  ` : `<button class="icon-chip" onclick="openManualAttendanceModal('${o.id}')" title="Mark Attendance">+ Attendance</button>`}
                </td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>`;
  } else if (desktopSection === "employees") {
    titleEl.textContent = "Employees";
    actEl.innerHTML = `<button class="btn-primary btn-sm" onclick="openAddOfficerModal()">+ Add Employee</button>`;
    bodyEl.innerHTML = `
      <div class="d-card">
        <table class="d-table">
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role &amp; Designation</th><th>Location Must</th><th>Device Lock</th><th>Actions</th></tr></thead>
          <tbody>
            ${state.officers.map((o) => {
              const locOn = o.locRequired !== false;
              return `<tr>
              <td><span class="pill pill-orange">${o.empId || "ID"}</span></td>
              <td><strong>${o.name}</strong></td>
              <td>${o.email}</td>
              <td>${o.phone || "—"}</td>
              <td>${o.designation || "Officer"} <span class="pill pill-gray" style="font-size:10px;">${o.role}</span></td>
              <td><button class="icon-chip" style="color:${locOn ? "var(--green)" : "var(--muted)"};" onclick="toggleEmployeeLocationMust('${o.id}')">${locOn ? "📍 Must (ON)" : "📍 Optional (OFF)"}</button></td>
              <td>${o.deviceId ? `<span class="pill pill-green">Locked</span>` : `<span class="pill pill-gray">Unlocked</span>`}</td>
              <td>
                <div style="display:flex;gap:4px;">
                  <button class="icon-chip" onclick="openEditEmployeeModal('${o.id}')" title="Edit Employee">✏️</button>
                  <button class="icon-chip" onclick="openEditQuotaModal('${o.id}')" title="Leave Quotas">Quotas</button>
                  ${o.deviceId ? `<button class="icon-chip" onclick="resetDeviceLock('${o.id}')">Reset</button>` : ""}
                  ${o.empId !== "ADMIN" ? `<button class="icon-chip" style="color:var(--danger);" onclick="adminDeleteEmployee('${o.id}')" title="Delete Employee">🗑️</button>` : ""}
                </div>
              </td>
            </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>`;
  } else if (desktopSection === "attendance") {
    titleEl.textContent = "Attendance Logs";
    actEl.innerHTML = `<button class="btn-primary btn-sm" onclick="openManualAttendanceModal()">+ Mark Attendance</button><button class="btn-outline btn-sm" onclick="exportTeamCsv()">⬇ Export CSV</button>`;
    bodyEl.innerHTML = `
      <div class="d-card">
        <table class="d-table">
          <thead><tr><th>Date</th><th>Employee</th><th>Activity</th><th>Check In</th><th>Check Out</th><th>Method</th><th>Selfie</th><th>Location / Map</th><th>Actions</th></tr></thead>
          <tbody>
            ${state.sessions.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:var(--muted);padding:28px;">No attendance sessions recorded yet.</td></tr>` : state.sessions.slice(0, 100).map((s) => {
              const emp = state.officers.find((o) => o.id === s.userId);
              const empName = emp ? emp.name : (s.userId || "Employee");
              return `<tr>
                <td>${s.date}</td>
                <td><strong>${empName}</strong> <span class="pill pill-gray">${emp && emp.empId ? emp.empId : ""}</span></td>
                <td>${s.activity}</td>
                <td>${fmtTime(s.checkInAt)} ${s.isLate ? `<span class="pill pill-red">Late</span>` : ""}</td>
                <td>${s.checkOutAt ? fmtTime(s.checkOutAt) : `<span class="pill pill-green">Active</span> <button class="icon-chip" onclick="adminForceCheckOut('${s.id}')">Check Out</button>`}</td>
                <td>${s.method}</td>
                <td>
                  ${s.selfie ? `<img class="thumb" src="${s.selfie}" style="cursor:pointer;" onclick="openPhotoModal('${s.selfie}', '${empName.replace(/'/g, "\\'")}')" title="Click to view full photo" />` : `<span class="pill pill-gray" style="font-size:10px;">No Photo</span>`}
                </td>
                <td>
                  ${(s.lat != null && s.lng != null) ? `
                    <button class="btn-sm btn-outline" style="padding:3px 7px;font-size:11px;display:inline-flex;align-items:center;gap:3px;" onclick="openLocationMapModal('${s.id}')">📍 View Map</button>
                    <a href="https://www.google.com/maps?q=${s.lat},${s.lng}" target="_blank" title="Open Google Maps" style="margin-left:3px;text-decoration:none;font-size:13px;">↗</a>
                    <div style="font-size:10.5px;color:var(--muted);margin-top:2px;">
                      ${s.outOfRadius ? `<span class="pill pill-orange">${s.distance || 0}m away</span>` : `<span class="pill pill-green">Office (${s.distance || 0}m)</span>`}
                    </div>
                  ` : (s.distance ? `<span class="pill pill-gray">${s.distance}m</span>` : `<span style="color:var(--muted);font-size:11px;">No GPS</span>`)}
                </td>
                <td>
                  <div style="display:flex;gap:4px;">
                    <button class="icon-chip" onclick="openEditSessionModal('${s.id}')" title="Edit Session">✏️</button>
                    <button class="icon-chip" style="color:var(--danger);" onclick="adminDeleteSession('${s.id}')" title="Delete Session">🗑️</button>
                  </div>
                </td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>`;
  } else if (desktopSection === "gpsmap") {
    titleEl.textContent = "Live GPS Attendance Map";
    const curDate = window.__gpsMapSelectedDate || todayStr();
    actEl.innerHTML = `
      <div style="display:flex;gap:8px;align-items:center;">
        <input type="date" id="gps-date-filter" value="${curDate}" onchange="window.__gpsMapSelectedDate=this.value;renderDesktopAdmin();" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;font-size:12.5px;" />
        <button class="btn-outline btn-sm" onclick="refreshCloudNow()">🔄 Refresh</button>
      </div>`;

    const allSessForDate = state.sessions.filter((s) => s.date === curDate);
    const sessForDate = allSessForDate.filter((s) => s.lat != null && s.lng != null && !isNaN(s.lat) && !isNaN(s.lng));

    bodyEl.innerHTML = `
      <div style="display:grid;grid-template-columns: 2fr 1fr;gap:16px;">
        <div class="d-card" style="padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <div style="font-size:14px;font-weight:700;color:#002677;">
              🗺️ Locations Map (${sessForDate.length} on map • ${allSessForDate.length - sessForDate.length} No GPS)
            </div>
            <div style="display:flex;gap:12px;font-size:12px;">
              <span>🟢 <small>In Office</small></span>
              <span>🟠 <small>Outside/Remote</small></span>
              <span>🏢 <small>HQ Office</small></span>
            </div>
          </div>
          <div id="desktop-gps-map" style="width:100%;height:520px;border-radius:12px;background:#e5e7eb;overflow:hidden;border:1px solid #cbd5e1;position:relative;"></div>
        </div>

        <div class="d-card" style="padding:16px;max-height:580px;overflow-y:auto;">
          <div style="font-size:14px;font-weight:700;color:#002677;margin-bottom:12px;">
            👥 Employees (${curDate})
          </div>
          ${allSessForDate.length === 0 ? `
            <div style="text-align:center;color:var(--muted);padding:30px 10px;font-size:13px;">
              No check-ins recorded for this date.
            </div>
          ` : allSessForDate.map((s) => {
            const emp = state.officers.find((o) => o.id === s.userId);
            const name = emp ? emp.name : (s.userId || "Employee");
            const empId = emp && emp.empId ? emp.empId : "";
            const hasGps = s.lat != null && s.lng != null && !isNaN(s.lat) && !isNaN(s.lng);
            const isOut = s.outOfRadius;
            return `
              <div style="padding:10px 12px;border:1px ${hasGps ? "solid #e2e8f0" : "dashed #cbd5e1"};border-radius:10px;margin-bottom:10px;background:${hasGps ? "#fff" : "#f8fafc"};">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                  <div style="display:flex;align-items:center;gap:8px;">
                    ${s.selfie ? `<img src="${s.selfie}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;cursor:pointer;border:2px solid #002677;" onclick="openPhotoModal('${s.selfie}', '${name.replace(/'/g, "\\'")}')" title="Click to view full photo" />` : ""}
                    <div>
                      <strong style="font-size:13px;color:#1e293b;">${name}</strong>
                      <span class="pill pill-orange" style="margin-left:4px;font-size:10px;">${empId}</span>
                    </div>
                  </div>
                  <span class="pill ${hasGps ? (isOut ? "pill-orange" : "pill-green") : "pill-gray"}" style="font-size:10px;">
                    ${hasGps ? (isOut ? `${s.distance || 0}m away` : "In Office") : "No GPS"}
                  </span>
                </div>
                <div style="font-size:11.5px;color:var(--muted);margin-top:4px;">
                  🕒 ${fmtTime(s.checkInAt)} • ${s.activity} (${s.method || (hasGps ? "GPS" : "No GPS")})
                </div>
                ${hasGps ? `
                  <div style="font-size:11px;color:#475569;margin-top:2px;">
                    📍 ${Number(s.lat).toFixed(5)}, ${Number(s.lng).toFixed(5)}
                  </div>
                  <div style="margin-top:8px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                    <button class="btn-sm btn-outline" style="padding:3px 8px;font-size:11px;" onclick="zoomDesktopMapTo(${s.lat}, ${s.lng}, '${name.replace(/'/g, "\\'")}', '${fmtTime(s.checkInAt)}')">🎯 Focus Pin</button>
                    <a href="https://www.google.com/maps?q=${s.lat},${s.lng}" target="_blank" class="btn-sm btn-primary" style="padding:3px 8px;font-size:11px;text-decoration:none;display:inline-flex;align-items:center;">Google Maps ↗</a>
                    <button class="icon-chip" onclick="openEditSessionModal('${s.id}')" title="Edit Session">✏️</button>
                    <button class="icon-chip" style="color:var(--danger);" onclick="adminDeleteSession('${s.id}')" title="Delete Session">🗑️</button>
                  </div>
                ` : `
                  <div style="font-size:11px;color:#64748b;margin-top:4px;font-style:italic;">
                    ⚠️ Checked in without GPS location
                  </div>
                  <div style="margin-top:6px;display:flex;gap:6px;">
                    <button class="icon-chip" onclick="openEditSessionModal('${s.id}')" title="Edit Session">✏️ Edit</button>
                    <button class="icon-chip" style="color:var(--danger);" onclick="adminDeleteSession('${s.id}')" title="Delete Session">🗑️ Delete</button>
                  </div>
                `}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    setTimeout(() => {
      initDesktopGpsMap(sessForDate);
    }, 120);
  } else if (desktopSection === "leaves" || desktopSection === "approvals") {
    titleEl.textContent = desktopSection === "approvals" ? "Approvals" : "Leaves";
    actEl.innerHTML = `<button class="btn-primary btn-sm" onclick="openApplyLeave()">+ New Leave Request</button>`;
    const list = desktopSection === "approvals" ? pendingLeaves : state.leaves;
    bodyEl.innerHTML = `
      <div class="d-card">
        <table class="d-table">
          <thead><tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${list.length === 0 ? `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:28px;">No leave requests found.</td></tr>` : list.map((l) => {
              const emp = state.officers.find((o) => o.id === l.userId);
              return `<tr>
                <td><strong>${emp ? emp.name : "Employee"}</strong></td>
                <td><span class="pill pill-orange">${l.type}</span></td>
                <td>${l.start}</td>
                <td>${l.end}</td>
                <td>${l.reason}</td>
                <td><span class="pill ${l.status === "approved" ? "pill-green" : l.status === "rejected" ? "pill-red" : "pill-orange"}">${l.status}</span></td>
                <td>
                  <div style="display:flex;gap:4px;align-items:center;">
                    ${l.status === "pending" ? `
                      <button class="icon-chip" style="color:var(--green);" onclick="reviewLeave('${l.id}','approved')" title="Approve">Approve</button>
                      <button class="icon-chip" style="color:var(--danger);" onclick="reviewLeave('${l.id}','rejected')" title="Reject">Reject</button>
                    ` : `
                      <select onchange="adminEditLeaveStatus('${l.id}', this.value)" style="padding:2px 6px;font-size:11px;border-radius:6px;border:1px solid var(--border);">
                        <option value="approved" ${l.status === "approved" ? "selected" : ""}>Approved</option>
                        <option value="rejected" ${l.status === "rejected" ? "selected" : ""}>Rejected</option>
                        <option value="pending" ${l.status === "pending" ? "selected" : ""}>Pending</option>
                      </select>
                    `}
                    <button class="icon-chip" style="color:var(--danger);" onclick="adminDeleteLeave('${l.id}')" title="Delete Leave">🗑️</button>
                  </div>
                </td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>`;
  } else if (desktopSection === "reports") {
    titleEl.textContent = "Reports (Daily / Monthly / Employee)";
    actEl.innerHTML = `<button class="btn-outline btn-sm" onclick="exportTeamCsv()">⬇ Export CSV</button><button class="btn-primary btn-sm" onclick="printMusterRoll()">🖨️ Print / PDF</button>`;
    bodyEl.innerHTML = `
      <div style="display:flex;gap:8px;margin-bottom:14px;">
        <button class="btn-outline btn-sm" onclick="renderReportTab('daily')">📅 Daily</button>
        <button class="btn-outline btn-sm" onclick="renderReportTab('monthly')">🗓️ Monthly</button>
        <button class="btn-outline btn-sm" onclick="renderReportTab('employee')">👤 Employee</button>
      </div>
      <div id="d-report-slot"></div>`;
    renderReportTab("monthly");
  } else if (desktopSection === "qrcodes") {
    titleEl.textContent = "QR Codes & Devices";
    actEl.innerHTML = `<button class="btn-outline btn-sm" onclick="openRotatingQrDisplay()">🔄 Launch Rotating QR (15s)</button><button class="btn-primary btn-sm" onclick="switchDesktopSection('shifts')">Edit QR Secret</button>`;
    bodyEl.innerHTML = `
      <div class="d-card">
        <table class="d-table">
          <thead><tr><th>Name</th><th>Type</th><th>Location</th><th>Checks</th></tr></thead>
          <tbody>
            <tr>
              <td><strong>Main Gate</strong></td>
              <td><span class="pill pill-gray">Static QR</span></td>
              <td>Tilottama Plaza, 85 Karunamoyee Ghat Rd, Haridevpur, Kolkata 700082</td>
              <td><span class="pill pill-orange">Geofence (${state.company.radiusMeters}m)</span> ${state.company.requireSelfie ? `<span class="pill pill-green">Selfie</span>` : ""}</td>
            </tr>
            <tr>
              <td><strong>Reception Tablet</strong></td>
              <td><span class="pill pill-orange">Rotating QR (15s)</span></td>
              <td>Reception / Main Office (${state.company.qrCode})</td>
              <td><button class="icon-chip" onclick="openRotatingQrDisplay()">Open Live Screen</button></td>
            </tr>
          </tbody>
        </table>
      </div>`;
  } else if (desktopSection === "joinrequests") {
    titleEl.textContent = "Join Requests";
    actEl.innerHTML = "";
    const filter = window.__jrFilter || "all";
    const list = (state.joinRequests || []).filter((j) => filter === "all" || j.status === filter);
    bodyEl.innerHTML = `
      <div style="display:flex;gap:8px;margin-bottom:14px;">
        ${["all", "pending", "approved", "rejected"].map((f) => `<button class="btn-sm ${filter === f ? "btn-primary" : "btn-outline"}" onclick="window.__jrFilter='${f}';renderDesktopAdmin();">${f[0].toUpperCase() + f.slice(1)}</button>`).join("")}
      </div>
      <div class="d-card">
        <table class="d-table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead>
          <tbody>
            ${list.length === 0 ? `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px;">No join requests in "${filter}".</td></tr>` : list.map((j) => `<tr>
              <td><strong>${j.name}</strong></td>
              <td>${j.email}</td>
              <td>${j.phone || "—"}</td>
              <td><span class="pill ${j.status === "approved" ? "pill-green" : j.status === "rejected" ? "pill-red" : "pill-orange"}">${j.status}</span></td>
              <td>${j.date}</td>
              <td>
                <div style="display:flex;gap:4px;align-items:center;">
                  ${j.status === "pending" ? `<button class="icon-chip" style="color:var(--green);" onclick="reviewJoinRequest('${j.id}','approved')">Approve</button> <button class="icon-chip" style="color:var(--danger);" onclick="reviewJoinRequest('${j.id}','rejected')">Reject</button>` : ""}
                  <button class="icon-chip" style="color:var(--danger);" onclick="adminDeleteJoinRequest('${j.id}')" title="Delete Request">🗑️</button>
                </div>
              </td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  } else if (desktopSection === "wfh") {
    titleEl.textContent = "WFH Requests";
    actEl.innerHTML = "";
    const list = state.wfhRequests || [];
    bodyEl.innerHTML = `
      <div class="d-card">
        <table class="d-table">
          <thead><tr><th>Employee</th><th>Date</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${list.length === 0 ? `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:28px;">No Work-From-Home requests yet.</td></tr>` : list.map((w) => `<tr>
              <td><strong>${w.name}</strong></td>
              <td>${w.date}</td>
              <td>${w.reason}</td>
              <td><span class="pill ${w.status === "approved" ? "pill-green" : w.status === "rejected" ? "pill-red" : "pill-orange"}">${w.status}</span></td>
              <td>
                <div style="display:flex;gap:4px;align-items:center;">
                  ${w.status === "pending" ? `
                    <button class="icon-chip" style="color:var(--green);" onclick="reviewWfh('${w.id}','approved')">Approve</button>
                    <button class="icon-chip" style="color:var(--danger);" onclick="reviewWfh('${w.id}','rejected')">Reject</button>
                  ` : `
                    <select onchange="adminEditWfhStatus('${w.id}', this.value)" style="padding:2px 6px;font-size:11px;border-radius:6px;border:1px solid var(--border);">
                      <option value="approved" ${w.status === "approved" ? "selected" : ""}>Approved</option>
                      <option value="rejected" ${w.status === "rejected" ? "selected" : ""}>Rejected</option>
                      <option value="pending" ${w.status === "pending" ? "selected" : ""}>Pending</option>
                    </select>
                  `}
                  <button class="icon-chip" style="color:var(--danger);" onclick="adminDeleteWfh('${w.id}')" title="Delete">🗑️</button>
                </div>
              </td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  } else if (desktopSection === "departments") {
    titleEl.textContent = "Departments & Designations";
    actEl.innerHTML = "";
    const depts = state.departments || ["Production", "Operations"];
    const desigs = state.designations || ["Officer", "Supervisor"];
    bodyEl.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div class="d-card" style="padding:18px;">
          <h3 style="margin-top:0;color:#002677;">Departments</h3>
          <div style="display:flex;gap:8px;margin-bottom:12px;">
            <div class="input-box" style="flex:1;"><input id="new-dept" type="text" placeholder="e.g. Editing" /></div>
            <button class="btn-primary btn-sm" onclick="addDept()">Add</button>
          </div>
          ${depts.map((d) => `<div class="session-card"><span>${d}</span><button class="icon-chip" onclick="removeDept('${d}')">✕</button></div>`).join("")}
        </div>
        <div class="d-card" style="padding:18px;">
          <h3 style="margin-top:0;color:#002677;">Designations</h3>
          <div style="display:flex;gap:8px;margin-bottom:12px;">
            <div class="input-box" style="flex:1;"><input id="new-desig" type="text" placeholder="e.g. Camera Operator" /></div>
            <button class="btn-primary btn-sm" onclick="addDesig()">Add</button>
          </div>
          ${desigs.map((d) => `<div class="session-card"><span>${d}</span><button class="icon-chip" onclick="removeDesig('${d}')">✕</button></div>`).join("")}
        </div>
      </div>`;
  } else if (desktopSection === "locations") {
    titleEl.textContent = "Locations & Branches";
    actEl.innerHTML = `<button class="btn-primary btn-sm" onclick="openAddBranchModal()">+ Add Location</button>`;
    const branches = state.branches || [{ id: "br-1", name: "Main Office", address: "Tilottama Plaza, Kolkata", lat: state.company.officeLat, lng: state.company.officeLng, radius: state.company.radiusMeters, selfie: state.company.requireSelfie }];
    bodyEl.innerHTML = `
      <div class="d-card">
        <table class="d-table">
          <thead><tr><th>Branch Name</th><th>Address</th><th>Coordinates</th><th>Radius</th><th>Selfie</th><th>Actions</th></tr></thead>
          <tbody>
            ${branches.map((b) => `<tr>
              <td><strong>${b.name}</strong></td>
              <td>${b.address || "—"}</td>
              <td>${Number(b.lat).toFixed(4)}, ${Number(b.lng).toFixed(4)}</td>
              <td>${b.radius}m</td>
              <td>${b.selfie ? `<span class="pill pill-green">Required</span>` : `<span class="pill pill-gray">Optional</span>`}</td>
              <td>
                <div style="display:flex;gap:4px;">
                  <button class="icon-chip" onclick="openEditBranchModal('${b.id}')" title="Edit Location">✏️</button>
                  <button class="icon-chip" style="color:var(--danger);" onclick="deleteBranch('${b.id}')" title="Delete Location">🗑️</button>
                </div>
              </td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  } else if (desktopSection === "joinlink") {
    titleEl.textContent = "Team Self-Join Link";
    actEl.innerHTML = "";
    const inviteUrl = "https://dreamline-production-app.netlify.app/";
    bodyEl.innerHTML = `
      <div class="d-card" style="padding:22px;max-width:620px;">
        <h3 style="margin-top:0;color:#002677;">Share App &amp; Join Link with Employees</h3>
        <p style="font-size:13px;color:var(--muted);">Send this link via WhatsApp so employees can install the PWA (zero Play Protect warning) and sign in with their Employee ID (<code>DLP-A001</code>..<code>DLP-A010</code>).</p>
        <div class="input-box" style="margin-bottom:12px;"><input id="jl-url" type="text" readonly value="${inviteUrl}" /></div>
        <button class="btn-primary" onclick="copyJoinLink()">📋 Copy WhatsApp Invite Message</button>
      </div>`;
  } else if (desktopSection === "shifts") {
    titleEl.textContent = "Shifts & Rules";
    actEl.innerHTML = `<button class="btn-outline btn-sm" onclick="setCurrentGpsAsOffice()">📍 Use Current GPS</button>`;
    bodyEl.innerHTML = `
      <div class="d-card" style="padding:20px;max-width:560px;">
        <div class="field"><label>Shift Start Time</label><div class="input-box"><input id="d-cfg-start" type="time" value="${state.company.shiftStart}" /></div></div>
        <div class="field"><label>Grace Period (Minutes)</label><div class="input-box"><input id="d-cfg-grace" type="number" value="${state.company.graceMinutes}" /></div></div>
        <div class="field"><label>Geofence Radius (Meters)</label><div class="input-box"><input id="d-cfg-radius" type="number" value="${state.company.radiusMeters}" /></div></div>
        <div class="field"><label>Office QR Code</label><div class="input-box"><input id="d-cfg-qr" type="text" value="${state.company.qrCode}" /></div></div>
        <div class="field"><label><input id="d-cfg-selfie" type="checkbox" ${state.company.requireSelfie ? "checked" : ""} /> Require Live Selfie for all check-ins</label></div>
        <button class="btn-primary" onclick="saveDesktopRules()">Save Office Rules</button>
      </div>`;
  } else if (desktopSection === "holidays") {
    titleEl.textContent = "Holidays";
    actEl.innerHTML = `<button class="btn-primary btn-sm" onclick="openAddHolidayModal()">+ Add Holiday</button>`;
    bodyEl.innerHTML = `
      <div class="d-card">
        <table class="d-table">
          <thead><tr><th>Holiday Name</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            ${state.holidays.length === 0 ? `<tr><td colspan="3" style="text-align:center;color:var(--muted);padding:24px;">No holidays listed.</td></tr>` : state.holidays.map((h, idx) => `<tr>
              <td><strong>${h.name}</strong></td>
              <td>${h.date}</td>
              <td>
                <div style="display:flex;gap:4px;">
                  <button class="icon-chip" onclick="openEditHolidayModal(${idx})" title="Edit Holiday">✏️</button>
                  <button class="icon-chip" style="color:var(--danger);" onclick="deleteHoliday(${idx})" title="Delete Holiday">🗑️</button>
                </div>
              </td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  } else if (desktopSection.startsWith("tool-")) {
    const names = {
      "tool-workdays": "Working Days Calculator",
      "tool-policy": "Leave Policy Generator",
      "tool-encash": "Leave Encashment Calculator",
      "tool-attpct": "Attendance Percentage Calculator",
      "tool-overtime": "Overtime Calculator"
    };
    titleEl.textContent = names[desktopSection] || "HR Tool";
    actEl.innerHTML = "";
    bodyEl.innerHTML = `<div class="d-card" style="padding:20px;max-width:680px;" id="desktop-tool-slot"></div>`;
    renderToolInto(desktopSection, document.getElementById("desktop-tool-slot"));
  } else if (desktopSection === "settings") {
    titleEl.textContent = "Settings — Email, Password & Guide";
    actEl.innerHTML = `<button class="btn-outline btn-sm" onclick="switchDesktopSection('docs')">📖 Open Admin Guide</button>`;
    bodyEl.innerHTML = `
      <div class="d-card" style="padding:22px;max-width:540px;">
        <h3 style="margin-top:0;color:#002677;">Account Settings (Change Email &amp; Password)</h3>
        <p style="font-size:12.5px;color:var(--muted);margin-top:0;">Current Email: <strong>${state.sessionUser.email}</strong>. Verify your current password to update your Email or Password.</p>
        <div class="field"><label>Current Password <span class="req">*</span></label><div class="input-box"><input id="cp-old" type="password" placeholder="Enter current password" /></div></div>
        <div class="field"><label>New Email (Optional)</label><div class="input-box"><input id="cp-new-email" type="email" placeholder="new-admin@dreamlineproduction.com" /></div></div>
        <div class="field"><label>New Password (Optional, min 8 chars)</label><div class="input-box"><input id="cp-new" type="password" placeholder="Enter new password" /></div></div>
        <div class="field"><label>Confirm New Password</label><div class="input-box"><input id="cp-confirm" type="password" placeholder="Re-enter new password" /></div></div>
        <button class="btn-primary" onclick="submitChangePassword()">Verify &amp; Save Email / Password</button>
      </div>`;
  } else if (desktopSection === "docs") {
    titleEl.textContent = "Admin Guide & Documentation";
    actEl.innerHTML = `<button class="btn-outline btn-sm" onclick="window.print()">🖨️ Print Guide</button>`;
    bodyEl.innerHTML = `
      <div class="d-card" style="padding:24px;line-height:1.7;font-size:14px;">
        <h3 style="margin-top:0;color:#002677;">1. Setup &amp; Team Onboarding</h3>
        <ul>
          <li><strong>Main Admin Account:</strong> Sign in with <code>ADMIN</code> or <code>s2war2up@gmail.com</code>.</li>
          <li><strong>Locations &amp; Geofencing:</strong> Go to <em>Setup → Locations &amp; Geofence</em> and click <strong>Use Current GPS</strong> to pin your office location and set radius (e.g. 150m).</li>
          <li><strong>Add Employees:</strong> Go to <em>Employees → + Add Employee</em> to create accounts for your team (<code>DLP-A001</code> to <code>DLP-A010</code>).</li>
        </ul>
        <h3 style="color:#002677;">2. Attendance Tracking &amp; Manual Backfill</h3>
        <ul>
          <li><strong>Check-In Methods:</strong> Employees check in via <strong>GPS</strong>, <strong>Live Front-Camera Selfie</strong>, or <strong>Office QR Code</strong>.</li>
          <li><strong>Shifts &amp; Late Detection:</strong> Configure Shift Start Time and Grace Period under <em>Setup → Shifts &amp; Rules</em>. Late arrivals are flagged automatically.</li>
          <li><strong>Manual Attendance (Backfill):</strong> If an employee forgets to check in or out, click <strong>🕒 Mark Attendance</strong> on the Dashboard/Attendance tab, or click <strong>Check Out</strong> on any active session.</li>
        </ul>
        <h3 style="color:#002677;">3. Leave Management</h3>
        <ul>
          <li><strong>Quotas:</strong> Preloaded with Casual Leave (CL), Sick Leave (SL), and Privilege Leave (PL).</li>
          <li><strong>Approvals:</strong> Review pending requests under <em>Approvals</em> and Approve/Reject in one click.</li>
        </ul>
        <h3 style="color:#002677;">4. Reports &amp; Security</h3>
        <ul>
          <li><strong>Exports:</strong> Export attendance registers to <strong>Excel (CSV)</strong> or <strong>PDF / Print</strong> from <em>Reports</em>.</li>
          <li><strong>Device Lock:</strong> Each employee account locks to their first phone automatically. Reset anytime from <em>Employees → Reset Lock</em>.</li>
          <li><strong>Password Change:</strong> Click <strong>🔑 Password</strong> in the sidebar to verify your old password and set a new one.</li>
        </ul>
      </div>`;
  }
}

function openMobileTool(toolId) {
  const slot = document.getElementById("mobile-tool-body");
  if (slot) renderToolInto(toolId, slot);
}

function renderToolInto(toolId, el) {
  if (!el) return;
  if (toolId === "tool-workdays") {
    const d = new Date();
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0");
    const lastDay = new Date(y, d.getMonth() + 1, 0).getDate();
    el.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field"><label>Start Date</label><div class="input-box"><input id="t-wd-start" type="date" value="${y}-${m}-01" /></div></div>
        <div class="field"><label>End Date</label><div class="input-box"><input id="t-wd-end" type="date" value="${y}-${m}-${lastDay}" /></div></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field"><label>Workweek</label><div class="input-box"><select id="t-wd-week"><option value="mon-fri">Mon – Fri (5 days)</option><option value="mon-sat" selected>Mon – Sat (6 days)</option></select></div></div>
        <div class="field"><label>Public Holidays</label><div class="input-box"><input id="t-wd-hol" type="number" value="1" min="0" /></div></div>
      </div>
      <button class="btn-primary" onclick="calcWorkdays()">Calculate Working Days</button>
      <div id="t-wd-out" style="margin-top:14px;"></div>`;
    calcWorkdays();
  } else if (toolId === "tool-policy") {
    el.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field"><label>Company</label><div class="input-box"><input id="t-lp-comp" type="text" value="Dreamline Production" /></div></div>
        <div class="field"><label>State</label><div class="input-box"><input id="t-lp-state" type="text" value="West Bengal" /></div></div>
        <div class="field"><label>Workweek</label><div class="input-box"><select id="t-lp-week"><option value="Mon–Sat">Mon–Sat</option><option value="Mon–Fri">Mon–Fri</option></select></div></div>
        <div class="field"><label>Earned/Privilege Leave (EL)</label><div class="input-box"><input id="t-lp-el" type="number" value="15" /></div></div>
        <div class="field"><label>Casual Leave (CL)</label><div class="input-box"><input id="t-lp-cl" type="number" value="12" /></div></div>
        <div class="field"><label>Sick Leave (SL)</label><div class="input-box"><input id="t-lp-sl" type="number" value="12" /></div></div>
        <div class="field"><label>Notice Period (Days)</label><div class="input-box"><input id="t-lp-notice" type="number" value="30" /></div></div>
        <div class="field"><label>Probation (Months)</label><div class="input-box"><input id="t-lp-prob" type="number" value="3" /></div></div>
      </div>
      <button class="btn-primary" onclick="genLeavePolicy()">Generate Leave Policy</button>
      <div id="t-lp-out" style="margin-top:14px;"></div>`;
    genLeavePolicy();
  } else if (toolId === "tool-encash") {
    el.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field"><label>Employee Type</label><div class="input-box"><select id="t-le-type"><option value="private">Private</option><option value="govt">Government</option></select></div></div>
        <div class="field"><label>Reason</label><div class="input-box"><select id="t-le-reason"><option value="resignation">Resignation</option><option value="retirement">Retirement</option></select></div></div>
        <div class="field"><label>Monthly Basic + DA (₹)</label><div class="input-box"><input id="t-le-sal" type="number" value="25000" /></div></div>
        <div class="field"><label>Accrued Leave (Days)</label><div class="input-box"><input id="t-le-acc" type="number" value="30" /></div></div>
        <div class="field"><label>Availed Leave (Days)</label><div class="input-box"><input id="t-le-ava" type="number" value="0" /></div></div>
        <div class="field"><label>Max Encashment Cap (0=No Cap)</label><div class="input-box"><input id="t-le-cap" type="number" value="60" /></div></div>
      </div>
      <button class="btn-primary" onclick="calcEncashment()">Calculate Encashment</button>
      <div id="t-le-out" style="margin-top:14px;"></div>`;
    calcEncashment();
  } else if (toolId === "tool-attpct") {
    el.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field"><label>Total Working Days</label><div class="input-box"><input id="t-ap-work" type="number" value="22" /></div></div>
        <div class="field"><label>Required Threshold (%)</label><div class="input-box"><input id="t-ap-thr" type="number" value="85" /></div></div>
        <div class="field"><label>Present Days</label><div class="input-box"><input id="t-ap-pres" type="number" value="20" /></div></div>
        <div class="field"><label>Paid Leave Days</label><div class="input-box"><input id="t-ap-paid" type="number" value="1" /></div></div>
        <div class="field"><label>Unpaid Leave Days</label><div class="input-box"><input id="t-ap-unpaid" type="number" value="0" /></div></div>
        <div class="field"><label>Absent Days</label><div class="input-box"><input id="t-ap-abs" type="number" value="1" /></div></div>
      </div>
      <button class="btn-primary" onclick="calcAttPct()">Calculate Percentage</button>
      <div id="t-ap-out" style="margin-top:14px;"></div>`;
    calcAttPct();
  } else if (toolId === "tool-overtime") {
    el.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field"><label>Act</label><div class="input-box"><select id="t-ot-act"><option value="factories">Factories Act (2x)</option><option value="shops">Shops &amp; Est. (2x)</option></select></div></div>
        <div class="field"><label>Employees Count</label><div class="input-box"><input id="t-ot-emp" type="number" value="10" /></div></div>
        <div class="field"><label>Working Days / Month</label><div class="input-box"><input id="t-ot-days" type="number" value="26" /></div></div>
        <div class="field"><label>Standard Daily Hours</label><div class="input-box"><input id="t-ot-std" type="number" value="8" /></div></div>
        <div class="field"><label>Actual Daily Hours</label><div class="input-box"><input id="t-ot-acth" type="number" value="9" /></div></div>
        <div class="field"><label>Hourly Wage (₹)</label><div class="input-box"><input id="t-ot-wage" type="number" value="150" /></div></div>
      </div>
      <button class="btn-primary" onclick="calcOvertime()">Calculate Overtime</button>
      <div id="t-ot-out" style="margin-top:14px;"></div>`;
    calcOvertime();
  }
}

function calcWorkdays() {
  const s = new Date(document.getElementById("t-wd-start").value);
  const e = new Date(document.getElementById("t-wd-end").value);
  const week = document.getElementById("t-wd-week").value;
  const hol = Number(document.getElementById("t-wd-hol").value || 0);
  if (isNaN(s) || isNaN(e) || e < s) return;
  let total = 0, wknd = 0;
  for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    total++;
    const day = d.getDay();
    if (day === 0 || (week === "mon-fri" && day === 6)) wknd++;
  }
  const net = Math.max(0, total - wknd - hol);
  document.getElementById("t-wd-out").innerHTML = `
    <div class="stats-grid">
      <div class="stat-box"><div class="stat-val">${total}</div><div class="stat-lbl">Calendar Days</div></div>
      <div class="stat-box"><div class="stat-val">${wknd}</div><div class="stat-lbl">Weekends</div></div>
      <div class="stat-box"><div class="stat-val">${net}</div><div class="stat-lbl">Net Working Days</div></div>
    </div>`;
}

function genLeavePolicy() {
  const comp = document.getElementById("t-lp-comp").value;
  const st = document.getElementById("t-lp-state").value;
  const wk = document.getElementById("t-lp-week").value;
  const el = document.getElementById("t-lp-el").value;
  const cl = document.getElementById("t-lp-cl").value;
  const sl = document.getElementById("t-lp-sl").value;
  const notice = document.getElementById("t-lp-notice").value;
  const prob = document.getElementById("t-lp-prob").value;
  document.getElementById("t-lp-out").innerHTML = `
    <div class="card" style="background:#f8fafc;font-size:13px;line-height:1.6;">
      <div style="font-weight:800;font-size:15px;margin-bottom:6px;color:#002677;">${comp} — Leave Policy (${st})</div>
      <div>• <strong>Workweek:</strong> ${wk}</div>
      <div>• <strong>Annual Entitlement:</strong> ${el} Earned/Privilege Leaves (EL), ${cl} Casual Leaves (CL), ${sl} Sick Leaves (SL)</div>
      <div>• <strong>Probation Period:</strong> ${prob} months (leave accrues pro-rata)</div>
      <div>• <strong>Notice Period:</strong> ${notice} days</div>
      <div style="margin-top:10px;"><button class="btn-outline btn-sm" onclick="window.print()">🖨️ Print / Save PDF</button></div>
    </div>`;
}

function calcEncashment() {
  const type = document.getElementById("t-le-type").value;
  const reason = document.getElementById("t-le-reason").value;
  const sal = Number(document.getElementById("t-le-sal").value || 0);
  const acc = Number(document.getElementById("t-le-acc").value || 0);
  const ava = Number(document.getElementById("t-le-ava").value || 0);
  const cap = Number(document.getElementById("t-le-cap").value || 0);
  let netDays = Math.max(0, acc - ava);
  if (cap > 0) netDays = Math.min(netDays, cap);
  const daily = sal / 30;
  const total = Math.round(netDays * daily);
  const note = reason === "retirement" ? (type === "govt" ? "100% Tax Exempt" : "Tax exempt up to ₹25,00,000 u/s 10(10AA)") : "Taxable as salary on resignation";
  document.getElementById("t-le-out").innerHTML = `
    <div class="stats-grid">
      <div class="stat-box"><div class="stat-val">${netDays}</div><div class="stat-lbl">Encashable Days</div></div>
      <div class="stat-box"><div class="stat-val">₹${Math.round(daily)}</div><div class="stat-lbl">Daily Rate</div></div>
      <div class="stat-box"><div class="stat-val">₹${total.toLocaleString("en-IN")}</div><div class="stat-lbl">Total Payout</div></div>
    </div>
    <div style="font-size:12px;color:var(--muted);">ℹ️ ${note}</div>`;
}

function calcAttPct() {
  const work = Math.max(1, Number(document.getElementById("t-ap-work").value || 1));
  const thr = Number(document.getElementById("t-ap-thr").value || 85);
  const pres = Number(document.getElementById("t-ap-pres").value || 0);
  const paid = Number(document.getElementById("t-ap-paid").value || 0);
  const pct = (((pres + paid) / work) * 100).toFixed(1);
  const ok = Number(pct) >= thr;
  document.getElementById("t-ap-out").innerHTML = `
    <div class="stats-grid">
      <div class="stat-box"><div class="stat-val">${pct}%</div><div class="stat-lbl">Attendance %</div></div>
      <div class="stat-box"><div class="stat-val">${pres + paid}/${work}</div><div class="stat-lbl">Counted Days</div></div>
      <div class="stat-box"><div class="stat-val">${ok ? "✅ OK" : "⚠️ Low"}</div><div class="stat-lbl">Target ${thr}%</div></div>
    </div>`;
}

function calcOvertime() {
  const emp = Number(document.getElementById("t-ot-emp").value || 1);
  const days = Number(document.getElementById("t-ot-days").value || 26);
  const std = Number(document.getElementById("t-ot-std").value || 8);
  const acth = Number(document.getElementById("t-ot-acth").value || 9);
  const wage = Number(document.getElementById("t-ot-wage").value || 150);
  const otPerDay = Math.max(0, acth - std);
  const otRate = wage * 2;
  const totalOtHours = otPerDay * days * emp;
  const totalPay = Math.round(totalOtHours * otRate);
  document.getElementById("t-ot-out").innerHTML = `
    <div class="stats-grid">
      <div class="stat-box"><div class="stat-val">₹${otRate}/hr</div><div class="stat-lbl">OT Rate (2x)</div></div>
      <div class="stat-box"><div class="stat-val">${totalOtHours}h</div><div class="stat-lbl">Total OT Hours</div></div>
      <div class="stat-box"><div class="stat-val">₹${totalPay.toLocaleString("en-IN")}</div><div class="stat-lbl">Total OT Pay</div></div>
    </div>`;
}

async function saveDesktopRules() {
  state.company.shiftStart = document.getElementById("d-cfg-start").value;
  state.company.graceMinutes = Number(document.getElementById("d-cfg-grace").value || 15);
  state.company.radiusMeters = Number(document.getElementById("d-cfg-radius").value || 150);
  state.company.qrCode = document.getElementById("d-cfg-qr").value.trim() || "DREAMLINE-HQ-01";
  state.company.requireSelfie = document.getElementById("d-cfg-selfie").checked;
  if (state.mode === "cloud") {
    await supabaseFetch(`/rest/v1/companies?id=eq.${state.sessionUser.companyId}`, {
      method: "PATCH",
      body: JSON.stringify({
        shift_start: state.company.shiftStart,
        grace_minutes: state.company.graceMinutes,
        require_selfie: state.company.requireSelfie,
        qr_secret: state.company.qrCode
      })
    });
  }
  saveState();
  toast("Office rules saved!");
}

/* Admin Manual Attendance & Force Check-Out */
function openManualAttendanceModal() {
  const empOptions = state.officers.filter((o) => o.role !== "admin").map((o) =>
    `<option value="${o.id}">${o.empId || "EMP"} — ${o.name}</option>`
  ).join("");
  openModal("Mark Employee Attendance (Admin)", `
    <div class="field"><label>Select Employee</label><div class="input-box"><select id="ma-emp">${empOptions}</select></div></div>
    <div class="field"><label>Date</label><div class="input-box"><input id="ma-date" type="date" value="${todayStr()}" /></div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
      <div class="field"><label>Check-In Time</label><div class="input-box"><input id="ma-in" type="time" value="09:30" /></div></div>
      <div class="field"><label>Check-Out Time (Optional)</label><div class="input-box"><input id="ma-out" type="time" value="18:30" /></div></div>
    </div>
    <div class="field"><label>Activity</label><div class="input-box"><select id="ma-act"><option value="Work">Work</option><option value="Field Visit">Field Visit</option><option value="Training">Training</option></select></div></div>
    <button class="btn-primary" onclick="submitManualAttendance()">Save Attendance</button>
  `);
}

async function submitManualAttendance() {
  const userId = document.getElementById("ma-emp").value;
  const date = document.getElementById("ma-date").value;
  const inTime = document.getElementById("ma-in").value;
  const outTime = document.getElementById("ma-out").value;
  const activity = document.getElementById("ma-act").value;
  if (!userId || !date || !inTime) return toast("Select employee, date & check-in time");

  const checkInAt = new Date(`${date}T${inTime}:00`).toISOString();
  const checkOutAt = outTime ? new Date(`${date}T${outTime}:00`).toISOString() : null;

  const newSes = {
    id: "ses-" + Date.now(),
    userId, date, activity, checkInAt, checkOutAt,
    distance: 0, outOfRadius: false, isLate: false, method: "GPS", selfie: null
  };

  if (state.mode === "cloud") {
    try {
      const inserted = await supabaseFetch("/rest/v1/attendance_sessions", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          company_id: state.sessionUser.companyId,
          user_id: userId,
          session_date: date,
          activity_type: activity,
          check_in_at: checkInAt,
          check_out_at: checkOutAt,
          distance_meters: 0,
          out_of_radius: false,
          is_late: false,
          check_in_method: "GPS",
          exception_status: "approved"
        })
      });
      if (inserted[0]) newSes.id = inserted[0].id;
    } catch (e) {
      return toast("Cloud save failed: " + e.message);
    }
  }

  state.sessions.unshift(newSes);
  saveState();
  closeModal();
  renderAll();
  toast("Manual attendance marked!");
}
/* GPS & Map Helpers */
function openLocationMapModal(sessionId) {
  const s = state.sessions.find((x) => x.id === sessionId);
  if (!s) return toast("Session not found");
  const emp = state.officers.find((o) => o.id === s.userId);
  const empName = emp ? emp.name : (s.userId || "Employee");
  const empId = emp && emp.empId ? emp.empId : "";
  const hasGps = s.lat != null && s.lng != null && !isNaN(s.lat) && !isNaN(s.lng);

  if (!hasGps) {
    openModal(`📍 GPS Location — ${empName}`, `
      <div style="text-align:center;padding:24px 12px;">
        <div style="font-size:36px;margin-bottom:10px;">📍❓</div>
        <h3 style="margin:0 0 8px;">No GPS Stamp Captured</h3>
        <p style="color:var(--muted);font-size:13px;margin:0 0 16px;">This check-in was recorded without GPS coordinates (or location was off on device).</p>
        <div style="background:#f8fafc;padding:12px;border-radius:10px;text-align:left;font-size:13px;line-height:1.6;">
          <div><strong>Employee:</strong> ${empName} (${empId})</div>
          <div><strong>Date &amp; Time:</strong> ${s.date} at ${fmtTime(s.checkInAt)}</div>
          <div><strong>Method:</strong> ${s.method || "Standard"}</div>
        </div>
      </div>
    `);
    return;
  }

  const lat = Number(s.lat);
  const lng = Number(s.lng);
  const gmapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
  const distText = s.distance ? `${s.distance} meters away from office` : "Exact location";
  const statusBadge = s.outOfRadius
    ? `<span class="pill pill-orange">Outside Office Radius (${s.distance || 0}m)</span>`
    : `<span class="pill pill-green">Within Office Radius (${s.distance || 0}m)</span>`;

  openModal(`📍 Login Location — ${empName}`, `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;background:#f8fafc;padding:12px 14px;border-radius:10px;border:1px solid #e2e8f0;">
        <div>
          <div style="font-size:15px;font-weight:700;color:#002677;">
            ${empName} <span class="pill pill-orange" style="margin-left:4px;">${empId}</span>
          </div>
          <div style="font-size:12.5px;color:var(--muted);margin-top:2px;">
            🕒 Check-in: <strong>${s.date} at ${fmtTime(s.checkInAt)}</strong> • ${statusBadge}
          </div>
          <div style="font-size:12px;color:#334155;margin-top:4px;">
            📌 <strong>GPS Stamp:</strong> ${lat.toFixed(6)}, ${lng.toFixed(6)} (${distText})
          </div>
        </div>
        <div style="display:flex;gap:6px;">
          <a href="${gmapsUrl}" target="_blank" class="btn-primary btn-sm" style="text-decoration:none;display:inline-flex;align-items:center;gap:4px;">
            🗺️ Google Maps ↗
          </a>
        </div>
      </div>

      <div id="session-map-view" style="width:100%;height:350px;border-radius:12px;background:#e5e7eb;overflow:hidden;border:1px solid #cbd5e1;position:relative;"></div>

      <div style="font-size:11.5px;color:var(--muted);display:flex;justify-content:space-between;align-items:center;">
        <span>Tip: You can zoom and drag the map to inspect nearby landmarks.</span>
        <button class="btn-outline btn-sm" onclick="closeModal()">Close</button>
      </div>
    </div>
  `, true);

  setTimeout(() => {
    initSessionMap(lat, lng, empName, s);
  }, 100);
}

function initSessionMap(lat, lng, empName, s) {
  const container = document.getElementById("session-map-view");
  if (!container) return;
  if (typeof L === "undefined") {
    container.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;text-align:center;padding:20px;">
        <p style="font-size:14px;font-weight:600;margin-bottom:10px;">Location Coordinates: ${lat.toFixed(6)}, ${lng.toFixed(6)}</p>
        <a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" class="btn-primary btn-sm">Open in Google Maps</a>
      </div>`;
    return;
  }

  try {
    if (window.__activeMap) {
      window.__activeMap.remove();
      window.__activeMap = null;
    }
    const map = L.map("session-map-view").setView([lat, lng], 16);
    window.__activeMap = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
    }).addTo(map);

    const empMarker = L.marker([lat, lng]).addTo(map);
    empMarker.bindPopup(`
      <div style="font-family:sans-serif;font-size:12px;">
        <b style="color:#002677;">${empName}</b><br/>
        Check-in: ${fmtTime(s.checkInAt)}<br/>
        GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)}<br/>
        ${s.distance ? `Distance: ${s.distance}m from office` : ""}
      </div>
    `).openPopup();

    const offices = getOfficesList();
    const boundsPoints = [[lat, lng]];

    offices.forEach((off) => {
      boundsPoints.push([off.lat, off.lng]);
      const officeMarker = L.circleMarker([off.lat, off.lng], {
        radius: 8,
        fillColor: "#002677",
        color: "#fff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95
      }).addTo(map);
      officeMarker.bindPopup(`<b>🏢 ${off.name}</b><br>${off.address}<br>Radius: ${off.radius}m`);

      L.circle([off.lat, off.lng], {
        radius: off.radius,
        color: "#2563eb",
        fillColor: "#3b82f6",
        fillOpacity: 0.12,
        weight: 1.5
      }).addTo(map);
    });

    let nearest = offices[0];
    let minDist = Infinity;
    offices.forEach((off) => {
      const d = haversineMeters(lat, lng, off.lat, off.lng);
      if (d < minDist) { minDist = d; nearest = off; }
    });

    L.polyline([[lat, lng], [nearest.lat, nearest.lng]], {
      color: "#e11d48",
      weight: 2,
      dashArray: "6, 6"
    }).addTo(map);

    map.fitBounds(L.latLngBounds(boundsPoints), { padding: [40, 40], maxZoom: 16 });
  } catch (err) {
    console.warn("Session map init error:", err);
  }
}

function initDesktopGpsMap(sessions) {
  initDesktopGpsMapCustom("desktop-gps-map", sessions);
}

function initDesktopGpsMapCustom(containerId, sessions) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (typeof L === "undefined") {
    container.innerHTML = `<div style="text-align:center;padding:40px;color:var(--muted);">Loading Map Library...</div>`;
    return;
  }

  try {
    if (window.__desktopMap && containerId === "desktop-gps-map") {
      window.__desktopMap.remove();
      window.__desktopMap = null;
    }

    const defaultLat = 22.4850486;
    const defaultLng = 88.3339622;
    const map = L.map(containerId).setView([defaultLat, defaultLng], 12);
    if (containerId === "desktop-gps-map") window.__desktopMap = map;
    else window.__activeMap = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
    }).addTo(map);

    const allPoints = [];
    const offices = getOfficesList();

    offices.forEach((off) => {
      allPoints.push([off.lat, off.lng]);

      const hqMarker = L.circleMarker([off.lat, off.lng], {
        radius: 9,
        fillColor: "#002677",
        color: "#ffffff",
        weight: 3,
        opacity: 1,
        fillOpacity: 1
      }).addTo(map);
      hqMarker.bindPopup(`
        <div style="font-family:sans-serif;font-size:12px;">
          <b style="color:#002677;">🏢 ${off.name}</b><br/>
          ${off.address ? `<span style="color:#64748b;">${off.address}</span><br/>` : ""}
          Geofence: ${off.radius}m
        </div>
      `);

      L.circle([off.lat, off.lng], {
        radius: off.radius,
        color: "#2563eb",
        fillColor: "#3b82f6",
        fillOpacity: 0.12,
        weight: 1.5
      }).addTo(map);
    });

    sessions.forEach((s) => {
      const lat = Number(s.lat);
      const lng = Number(s.lng);
      allPoints.push([lat, lng]);

      const emp = state.officers.find((o) => o.id === s.userId);
      const name = emp ? emp.name : (s.userId || "Employee");
      const empId = emp && emp.empId ? emp.empId : "";
      const isOut = s.outOfRadius;

      const marker = L.circleMarker([lat, lng], {
        radius: 8,
        fillColor: isOut ? "#f97316" : "#10b981",
        color: "#ffffff",
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.95
      }).addTo(map);

      marker.bindPopup(`
        <div style="font-family:sans-serif;font-size:12.5px;min-width:160px;">
          <div style="font-weight:700;color:#002677;">${name}</div>
          <div style="font-size:11px;color:#64748b;">${empId} • ${fmtTime(s.checkInAt)}</div>
          <div style="margin-top:4px;font-size:11.5px;">
            ${isOut ? `⚠️ Outside Office (${s.distance || 0}m)` : `📍 In Office (${s.distance || 0}m)`}
          </div>
          <div style="margin-top:6px;">
            <a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" style="font-size:11px;color:#2563eb;text-decoration:none;font-weight:600;">
              Open in Google Maps ↗
            </a>
          </div>
        </div>
      `);
    });

    if (allPoints.length > 0) {
      map.fitBounds(L.latLngBounds(allPoints), { padding: [40, 40], maxZoom: 15 });
    }
  } catch (err) {
    console.warn("GPS map init error:", err);
  }
}

function zoomDesktopMapTo(lat, lng, name, timeStr) {
  if (!window.__desktopMap) return;
  window.__desktopMap.setView([lat, lng], 17, { animate: true });
  L.popup()
    .setLatLng([lat, lng])
    .setContent(`<div style="font-family:sans-serif;font-size:12px;"><b>${name}</b><br/>🕒 ${timeStr}</div>`)
    .openOn(window.__desktopMap);
}

function openTodayGpsMapModal() {
  const t = todayStr();
  const sess = state.sessions.filter((s) => s.date === t && s.lat != null && s.lng != null && !isNaN(s.lat) && !isNaN(s.lng));

  openModal(`🗺️ Today's Live GPS Map (${t})`, `
    <div style="display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--muted);">
        <span>${sess.length} active employee location${sess.length === 1 ? "" : "s"}</span>
        <span>🟢 In Office • 🟠 Remote</span>
      </div>
      <div id="mobile-live-map-view" style="width:100%;height:380px;border-radius:12px;background:#e5e7eb;overflow:hidden;border:1px solid #cbd5e1;position:relative;"></div>
      <div style="display:flex;justify-content:flex-end;">
        <button class="btn-outline btn-sm" onclick="closeModal()">Close</button>
      </div>
    </div>
  `, true);

  setTimeout(() => {
    initDesktopGpsMapCustom("mobile-live-map-view", sess);
  }, 120);
}

setInterval(updateClock, 10000);
updateClock();
if (DEFAULT_CLOUD.url && DEFAULT_CLOUD.anonKey) {
  const b1 = document.getElementById("auth-cloud-bar");
  const b2 = document.getElementById("top-cloud-btn");
  if (b1) b1.classList.add("hidden");
  if (b2) b2.classList.add("hidden");
}
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
if (state.sessionUser) {
  enterApp();
}
