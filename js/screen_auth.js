// ═══════════════════════════════════════════════════════════════
// MODULE 09 — SCREEN + AUTH + PANEL NAVIGATION JS
// Contains: showScreen(), switchTab(), togglePwd(), user store,
//           doLogin(), doRegister(), enterApp(), doLogout(),
//           showPanel(), Enter-key listener
// ═══════════════════════════════════════════════════════════════

// ── Screen Management ──────────────────────────────────────────
/**
 * Switch the visible full-screen section.
 * @param {string} id  - 'landing' | 'auth' | 'app'
 * @param {string} tab - optional auth tab 'login' | 'register'
 */
function showScreen(id, tab) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
  });
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('active');
  el.style.display = 'flex';
  if (id === 'auth' && tab) switchTab(tab);
}

// ── Auth Tab Toggle ────────────────────────────────────────────
/**
 * Toggle between Login and Register forms.
 * @param {'login'|'register'} t
 */
function switchTab(t) {
  document.getElementById('tab-login').classList.toggle('on', t === 'login');
  document.getElementById('tab-reg').classList.toggle('on', t === 'register');
  document.getElementById('login-form').style.display = t === 'login'    ? 'block' : 'none';
  document.getElementById('reg-form').style.display   = t === 'register' ? 'block' : 'none';
}

// ── Password Eye Toggle ────────────────────────────────────────
/**
 * Show/hide password field.
 * @param {string} id  - input element id
 * @param {HTMLElement} btn - the eye button element
 */
function togglePwd(id, btn) {
  const el = document.getElementById(id);
  el.type = el.type === 'password' ? 'text' : 'password';
  btn.textContent = el.type === 'password' ? '👁️' : '🙈';
}

// ── User Store (localStorage) ──────────────────────────────────
// Key: 'arogya_users_v3' → { [username]: UserObject }
// UserObject: { name, email, username, password(btoa), profile: {}, createdAt }
let users    = JSON.parse(localStorage.getItem('arogya_users_v3') || '{}');
let cu       = null;   // current user object
let auditLog = [];     // session activity log

function saveUsers() {
  localStorage.setItem('arogya_users_v3', JSON.stringify(users));
}

// ── Message Helpers ────────────────────────────────────────────
function showErr(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.style.display = 'block';
  setTimeout(() => el.style.display = 'none', 4000);
}
function showSuc(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.style.display = 'block';
}

// ── Login ──────────────────────────────────────────────────────
function doLogin() {
  const u = document.getElementById('li-user').value.trim();
  const p = document.getElementById('li-pass').value;
  if (!u || !p) { showErr('li-err', '⚠️ Please fill all fields'); return; }

  const found = Object.values(users).find(x => x.username === u || x.email === u);
  if (!found)                      { showErr('li-err', '❌ User not found. Please register first.'); return; }
  if (found.password !== btoa(p))  { showErr('li-err', '❌ Wrong password. Try again.'); return; }

  cu = found;
  auditLog = JSON.parse(localStorage.getItem('arogya_log_' + cu.username) || '[]');
  addAudit('login');
  enterApp();
}

// ── Register ───────────────────────────────────────────────────
function doRegister() {
  const name  = document.getElementById('rg-name').value.trim();
  const email = document.getElementById('rg-email').value.trim();
  const uname = document.getElementById('rg-user').value.trim();
  const pass  = document.getElementById('rg-pass').value;

  if (!name || !email || !uname || !pass) { showErr('rg-err', '⚠️ Please fill all fields'); return; }
  if (pass.length < 8)                    { showErr('rg-err', '⚠️ Password must be 8+ characters'); return; }
  if (!/[A-Z]/.test(pass))                { showErr('rg-err', '⚠️ Password needs 1 uppercase letter'); return; }
  if (!/[0-9]/.test(pass))                { showErr('rg-err', '⚠️ Password needs 1 number'); return; }
  if (!email.includes('@'))               { showErr('rg-err', '⚠️ Enter a valid email'); return; }
  if (users[uname])                       { showErr('rg-err', '❌ Username already taken'); return; }
  if (Object.values(users).find(x => x.email === email)) {
    showErr('rg-err', '❌ Email already registered'); return;
  }

  users[uname] = {
    name, email, username: uname,
    password: btoa(pass),
    profile: {},
    createdAt: new Date().toISOString()
  };
  saveUsers();
  cu = users[uname];
  auditLog = [];
  addAudit('registered');
  showSuc('rg-suc', '✅ Account created! Logging you in...');
  setTimeout(enterApp, 900);
}

// ── Enter App (after login or register) ───────────────────────
function enterApp() {
  // Populate topbar user pill
  document.getElementById('user-av').textContent = cu.name[0].toUpperCase();
  document.getElementById('user-nm').textContent = cu.name;
  document.getElementById('user-em').textContent = cu.email;
  document.getElementById('greet-name').textContent = cu.name.split(' ')[0];

  // If profile exists, pre-render all panels
  if (cu.profile && cu.profile.income) {
    loadProfileForm();
    renderDashboard();
    renderPredictions();
    renderDiet();
    renderTreatments();
    renderEmergency();
    renderSchemes();
    renderSDG();
  }

  loadTreatments();
  document.getElementById('setup-alert').style.display =
    (cu.profile && cu.profile.income) ? 'none' : 'flex';

  showScreen('app');
}

// ── Logout ─────────────────────────────────────────────────────
function doLogout() {
  if (cu) {
    addAudit('logout');
    localStorage.setItem('arogya_log_' + cu.username, JSON.stringify(auditLog));
  }
  cu = null;
  auditLog = [];
  showScreen('landing');
}

// ── Panel Navigation ───────────────────────────────────────────
/**
 * Show a named panel and update sidebar active state.
 * Lazy-renders panel content on first visit.
 * @param {string} name - panel identifier (e.g. 'dashboard', 'predictions')
 */
function showPanel(name) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('on'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('on'));

  const panel = document.getElementById('panel-' + name);
  if (panel) panel.classList.add('on');

  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick') && n.getAttribute('onclick').includes("'" + name + "'"))
      n.classList.add('on');
  });

  // Lazy render on navigation
  if (name === 'predictions' && cu?.profile?.income) renderPredictions();
  if (name === 'emergency'   && cu?.profile?.income) renderEmergency();
  if (name === 'schemes'     && cu?.profile)         renderSchemes();
  if (name === 'sdg'         && cu)                  renderSDG();
  if (name === 'privacy')                            renderAuditLog();
  if (name === 'treatments')                         loadTreatments();
  if (name === 'diet')                               renderDiet();
}

// ── Enter Key Shortcut ─────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const lf = document.getElementById('login-form');
    const rf = document.getElementById('reg-form');
    if (lf && lf.style.display !== 'none') doLogin();
    else if (rf && rf.style.display !== 'none') doRegister();
  }
});
