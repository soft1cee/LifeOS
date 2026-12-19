const $=s=>document.querySelector(s);
// Support cached HTML from the earlier email form during deployment.
if (!$('#username') && $('#email')) { const field=$('#email'); field.id='username'; field.type='text'; field.autocomplete='username'; field.minLength=3; field.maxLength=32; const label=$('#emailLabel'); if(label) label.id='usernameLabel'; if(!$('#authHelp')) {const help=document.createElement('small');help.id='authHelp';field.form.appendChild(help);} }
const SUPABASE_URL='https://zcwaijovnkuuvmxccbyi.supabase.co';
const SUPABASE_KEY='sb_publishable_IAfdYwgGgVTKtcN-O7C9nA_lEpeK9_-';
const SESSION_KEY='lifeos-auth-v1';
let session=null,authMode='login';
const normalizeUsername=s=>s.trim().toLowerCase();
const accountEmail=username=>username+'@accounts.lifeos.invalid';
async function authRequest(path,body,token){
 const r=await fetch(SUPABASE_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body||{})});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.msg||j.error_description||j.message||j.error||'Authentication failed');return j;
}
async function registerAccount(username,password){
 const r=await fetch(SUPABASE_URL+'/functions/v1/lifeos-register',{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},body:JSON.stringify({username,password})});
 const j=await r.json().catch(()=>({}));if(!r.ok){if(r.status===409)throw new Error(lang==='th'?'Username นี้ถูกใช้แล้ว':'Username unavailable');if(r.status===429)throw new Error(lang==='th'?'สมัครบ่อยเกินไป กรุณาลองใหม่ภายหลัง':'Too many attempts. Try again later.');throw new Error(lang==='th'?'สมัครสมาชิกไม่สำเร็จ กรุณาตรวจสอบข้อมูล':'Registration failed. Check your details.')}
}
function remember(s){session=s;if(s)localStorage.setItem(SESSION_KEY,JSON.stringify(s));else localStorage.removeItem(SESSION_KEY)}
async function refreshSession(){if(!session)return false;if(session.expires_at*1000>Date.now()+60000)return true;try{remember(await authRequest('token?grant_type=refresh_token',{refresh_token:session.refresh_token}));return true}catch{remember(null);return false}}
async function dbRequest(method,body){if(!await refreshSession())throw new Error('Session expired. Please sign in again.');let r=await fetch(SUPABASE_URL+'/rest/v1/lifeos_workspaces'+(method==='GET'?'?select=content&user_id=eq.'+session.user.id:'?on_conflict=user_id'),{method,headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},...(body?{body:JSON.stringify(body)}:{})});if(!r.ok)throw new Error('Cloud sync failed ('+r.status+')');return method==='GET'?r.json():null}
function authLabels(){let th=lang==='th',reg=authMode==='register';$('#authTitle').textContent=reg?(th?'สมัครสมาชิก':'Create account'):(th?'เข้าสู่ระบบ':'Sign in');$('#authHint').textContent=th?'พื้นที่จัดการชีวิตส่วนตัวของคุณ':'Your private personal workspace';$('#usernameLabel').textContent=th?'ชื่อผู้ใช้':'Username';$('#passwordLabel').textContent=th?'รหัสผ่าน':'Password';$('#authSubmit').textContent=$('#authTitle').textContent;$('#authSwitch').textContent=reg?(th?'มีบัญชีแล้ว? เข้าสู่ระบบ':'Have an account? Sign in'):(th?'ยังไม่มีบัญชี? สมัครสมาชิก':'New here? Create account');$('#password').autocomplete=reg?'new-password':'current-password';$('#authHelp').textContent=reg?(th?'ชื่อผู้ใช้ 3–32 ตัวอักษร เริ่มด้วย a–z ใช้ a–z, 0–9 และ _ รหัสผ่านอย่างน้อย 6 ตัวอักษร':'Username: 3–32 characters, starting with a–z, using a–z, 0–9 or _. Password: at least 6 characters.') :''}
async function enterWorkspace(){let result=await dbRequest('GET');data=normalize(result[0]?.content);$('#authScreen').hidden=true;$('#workspace').hidden=false;const username=(session.user.email||'L').split('@')[0];$('#account').textContent=username[0].toUpperCase();$('#account').title=username+' · Sign out';render();tick()}
async function startAuth(){try{session=JSON.parse(localStorage.getItem(SESSION_KEY))}catch{}authLabels();if(await refreshSession()){try{await enterWorkspace()}catch(e){$('#authMessage').textContent=e.message}}}
$('#authForm').onsubmit=async e=>{
 e.preventDefault();$('#authSubmit').disabled=true;$('#authMessage').textContent='';
 try{
  const username=normalizeUsername($('#username').value),password=$('#password').value;
  if(!/^[a-z][a-z0-9_]{2,31}$/.test(username)||password.length<6||new TextEncoder().encode(password).length>72)
   throw new Error(lang==='th'?'ตรวจสอบชื่อผู้ใช้และรหัสผ่าน (6–72 ไบต์)':'Check username and password (6–72 bytes).');
  if(authMode==='register')await registerAccount(username,password);
  let s;try{s=await authRequest('token?grant_type=password',{email:accountEmail(username),password})}catch{throw new Error(lang==='th'?'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง':'Invalid username or password')}
  remember(s);await enterWorkspace();$('#authForm').reset();
 }catch(e){$('#authMessage').textContent=e.message}finally{$('#authSubmit').disabled=false}
};
$('#authSwitch').onclick=()=>{authMode=authMode==='login'?'register':'login';$('#authMessage').textContent='';authLabels()};
$('#account').onclick=async()=>{if(!confirm(lang==='th'?'ออกจากระบบ?':'Sign out?'))return;await syncQueue;try{await authRequest('logout',{},session.access_token)}catch{}remember(null);data=normalize();$('#workspace').hidden=true;$('#authScreen').hidden=false;authMode='login';authLabels()};
