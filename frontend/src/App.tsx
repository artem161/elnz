import React, { useEffect, useMemo, useState } from 'react';

const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'http://localhost:3000/api';

type User = { id: number; username: string; displayName: string; createdAt: string };

function useAuthToken() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const save = (t: string | null) => {
    if (t) localStorage.setItem('token', t);
    else localStorage.removeItem('token');
    setToken(t);
  };
  return { token, setToken: save };
}

async function api(path: string, options?: RequestInit, token?: string | null) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (token) headers['authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) throw new Error((await res.json()).error || 'request_failed');
  return res.json();
}

export default function App() {
  const { token, setToken } = useAuthToken();
  const [userCount, setUserCount] = useState<number>(0);
  const [me, setMe] = useState<User | null>(null);
  const authed = !!token;

  useEffect(() => {
    api('/public/stats').then((d) => setUserCount(d.userCount)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!authed) {
      setMe(null);
      return;
    }
    api('/users/me', { method: 'GET' }, token).then(setMe).catch(() => setToken(null));
  }, [authed, token]);

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <h1>Elanza SaaS PoC</h1>
      <p>Registered users: <b>{userCount}</b></p>

      {!authed ? (
        <AuthPanels onAuthed={(t) => setToken(t)} />
      ) : (
        <AccountPanel me={me} onLogout={() => setToken(null)} token={token!} onUpdated={() => {
          api('/users/me', { method: 'GET' }, token).then(setMe).catch(() => {});
        }} />
      )}
    </div>
  );
}

function AuthPanels({ onAuthed }: { onAuthed: (token: string) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button onClick={() => setMode('register')} disabled={mode === 'register'}>Register</button>
        <button onClick={() => setMode('login')} disabled={mode === 'login'}>Login</button>
      </div>
      {mode === 'register' ? <RegisterForm onAuthed={onAuthed} /> : <LoginForm onAuthed={onAuthed} />}
    </div>
  );
}

function RegisterForm({ onAuthed }: { onAuthed: (token: string) => void }) {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await api('/auth/register', { method: 'POST', body: JSON.stringify({ username, displayName, password }) });
      onAuthed(res.token);
    } catch (err: any) {
      setError(err.message);
    }
  };
  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 8 }}>
      <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
      <input placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
      <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <div style={{ color: 'crimson' }}>{error}</div>}
      <button type="submit">Create account</button>
    </form>
  );
}

function LoginForm({ onAuthed }: { onAuthed: (token: string) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await api('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      onAuthed(res.token);
    } catch (err: any) {
      setError(err.message);
    }
  };
  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 8 }}>
      <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
      <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <div style={{ color: 'crimson' }}>{error}</div>}
      <button type="submit">Login</button>
    </form>
  );
}

function AccountPanel({ me, token, onLogout, onUpdated }: { me: User | null; token: string; onLogout: () => void; onUpdated: () => void }) {
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  useEffect(() => { setDisplayName(me?.displayName || ''); }, [me?.displayName]);
  const update = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/users/me', { method: 'PATCH', body: JSON.stringify({ displayName: displayName || undefined, password: password || undefined }) }, token);
    setPassword('');
    onUpdated();
  };
  const del = async () => {
    await api('/users/me', { method: 'DELETE' }, token);
    onLogout();
  };
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div>
        <div>Logged in as <b>{me?.username}</b></div>
        <div>Display name: <b>{me?.displayName}</b></div>
      </div>
      <form onSubmit={update} style={{ display: 'grid', gap: 8 }}>
        <input placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        <input placeholder="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit">Save changes</button>
          <button type="button" onClick={onLogout}>Logout</button>
          <button type="button" onClick={del} style={{ marginLeft: 'auto', color: 'white', background: 'crimson' }}>Delete account</button>
        </div>
      </form>
    </div>
  );
}


