const avatars=['◈','🌿','🌙','☀️','🪐','🐼','🦊','🐱'];
const themeMedia=matchMedia('(prefers-color-scheme: light)');
function applyTheme(theme){
  const chosen=theme||'dark';
  document.documentElement.dataset.theme=chosen==='system'?(themeMedia.matches?'light':'dark'):chosen;
}
themeMedia.addEventListener('change',()=>{if(data.preferences?.theme==='system')applyTheme('system')});
function applyPreferences(){
  const prefs=data.preferences||{};
  lang=prefs.language||localStorage.getItem('lifeos-lang')||'th';
  document.documentElement.lang=lang;localStorage.setItem('lifeos-lang',lang);
  applyTheme(prefs.theme||'dark');
}
async function updatePreferences(patch){
  data.preferences={...data.preferences,...patch};applyPreferences();
  localStorage.setItem('lifeos-theme',data.preferences.theme||'dark');
  render();return save();
}
function renderSettings(){
  const p=data.profile||{},prefs=data.preferences||{},user=session?.user;
  const username=(user?.email||'').split('@')[0];
  const profile=card(head('Profile')+'<form id="profileForm" class="settings-form"><label>'+t('Display name')+'<input name="displayName" maxlength="60" value="'+esc(p.displayName||username)+'" required></label><label>'+t('Username')+'<input value="'+esc(username)+'" disabled></label><label>'+t('Avatar')+'<select name="avatar">'+avatars.map(a=>'<option '+(a===(p.avatar||'◈')?'selected':'')+'>'+a+'</option>').join('')+'</select></label><p>'+t('Created')+' · '+esc(user?.created_at?dateLabel(bangkokDate(new Date(user.created_at))):'—')+'</p><button class="primary" type="submit">'+t('Save')+'</button></form>');
  const appearance=card(head('Appearance')+'<form id="prefsForm" class="settings-form"><label>'+t('Theme')+'<select name="theme">'+['Dark','Light','System'].map(x=>'<option value="'+x.toLowerCase()+'" '+(x.toLowerCase()===(prefs.theme||'dark')?'selected':'')+'>'+t(x)+'</option>').join('')+'</select></label><label>'+t('Language')+'<select name="language">'+[['th','Thai'],['en','English']].map(([v,l])=>'<option value="'+v+'" '+(v===lang?'selected':'')+'>'+t(l)+'</option>').join('')+'</select></label><button class="primary" type="submit">'+t('Save')+'</button></form>');
  const security=card(head('Security')+'<form id="passwordForm" class="settings-form">'+['Current password','New password','Confirm password'].map((l,i)=>'<label>'+t(l)+'<input name="p'+i+'" type="password" minlength="6" autocomplete="'+(i?'new-password':'current-password')+'" required></label>').join('')+'<button class="primary" type="submit">'+t('Change password')+'</button></form><div class="security-actions"><button data-settings="signout">'+t('Sign out')+'</button><button class="danger" data-settings="delete">'+t('Delete account')+'</button></div>','full');
  return '<div class="intro"><h1>'+t('Settings')+'</h1></div><div class="grid">'+profile+appearance+security+'</div>';
}
document.addEventListener('submit',async e=>{
  const form=e.target;if(!['profileForm','prefsForm','passwordForm','deleteAccountForm'].includes(form.id))return;
  e.preventDefault();const button=form.querySelector('[type=submit]');button.disabled=true;
  try{
    const v=Object.fromEntries(new FormData(form));
    if(form.id==='profileForm'){data.profile={...data.profile,displayName:v.displayName.trim(),avatar:v.avatar};if(await save()){render();toast(t('Saved'))}}
    if(form.id==='prefsForm'){if(await updatePreferences(v))toast(t('Preferences saved'))}
    if(form.id==='passwordForm'){
      if(v.p1!==v.p2)throw Error(t('Password mismatch'));
      if(v.p1.length<6||new TextEncoder().encode(v.p1).length>72)throw Error(t('Password length must be 6–72 bytes'));
      let verified;try{verified=await authRequest('token?grant_type=password',{email:session.user.email,password:v.p0})}catch{throw Error(t('Invalid current password'))}
      const r=await fetch(SUPABASE_URL+'/auth/v1/user',{method:'PUT',headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+verified.access_token,'Content-Type':'application/json'},body:JSON.stringify({password:v.p1})});
      if(!r.ok)throw Error(t('Password change failed'));remember(verified);form.reset();toast(t('Password changed'));
    }
    if(form.id==='deleteAccountForm'){
      const username=(session.user.email||'').split('@')[0];
      if(v.confirm!==username)throw Error(t('Enter your username to confirm'));
      await syncQueue;
      if(!await refreshSession())throw Error(t('Session expired. Please sign in again.'));
      const r=await fetch(SUPABASE_URL+'/functions/v1/lifeos-delete-account',{method:'POST',headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({password:v.password})});
      if(!r.ok)throw Error(t('Account deletion failed'));
      remember(null);workspaceVersion=null;workspaceOwner=null;data=normalize();$('#deleteDialog').close();$('#workspace').hidden=true;$('#authScreen').hidden=false;active='Dashboard';authLabels();
    }
  }catch(err){toast(err.message)}finally{button.disabled=false}
});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-settings]');if(!b)return;
  if(b.dataset.settings==='signout')await signOut();
  if(b.dataset.settings==='delete'){
    const username=(session.user.email||'').split('@')[0];
    $('#deleteTitle').textContent=t('Delete account');
    $('#deleteWarning').textContent=t('Delete your account and all its data?');
    $('#confirmLabel').textContent=t('Username')+' · '+username;
    $('#deletePasswordLabel').textContent=t('Current password');
    $('#deleteSubmit').textContent=t('Delete account');
    $('#deleteAccountForm').reset();$('#deleteDialog').showModal();
  }
  if(b.dataset.settings==='cancel-delete')$('#deleteDialog').close();
});
