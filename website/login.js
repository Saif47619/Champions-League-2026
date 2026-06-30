/**
 * login.js — Champions League 2026
 * Authenticates against the backend, saves JWT + user to localStorage.
 */

const API = 'http://localhost:3000';

/* Show / hide password */
const loginPwInp = document.getElementById('loginPw');
document.getElementById('login-eye').addEventListener('click', function () {
  if (loginPwInp.type === 'password') { loginPwInp.type = 'text'; this.textContent = '👁️'; }
  else { loginPwInp.type = 'password'; this.textContent = '🙈'; }
});

function showErr(inp, id, msg) { inp.classList.remove('good'); inp.classList.add('err'); document.getElementById(id).textContent = msg; }
function clearErr(inp, id) { inp.classList.remove('err'); inp.classList.add('good'); document.getElementById(id).textContent = ''; }
function setStatus(msg, type) {
  const box = document.getElementById('f-status');
  box.textContent = msg;
  box.className = 'f-status ' + type;
}

/* Auto-fill if already logged in */
window.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('cl2026_user') || 'null');
  if (user) {
    setStatus(`✅ Already logged in as ${user.name}. Redirecting…`, 'ok');
    setTimeout(() => { window.location.href = user.role === 'admin' ? 'admin.html' : 'profile.html'; }, 1200);
  }
});

document.getElementById('loginForm').addEventListener('submit', async function (e) {
  e.preventDefault();
  let valid = true;

  const emailInp = document.getElementById('loginEmail');
  if (!emailInp.value.trim()) { showErr(emailInp, 'loginEmail-err', 'Email address is required.'); valid = false; }
  else clearErr(emailInp, 'loginEmail-err');

  if (!loginPwInp.value) { showErr(loginPwInp, 'loginPw-err', 'Password is required.'); valid = false; }
  else clearErr(loginPwInp, 'loginPw-err');

  if (!valid) { setStatus('Please fill in all required fields.', 'fail'); return; }

  const btn = this.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'Logging in…';

  try {
    const res  = await fetch(`${API}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailInp.value.trim(), password: loginPwInp.value })
    });
    const data = await res.json();

    if (!res.ok) { setStatus('❌ ' + (data.error || 'Login failed.'), 'fail'); btn.disabled = false; btn.textContent = 'Login'; return; }

    /* ── Persist session ── */
    localStorage.setItem('cl2026_token', data.token);
    localStorage.setItem('cl2026_user',  JSON.stringify(data.user));

    /* Apply saved theme */
    if (data.user.theme) {
      localStorage.setItem('cl2026-theme', data.user.theme);
      document.documentElement.setAttribute('data-theme', data.user.theme);
    }

    setStatus(`✅ Welcome back, ${data.user.name}! Redirecting…`, 'ok');
    setTimeout(() => { window.location.href = data.user.role === 'admin' ? 'admin.html' : 'profile.html'; }, 1000);

  } catch (err) {
    setStatus('⚠️ Cannot reach server. Check if backend is running.', 'fail');
    btn.disabled = false; btn.textContent = 'Login';
  }
});
