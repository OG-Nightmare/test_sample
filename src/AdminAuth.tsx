import {useEffect,useState,type ReactNode} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {productionData,publicReady} from './config';
import {useStore} from './Store';
export function AdminAuth({children}:{children:ReactNode}){
 const {refreshAdmin,clearPrivate}=useStore();
 const [client,setClient]=useState<SupabaseClient|null>(null);const [state,setState]=useState('loading');
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [code,setCode]=useState('');const [factor,setFactor]=useState('');const [qr,setQr]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 useEffect(()=>{if(!productionData||!publicReady)return;let live=true;let unsubscribe=()=>{};
  import('./supabase').then(({supabase})=>{if(!live)return;setClient(supabase);
   const inspect=async()=>{const {data:{session}}=await supabase.auth.getSession();if(!live)return;if(!session){setState('login');clearPrivate();return}const {data:role,error:roleError}=await supabase.rpc('admin_membership');if(!live)return;if(roleError||!role){setState('denied');clearPrivate();return}const {data:aal}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel();if(!live)return;if(aal?.currentLevel==='aal2'||role.mfa_required===false){setState('ready');await refreshAdmin()}else{const {data}=await supabase.auth.mfa.listFactors();const verified=data?.totp.find(f=>f.status==='verified');if(!live)return;if(verified){setFactor(verified.id);setState('challenge')}else setState('enroll')}};
   const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY')setState('recovery');else if(event!=='TOKEN_REFRESHED')queueMicrotask(()=>void inspect())});unsubscribe=()=>subscription.unsubscribe();void inspect();
  }).catch(()=>setState('unconfigured'));return()=>{live=false;unsubscribe()};
 },[]);
 const run=async(fn:()=>Promise<unknown>)=>{setBusy(true);setError('');try{await fn()}catch{setError('Unable to complete this action. Check your details or request a new recovery link.')}finally{setBusy(false)}};
 if(!productionData)return <>{children}</>;
 if(!publicReady)return <section className="page-hero"><h1>CONTROL ROOM<br/><em>NOT CONFIGURED.</em></h1><p>Production administration remains locked until the database and authentication are configured.</p></section>;
 if(state==='ready')return <><div className="admin-session"><span>SECURE ADMINISTRATOR SESSION</span><button onClick={()=>void run(async()=>{await client!.auth.signOut();clearPrivate();setState('login')})}>LOG OUT</button></div>{children}</>;
 return <section className="section auth-panel"><div className="eyebrow">TORQUE UNLIMITED / SECURE ACCESS</div><h1>CONTROL ROOM.</h1>{state==='loading'?<p role="status">Checking your session…</p>:state==='denied'?<><p>This account is not an authorized administrator.</p><button onClick={()=>void client?.auth.signOut()}>Sign out</button></>:<form onSubmit={e=>{e.preventDefault();void run(async()=>{
  if(state==='login'){const {error}=await client!.auth.signInWithPassword({email,password});if(error)throw error}
  else if(state==='recovery'){const {error}=await client!.auth.updateUser({password});if(error)throw error;await client!.auth.signOut();setState('login');setError('Password updated. Sign in again.')}
  else{const {error}=await client!.auth.mfa.challengeAndVerify({factorId:factor,code});if(error)throw error;setState('ready');await refreshAdmin()}
 })}}>
 {state==='login'&&<label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label>}
 {(state==='login'||state==='recovery')&&<label>{state==='recovery'?'New password':'Password'}<input type="password" autoComplete={state==='recovery'?'new-password':'current-password'} required minLength={state==='recovery'?12:1} value={password} onChange={e=>setPassword(e.target.value)}/></label>}
 {state==='enroll'&&!qr?<><p>Set up an authenticator before accessing inventory. Administrator access requires a second factor.</p><button type="button" className="btn primary" disabled={busy} onClick={()=>void run(async()=>{const factors=await client!.auth.mfa.listFactors();for(const f of factors.data?.all||[])if(f.status==='unverified')await client!.auth.mfa.unenroll({factorId:f.id});const {data,error}=await client!.auth.mfa.enroll({factorType:'totp',friendlyName:'Torque control room'});if(error)throw error;setFactor(data.id);setQr(data.totp.qr_code)})}>SET UP AUTHENTICATOR</button></>:null}
 {qr&&<img className="auth-qr" src={qr} alt="Scan this code with your authenticator app"/>}
 {(state==='challenge'||qr)&&<label>Authenticator code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required value={code} onChange={e=>setCode(e.target.value)} maxLength={6}/></label>}
 {(state!=='enroll'||qr)&&<button className="btn primary" disabled={busy}>{busy?'PLEASE WAIT…':state==='login'?'SIGN IN':state==='recovery'?'UPDATE PASSWORD':'VERIFY'}</button>}
 {state==='login'&&<button type="button" className="text-link" disabled={busy||!email} onClick={()=>void run(async()=>{const {error}=await client!.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/admin'});if(error)throw error;setError('If this account exists, a recovery email has been requested.')})}>RESET PASSWORD</button>}
 </form>}{error&&<p role="alert">{error}</p>}<p>Accounts are created by the owner. Public registration is disabled.</p></section>;
}
