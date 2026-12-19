const $=s=>document.querySelector(s);
// Support cached HTML from the earlier email form during deployment.
if (!$('#username') && $('#email')) { const field=$('#email'); field.id='username'; field.type='text'; field.autocomplete='username'; field.minLength=3; field.maxLength=32; const label=$('#emailLabel'); if(label) label.id='usernameLabel'; if(!$('#authHelp')) {const help=document.createElement('small');help.id='authHelp';field.form.appendChild(help);} }
const SUPABASE_URL='https://zcwaijovnkuuvmxccbyi.supabase.co';
const SUPABASE_KEY='sb_publishable_IAfdYwgGgVTKtcN-O7C9nA_lEpeK9_-';
const SESSION_KEY='lifeos-auth-v1';
let session=null,authMode='login',workspaceOwner=null,workspaceUsername='';
const normalizeUsername=s=>s.trim().toLowerCase();
const accountEmail=username=>username+'@accounts.lifeos.invalid';
async function authRequest(path,body,token){
 const r=await fetch(SUPABASE_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body||{})});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.msg||j.error_description||j.message||j.error||'Authentication failed');return j;
}
async function registerAccount(username,password){
 const r=await fetch(SUPABASE_URL+'/functions/v1/lifeos-register',{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},body:JSON.stringify({username,password})});
 const j=await r.json().catch(()=>({}));if(!r.ok){if(r.status===409)throw new Error(t('Username unavailable'));if(r.status===429)throw new Error(t('Too many attempts. Try again later.'));throw new Error(t('Registration failed. Check your details.'))}
}
function remember(s){session=s;if(s)localStorage.setItem(SESSION_KEY,JSON.stringify(s));else localStorage.removeItem(SESSION_KEY)}
async function refreshSession(){if(!session)return false;if(session.expires_at*1000>Date.now()+60000)return true;try{remember(await authRequest('token?grant_type=refresh_token',{refresh_token:session.refresh_token}));return true}catch{remember(null);return false}}
let workspaceVersion=null;
async function dbRequest(method,body){
 if(!await refreshSession())throw new Error(t('Session expired. Please sign in again.'));
 const uid=session.user.id;
 const base=SUPABASE_URL+'/rest/v1/lifeos_workspaces';
 let url=base,verb=method;
 if(method==='GET')url+='?select=content,updated_at&user_id=eq.'+uid;
 else if(workspaceVersion){verb='PATCH';url+='?user_id=eq.'+uid+'&updated_at=eq.'+encodeURIComponent(workspaceVersion)}
 const r=await fetch(url,{method:verb,headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json',Prefer:'return=representation'},...(body?{body:JSON.stringify(body)}:{})});
 if(!r.ok){if(r.status===409)throw Error('Workspace changed on another device');throw Error('Cloud sync failed ('+r.status+')')}
 const result=await r.json();
 if(method==='GET')return result;
 if(!result.length)throw Error('Workspace changed on another device');
 workspaceVersion=result[0].updated_at;return null;
}
function authLabels(){
 const reg=authMode==='register';
 $('#authTitle').textContent=t(reg?'Create account':'Sign in');
 $('#authHint').textContent=t('Your private personal workspace');
 $('#usernameLabel').textContent=t('Username');$('#passwordLabel').textContent=t('Password');
 $('#authSubmit').textContent=$('#authTitle').textContent;
 $('#authSwitch').textContent=t(reg?'Have an account? Sign in':'New here? Create account');
 $('#password').autocomplete=reg?'new-password':'current-password';
 $('#authHelp').textContent=reg?t('Username and password rules'):'';
}
async function enterWorkspace(){let result=await dbRequest('GET');workspaceVersion=result[0]?.updated_at||null;data=normalize(result[0]?.content);workspaceOwner=session.user.id;workspaceUsername=(session.user.email||'').split('@')[0];applyPreferences();$('#authScreen').hidden=true;$('#workspace').hidden=false;render();tick()}
async function startAuth(){try{session=JSON.parse(localStorage.getItem(SESSION_KEY))}catch{}authLabels();if(await refreshSession()){try{await enterWorkspace()}catch(e){$('#authMessage').textContent=e.message}}}
$('#authForm').onsubmit=async e=>{
 e.preventDefault();$('#authSubmit').disabled=true;$('#authMessage').textContent='';
 try{
  const username=normalizeUsername($('#username').value),password=$('#password').value;
  if(!/^[a-z][a-z0-9_]{2,31}$/.test(username)||password.length<6||new TextEncoder().encode(password).length>72)
   throw new Error(t('Check username and password (6–72 bytes).'));
  if(authMode==='register')await registerAccount(username,password);
  let s;try{s=await authRequest('token?grant_type=password',{email:accountEmail(username),password})}catch{throw new Error(t('Invalid username or password'))}
  remember(s);await enterWorkspace();$('#authForm').reset();
 }catch(e){$('#authMessage').textContent=e.message}finally{$('#authSubmit').disabled=false}
};
$('#authSwitch').onclick=()=>{authMode=authMode==='login'?'register':'login';$('#authMessage').textContent='';authLabels()};
async function signOut(){
 if(!confirm(t('Sign out')+'?'))return;
 await syncQueue;
 if(syncFailed&&!confirm(t('Sync failed. Retry')+' · '+t('Sign out')+'?'))return;
 try{if(session)await authRequest('logout?scope=local',{},session.access_token)}catch{}
 remember(null);workspaceVersion=null;workspaceOwner=null;data=normalize();syncFailed=false;syncConflict=false;syncStatus();$('#workspace').hidden=true;$('#authScreen').hidden=false;authMode='login';active='Dashboard';authLabels();
}
$('#account').onclick=()=>{active='Settings';render()};
function openReauth(){
 $('#reauthTitle').textContent=t('Sign in')+' · '+workspaceUsername;
 $('#reauthLabel').textContent=t('Current password');
 $('#reauthSubmit').textContent=t('Sign in');
 $('#reauthMessage').textContent='';$('#reauthForm').reset();$('#reauthDialog').showModal();
}
$('#closeReauth').onclick=()=>$('#reauthDialog').close();
$('#reauthForm').onsubmit=async e=>{
 e.preventDefault();const button=$('#reauthSubmit');button.disabled=true;
 try{
  const password=new FormData(e.target).get('password');
  const next=await authRequest('token?grant_type=password',{email:accountEmail(workspaceUsername),password});
  if(next.user.id!==workspaceOwner)throw Error();
  remember(next);$('#reauthDialog').close();await save();
 }catch{$('#reauthMessage').textContent=t('Invalid current password')}
 finally{button.disabled=false}
};
