const $=s=>document.querySelector(s);
const SUPABASE_URL='https://zcwaijovnkuuvmxccbyi.supabase.co';
const SUPABASE_KEY='sb_publishable_IAfdYwgGgVTKtcN-O7C9nA_lEpeK9_-';
const SESSION_KEY='lifeos-auth-v1';
let session=null, authMode='login';
async function authRequest(path,body,token){
 const r=await fetch(SUPABASE_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body||{})});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.msg||j.error_description||j.message||j.error||'Authentication failed');return j;
}
function remember(s){session=s;if(s)localStorage.setItem(SESSION_KEY,JSON.stringify(s));else localStorage.removeItem(SESSION_KEY)}
async function refreshSession(){if(!session)return false;if(session.expires_at*1000>Date.now()+60000)return true;try{remember(await authRequest('token?grant_type=refresh_token',{refresh_token:session.refresh_token}));return true}catch{remember(null);return false}}
async function dbRequest(method,body){if(!await refreshSession())throw new Error('Session expired. Please sign in again.');let r=await fetch(SUPABASE_URL+'/rest/v1/lifeos_workspaces'+(method==='GET'?'?select=content&user_id=eq.'+session.user.id:'?on_conflict=user_id'),{method,headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},...(body?{body:JSON.stringify(body)}:{})});if(!r.ok)throw new Error('Cloud sync failed ('+r.status+')');return method==='GET'?r.json():null}
function authLabels(){let th=lang==='th', reg=authMode==='register';$('#authTitle').textContent=reg?(th?'สมัครสมาชิก':'Create account'):(th?'เข้าสู่ระบบ':'Sign in');$('#authHint').textContent=th?'พื้นที่จัดการชีวิตส่วนตัวของคุณ':'Your private personal workspace';$('#emailLabel').textContent=th?'อีเมล':'Email';$('#passwordLabel').textContent=th?'รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)':'Password (at least 8 characters)';$('#authSubmit').textContent=$('#authTitle').textContent;$('#authSwitch').textContent=reg?(th?'มีบัญชีแล้ว? เข้าสู่ระบบ':'Have an account? Sign in'):(th?'ยังไม่มีบัญชี? สมัครสมาชิก':'New here? Create account')}
async function enterWorkspace(){let result=await dbRequest('GET');data=normalize(result[0]?.content);$('#authScreen').hidden=true;$('#workspace').hidden=false;$('#account').textContent=(session.user.email||'L')[0].toUpperCase();$('#account').title=session.user.email+' · Sign out';render();tick()}
async function startAuth(){
 try{session=JSON.parse(localStorage.getItem(SESSION_KEY))}catch{}
 const hash=new URLSearchParams(location.hash.slice(1));
 if(hash.get('access_token')){const s={access_token:hash.get('access_token'),refresh_token:hash.get('refresh_token'),expires_at:Math.floor(Date.now()/1000)+Number(hash.get('expires_in')||3600)};try{let r=await fetch(SUPABASE_URL+'/auth/v1/user',{headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+s.access_token}});if(!r.ok)throw Error();s.user=await r.json();remember(s)}catch{remember(null)}history.replaceState(null,'',location.pathname+location.search)}
 authLabels();if(await refreshSession()){try{await enterWorkspace()}catch(e){$('#authMessage').textContent=e.message}}
}
$('#authForm').onsubmit=async e=>{e.preventDefault();$('#authSubmit').disabled=true;$('#authMessage').textContent='';try{let reg=authMode==='register';let s=await authRequest(reg?'signup?redirect_to='+encodeURIComponent(location.origin+location.pathname):'token?grant_type=password',{email:$('#email').value,password:$('#password').value});if(s.access_token){remember(s);await enterWorkspace();$('#authForm').reset()}else $('#authMessage').textContent=lang==='th'?'กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ':'Check your email to confirm your account.'}catch(e){$('#authMessage').textContent=e.message}finally{$('#authSubmit').disabled=false}};
$('#authSwitch').onclick=()=>{authMode=authMode==='login'?'register':'login';$('#authMessage').textContent='';authLabels()};
$('#account').onclick=async()=>{if(!confirm(lang==='th'?'ออกจากระบบ?':'Sign out?'))return;await syncQueue;try{await authRequest('logout',{},session.access_token)}catch{}remember(null);data=normalize();$('#workspace').hidden=true;$('#authScreen').hidden=false;authMode='login';authLabels()};
