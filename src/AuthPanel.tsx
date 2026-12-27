import {useState} from 'react';
import {backend,cloudAssets,cloudConfigured,myRole,type CloudAsset,type AppRole} from './backend';
type Props={onImport:(assets:CloudAsset[])=>void};
export default function AuthPanel({onImport}:Props){
 const[email,setEmail]=useState('');const[password,setPassword]=useState('');const[role,setRole]=useState<AppRole|null>(null);const[status,setStatus]=useState('');const[busy,setBusy]=useState(false);
 async function run(kind:'signIn'|'signUp'|'signOut'|'load'){
  if(!backend)return;setBusy(true);setStatus('');
  try{
   if(kind==='signIn'){const {error}=await backend.auth.signIn.email({email,password});if(error)throw error;setRole(await myRole());setStatus('Signed in. Cloud access is governed by PostgreSQL policies.');}
   if(kind==='signUp'){const {error}=await backend.auth.signUp.email({email,password,name:email.split('@')[0]});if(error)throw error;setStatus('Account requested. Verify your email if prompted, then sign in.');}
   if(kind==='signOut'){const {error}=await backend.auth.signOut();if(error)throw error;setRole(null);setStatus('Signed out.');}
   if(kind==='load'){const rows=await cloudAssets();onImport(rows);setStatus(`Loaded ${rows.length} cloud assets for your authorised account.`);}
  }catch(e){setStatus(e instanceof Error?e.message:'Request failed');}finally{setBusy(false)}
 }
 return <section className="cloud-panel" aria-label="Amplify cloud authentication"><div><strong>Amplify Cloud Workspace</strong><p>{cloudConfigured?'Cloud backend configured. Sign in to access private assets.':'Local demo mode. Initialise and run the Amplify full-stack backend to enable sign-in.'}</p></div>{cloudConfigured&&<div className="cloud-controls">{role===null?<><input type="email" aria-label="Email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" aria-label="Password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)}/><button disabled={busy} onClick={()=>run('signIn')}>Sign in</button><button disabled={busy} onClick={()=>run('signUp')}>Register</button></>:<><span className="pill">Role: {role}</span><button disabled={busy} onClick={()=>run('load')}>Load my cloud assets</button><button disabled={busy} onClick={()=>run('signOut')}>Sign out</button></>}</div>}<p role="status">{status}</p></section>
}
