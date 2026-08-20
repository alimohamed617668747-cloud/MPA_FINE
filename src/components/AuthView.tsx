import React, { FormEvent, useState } from 'react';
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { AuthUser, loginAccount, requestPasswordReset, resetPassword, signupAccount } from '../api';

type Mode = 'login' | 'signup' | 'forgot' | 'reset';

export default function AuthView({ onAuthenticated }: { onAuthenticated: (token: string, user: AuthUser) => void }) {
  const [mode, setMode] = useState<Mode>('login');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const changeMode = (next: Mode) => { setMode(next); setError(''); setMessage(''); setPassword(''); setConfirmPassword(''); };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'login') {
        const result = await loginAccount(identifier, password);
        onAuthenticated(result.token, result.user);
      } else if (mode === 'signup') {
        if (password !== confirmPassword) throw new Error('Passwords do not match.');
        const result = await signupAccount({ username, email, displayName, password });
        if (result.pending || !result.token) {
          setIdentifier(email.trim() || username.trim());
          setMode('login');
          setPassword(''); setConfirmPassword('');
          setMessage(result.message || 'Registration received. Wait for administrator approval before logging in.');
        } else {
          onAuthenticated(result.token, result.user);
        }
      } else if (mode === 'forgot') {
        if (!identifier.trim()) throw new Error('Enter your Gmail or username.');
        const result = await requestPasswordReset(identifier);
        setMessage(`${result.message}${result.username ? ` Username: ${result.username}.` : ''}`);
        if (result.developmentCode) setCode(result.developmentCode);
        setMode('reset');
      } else {
        if (password !== confirmPassword) throw new Error('Passwords do not match.');
        const result = await resetPassword(identifier, code, password);
        setIdentifier(result.username); setMessage('Password changed. You can now log in.'); setMode('login');
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  };

  const isSignup = mode === 'signup';
  const inputClass = 'w-full rounded-lg border-0 bg-slate-100 px-10 py-3 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-2 focus:ring-slate-900/15';
  const formContent = <div className="w-full max-w-sm px-6 py-8 sm:px-10 lg:px-12">
        <div className="mb-6 flex items-center gap-2 text-slate-900"><ShieldCheck className="h-6 w-6"/><span className="text-sm font-black tracking-wide">PORTSAFE</span></div>
        <h2 className="text-2xl font-black text-slate-900">{mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Find your account' : 'Reset password'}</h2>
        <p className="mt-1 text-sm text-slate-500">{mode === 'login' ? 'Login with your username or Gmail.' : mode === 'signup' ? 'Create your account. A Port Administrator will approve access.' : mode === 'forgot' ? 'Enter your registered Gmail or username.' : 'Enter the 6-digit code sent to your Gmail.'}</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === 'signup' && <><div className="relative"><UserRound className="absolute left-3 top-3.5 h-4 w-4 text-slate-400"/><input className={inputClass} required maxLength={80} placeholder="Full name" value={displayName} onChange={e=>setDisplayName(e.target.value)}/></div><div className="relative"><UserRound className="absolute left-3 top-3.5 h-4 w-4 text-slate-400"/><input className={inputClass} required minLength={3} maxLength={50} placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)}/></div></>}
          {mode === 'signup' && <div className="relative"><Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400"/><input className={inputClass} type="email" placeholder="Gmail (optional, for recovery)" value={email} onChange={e=>setEmail(e.target.value)}/></div>}
          {(mode === 'forgot' || mode === 'reset') && <div className="relative"><Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400"/><input className={inputClass} required placeholder="Registered Gmail or username" value={identifier} onChange={e=>setIdentifier(e.target.value)}/></div>}
          {mode === 'login' && <div className="relative"><UserRound className="absolute left-3 top-3.5 h-4 w-4 text-slate-400"/><input className={inputClass} required placeholder="Username or Gmail" value={identifier} onChange={e=>setIdentifier(e.target.value)}/></div>}
          {mode === 'reset' && <div className="relative"><LockKeyhole className="absolute left-3 top-3.5 h-4 w-4 text-slate-400"/><input className={inputClass} required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="6-digit reset code" value={code} onChange={e=>setCode(e.target.value)}/></div>}
          {(mode === 'login' || mode === 'signup' || mode === 'reset') && <><div className="relative"><LockKeyhole className="absolute left-3 top-3.5 h-4 w-4 text-slate-400"/><input className={inputClass} required minLength={8} type={showPassword?'text':'password'} placeholder={mode === 'reset' ? 'New password' : 'Password'} value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-3.5 text-slate-400">{showPassword?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}</button></div>{mode !== 'login' && <div className="relative"><LockKeyhole className="absolute left-3 top-3.5 h-4 w-4 text-slate-400"/><input className={inputClass} required minLength={8} type={showPassword?'text':'password'} placeholder="Confirm password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></div>}</>}
          {error && <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">{error}</div>}{message && <div className="rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">{message}</div>}
          <button disabled={busy} className="w-full rounded-full bg-slate-900 py-3 text-xs font-black uppercase tracking-[0.18em] text-white shadow-lg transition hover:bg-orange-600 disabled:opacity-60">{busy?'Please wait...':mode==='login'?'Login':mode==='signup'?'Sign up':mode==='forgot'?'Send reset code':'Change password'}</button>
        </form>
        <div className="mt-5 flex items-center justify-between gap-3 text-xs font-bold"><button onClick={()=>changeMode(mode==='signup'?'login':'signup')} className="text-slate-800 hover:text-orange-600 hover:underline">{mode==='signup'?'Already registered? Login':'Create new account'}</button>{mode==='login'&&<button onClick={()=>changeMode('forgot')} className="text-slate-500 hover:text-orange-600 hover:underline">Forgot password?</button>}{(mode==='forgot'||mode==='reset')&&<button onClick={()=>changeMode('login')} className="text-slate-600 hover:underline">Back to login</button>}</div>
      </div>;

  return <div className="min-h-screen bg-[#f1f2f4] flex items-center justify-center p-3 sm:p-8" style={{backgroundImage:'radial-gradient(circle at 15% 15%, rgba(11,59,111,.10), transparent 30%), radial-gradient(circle at 85% 85%, rgba(127,29,29,.10), transparent 30%)'}}>
    <div className="relative w-full max-w-5xl overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_rgba(15,23,42,.18)] lg:min-h-[640px]">
      <div className={`relative z-10 flex min-h-[590px] w-full items-center justify-center bg-white transition-transform duration-700 ease-in-out lg:absolute lg:inset-y-0 lg:left-0 lg:w-1/2 ${isSignup ? 'lg:translate-x-full' : 'lg:translate-x-0'}`}>
        {formContent}
      </div>

      <div className={`relative z-20 min-h-[270px] overflow-hidden text-white transition-transform duration-700 ease-in-out lg:absolute lg:inset-y-0 lg:left-1/2 lg:min-h-full lg:w-1/2 ${isSignup ? 'lg:-translate-x-full' : 'lg:translate-x-0'}`}>
        <div className="absolute inset-0 scale-105 bg-cover bg-center transition-transform duration-700" style={{backgroundImage:"url('https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&q=85&w=1200')"}} />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-slate-900/70 to-blue-950/75" />
        <div className="relative flex min-h-[270px] h-full flex-col items-center justify-center px-8 py-12 text-center lg:min-h-[640px]">
          <div className="mb-5 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur"><ShieldCheck className="h-8 w-8" /></div>
          <h3 className="text-3xl font-black">{isSignup ? 'Welcome back' : 'Hello there'}</h3>
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/75">{isSignup ? 'Already have a PortSafe account? Sign in and continue managing port safety.' : 'Begin your journey using the PortSafe system and manage safety records securely.'}</p>
          <button onClick={()=>changeMode(isSignup?'login':'signup')} className="mt-7 min-w-36 rounded-full border border-white/70 px-7 py-3 text-xs font-black uppercase tracking-[0.18em] transition hover:bg-white hover:text-slate-900">{isSignup?'Login':'Sign up'}</button>
        </div>
      </div>
    </div>
  </div>;
}
