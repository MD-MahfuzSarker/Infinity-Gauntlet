/*
 * Infinity Gauntlet - Zero-Day Labs
 * Copyright (c) 2026 Digonto Roy Topu, Jihad Hasan, and Mahfuz Sarker Mahi
 * All Rights Reserved. Unauthorized use, copying, or distribution is prohibited.
 */
(() => {
  const $ = id => document.getElementById(id);
  const STORE_TOKEN = "ig_session", STORE_EMAIL = "ig_email";
  const STORE_ADMIN = "ig-admin";

  const ADMIN_HASH = "65ab7070f6815a80b3e860f61890bebc4adb4156d5e47b9e8244800a2a532d1d";
  let session = null;
  let lastKey = null;

  async function sha256hex(s) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  }

  function setEditAdmin() { try { localStorage.setItem(STORE_ADMIN, "1"); } catch (e) {} document.body.classList.add("admin"); }
  function clearEditAdmin() { try { localStorage.removeItem(STORE_ADMIN); } catch (e) {} document.body.classList.remove("admin"); }

  function saveSession(token, email) {
    try { localStorage.setItem(STORE_TOKEN, token); localStorage.setItem(STORE_EMAIL, email); } catch (e) {}
  }
  function clearSession() {
    try { localStorage.removeItem(STORE_TOKEN); localStorage.removeItem(STORE_EMAIL); } catch (e) {}
  }

  function setState(el, text, ok) {
    el.textContent = text;
    el.className = "access-state" + (ok ? " ok" : "");
  }

  function showDashboard(email) {
    $("loginView").hidden = true;
    $("dashboard").hidden = false;
    setState($("whoami"), "Logged in as " + email, true);
  }

  function showLogin(message) {
    session = null;
    lastKey = null;
    $("dashboard").hidden = true;
    $("loginView").hidden = false;
    $("keyOut").textContent = "—";
    $("copyBtn").disabled = true;
    setState($("loginState"), message || "Not logged in");
  }

  async function doLogin() {
    const email = $("email").value.trim();
    const pw = $("pw").value;
    if (!email || !pw) { setState($("loginState"), "Enter your email and password."); return; }
    setState($("loginState"), "Verifying…");

    let ok = false;
    try {
      ok = (await sha256hex(email.toLowerCase() + ":" + pw)) === ADMIN_HASH;
    } catch (e) {
      setState($("loginState"), "This browser blocked secure login. Open the site over https://, not http://.");
      return;
    }
    if (!ok) { setState($("loginState"), "Wrong email or password."); return; }

    let token = "";
    try {
      const r = await fetch("api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pw })
      });
      const d = await r.json();
      if (!d.error && d.token) token = d.token;
    } catch (e) {  }
    session = token;
    saveSession(token, email);
    setEditAdmin();
    $("pw").value = "";
    setState($("loginState"), token ? "Logged in." : "Logged in - edit mode on.", true);
    showDashboard(email);
  }

  function doLogout() {
    clearSession();
    clearEditAdmin();
    showLogin("Logged out.");
    $("email").value = "";
    $("pw").value = "";
  }

  async function genKey() {
    if (!session) return;
    $("keyOut").textContent = "…";
    try {
      const r = await fetch("api/key", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Session": session },
        body: "{}"
      });
      const d = await r.json();
      if (d.error) {
        $("keyOut").textContent = "—";
        setState($("lockState"), d.message);
        if (d.error === "unauthorized") {
          clearSession();
          showLogin("Session ended — log in again.");
        }
        return;
      }
      lastKey = d.key;
      $("keyOut").textContent = d.key;
      $("copyBtn").disabled = false;
      setState($("lockState"), "Key ready - copy it and submit it on the Tools page.", true);
    } catch (e) { $("keyOut").textContent = "—"; }
  }

  async function copyKey() {
    if (!lastKey) return;
    try {
      await navigator.clipboard.writeText(lastKey);
      $("copyBtn").textContent = "Copied";
      setTimeout(() => { $("copyBtn").textContent = "Copy"; }, 1500);
    } catch (e) {

      const range = document.createRange();
      range.selectNodeContents($("keyOut"));
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }

  $("loginBtn").addEventListener("click", doLogin);
  $("email").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("pw").focus(); } });
  $("pw").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); doLogin(); } });
  $("logoutBtn").addEventListener("click", doLogout);
  $("genKeyBtn").addEventListener("click", genKey);
  $("copyBtn").addEventListener("click", copyKey);

  if (location.protocol === "file:") {
    setState($("loginState"), "The server is not running. Open start-admin.bat in the website folder, then use the page it opens.");
    $("loginBtn").disabled = true;
    $("email").disabled = true;
    $("pw").disabled = true;
  } else {

    let token = null, email = null, admin = null;
    try { token = localStorage.getItem(STORE_TOKEN); email = localStorage.getItem(STORE_EMAIL); admin = localStorage.getItem(STORE_ADMIN); } catch (e) {}
    if (admin === "1" || token) {
      if (token) session = token;
      document.body.classList.add("admin");
      showDashboard(email || "admin");
    }
  }
})();
