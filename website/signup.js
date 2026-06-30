/**
 * signup.js — Champions League 2026
 * Full validation + real API signup + localStorage session
 */
const API = 'http://localhost:3000';

function showErr(inp, id, msg){ inp.classList.remove('good'); inp.classList.add('err'); document.getElementById(id).textContent = msg; }
function clearErr(inp, id){ inp.classList.remove('err'); inp.classList.add('good'); document.getElementById(id).textContent = ''; }
function setStatus(msg, type){ const b=document.getElementById('f-status'); b.textContent=msg; b.className='f-status '+type; }

/* Redirect if already logged in */
window.addEventListener('DOMContentLoaded', () => {
  const u = JSON.parse(localStorage.getItem('cl2026_user')||'null');
  if(u){ setStatus('Already signed in as '+u.name+'. Redirecting…','ok'); setTimeout(()=>{ window.location.href = u.role==='admin'?'admin.html':'profile.html'; },1000); }
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const emailInp = document.getElementById('email');
emailInp.addEventListener('input', function(){
  const v=this.value.trim();
  if(!v){ this.classList.remove('err','good'); document.getElementById('email-err').textContent=''; document.getElementById('email-ok').textContent=''; return; }
  if(EMAIL_RE.test(v)){ this.classList.remove('err'); this.classList.add('good'); document.getElementById('email-err').textContent=''; document.getElementById('email-ok').textContent='✅ Valid Email'; }
  else{ this.classList.remove('good'); this.classList.add('err'); document.getElementById('email-err').textContent='❌ Invalid Email Format'; document.getElementById('email-ok').textContent=''; }
});

const pwInp=document.getElementById('password');
const strFill=document.getElementById('str-fill');
const strText=document.getElementById('str-text');
function scorePw(pw){ let s=0; if(pw.length>=8)s++; if(/[A-Z]/.test(pw))s++; if(/[a-z]/.test(pw))s++; if(/[0-9]/.test(pw))s++; if(/[@#$%^&*!()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(pw))s++; return s; }
pwInp.addEventListener('input',function(){
  const pw=this.value; if(!pw){ strFill.style.width='0'; strText.textContent=''; return; }
  const s=scorePw(pw);
  if(s<=2){ strFill.style.width='28%'; strFill.style.background='#e74c3c'; strText.textContent='Weak'; strText.style.color='#e74c3c'; }
  else if(s<=3){ strFill.style.width='60%'; strFill.style.background='#e67e22'; strText.textContent='Medium'; strText.style.color='#e67e22'; }
  else{ strFill.style.width='100%'; strFill.style.background='#00cc68'; strText.textContent='Strong'; strText.style.color='#00cc68'; }
});

const confirmInp=document.getElementById('confirmPw');
confirmInp.addEventListener('input',function(){
  if(!this.value){ this.classList.remove('err','good'); document.getElementById('confirmPw-err').textContent=''; return; }
  if(this.value===pwInp.value) clearErr(this,'confirmPw-err'); else showErr(this,'confirmPw-err','Passwords do not match.');
});

function makeToggle(inputId,btnId){ const inp=document.getElementById(inputId),btn=document.getElementById(btnId); btn.addEventListener('click',function(){ if(inp.type==='password'){inp.type='text';this.textContent='👁️';}else{inp.type='password';this.textContent='🙈';} }); }
makeToggle('password','eye1');
makeToggle('confirmPw','eye2');

document.getElementById('signupForm').addEventListener('submit', async function(e){
  e.preventDefault();
  let valid=true;
  const fn=document.getElementById('firstName'); if(!fn.value.trim()){showErr(fn,'firstName-err','First name is required.');valid=false;}else clearErr(fn,'firstName-err');
  const ln=document.getElementById('lastName');  if(!ln.value.trim()){showErr(ln,'lastName-err','Last name is required.');valid=false;}else clearErr(ln,'lastName-err');
  const ag=document.getElementById('age'); const av=ag.value.trim();
  if(!av){showErr(ag,'age-err','Age is required.');valid=false;}
  else if(isNaN(av)||Number(av)<=0||!Number.isInteger(Number(av))){showErr(ag,'age-err','Enter a valid age.');valid=false;}
  else clearErr(ag,'age-err');
  const ev=emailInp.value.trim();
  if(!ev){showErr(emailInp,'email-err','Email is required.');document.getElementById('email-ok').textContent='';valid=false;}
  else if(!EMAIL_RE.test(ev)){showErr(emailInp,'email-err','❌ Invalid Email Format');document.getElementById('email-ok').textContent='';valid=false;}
  else{clearErr(emailInp,'email-err');document.getElementById('email-ok').textContent='✅ Valid Email';}
  const pv=pwInp.value;
  if(!pv){showErr(pwInp,'password-err','Password is required.');valid=false;}
  else if(pv.length<8){showErr(pwInp,'password-err','Minimum 8 characters required.');valid=false;}
  else if(!/[A-Z]/.test(pv)){showErr(pwInp,'password-err','Must include at least 1 uppercase letter.');valid=false;}
  else if(!/[a-z]/.test(pv)){showErr(pwInp,'password-err','Must include at least 1 lowercase letter.');valid=false;}
  else if(!/[0-9]/.test(pv)){showErr(pwInp,'password-err','Must include at least 1 number.');valid=false;}
  else if(!/[@#$%^&*!()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(pv)){showErr(pwInp,'password-err','Must include at least 1 special character.');valid=false;}
  else clearErr(pwInp,'password-err');
  const cv=confirmInp.value;
  if(!cv){showErr(confirmInp,'confirmPw-err','Please confirm your password.');valid=false;}
  else if(cv!==pv){showErr(confirmInp,'confirmPw-err','Passwords do not match.');valid=false;}
  else clearErr(confirmInp,'confirmPw-err');
  if(!valid){ setStatus('Please fix the errors above before continuing.','fail'); return; }

  const btn=this.querySelector('button[type=submit]');
  btn.disabled=true; btn.textContent='Creating account…';
  try {
    const name=fn.value.trim()+' '+ln.value.trim();
    const res=await fetch(`${API}/api/auth/signup`,{
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({ name, email:ev, password:pv, age:av, country: (document.getElementById('country')||{}).value||'', favoriteGame:(document.getElementById('favGame')||{}).value||'' })
    });
    const data=await res.json();
    if(!res.ok){ setStatus('❌ '+(data.error||'Signup failed.'),'fail'); btn.disabled=false; btn.textContent='Create Account'; return; }
    localStorage.setItem('cl2026_token', data.token);
    localStorage.setItem('cl2026_user',  JSON.stringify(data.user));
    setStatus('🎉 Account created! Welcome, '+data.user.name+'! Redirecting…','ok');
    setTimeout(()=>{ window.location.href='profile.html'; },1200);
  } catch(err){
    setStatus('⚠️ Cannot reach server. Is the backend running on port 3000?','fail');
    btn.disabled=false; btn.textContent='Create Account';
  }
});
