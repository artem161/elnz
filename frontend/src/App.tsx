import React, { useState } from 'react';

const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'http://localhost:3000/api';

async function api(path: string, options?: RequestInit) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) throw new Error((await res.json()).error || 'request_failed');
  return res.json();
}

export default function App() {
  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <h1>Elanza SaaS PoC</h1>

      <CareRequestForm />
    </div>
  );
}

function CareRequestForm() {
  const [kind, setKind] = useState<'household' | 'medical'>('household');
  const [startAt, setStartAt] = useState(''); // datetime-local (YYYY-MM-DDTHH:mm)
  const [endAt, setEndAt] = useState('');
  const [clientName, setClientName] = useState('');
  const [extraInfo, setExtraInfo] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<number | null>(null);

  const toIso = (value: string) => new Date(value).toISOString();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedId(null);
    setSubmitting(true);
    try {
      const payload = {
        kind,
        startAt: toIso(startAt),
        endAt: toIso(endAt),
        clientName,
        extraInfo: extraInfo || undefined
      };
      const res = await api('/care-requests', { method: 'POST', body: JSON.stringify(payload) });
      setCreatedId(res.id);
      // Reset form after success
      setKind('household');
      setStartAt('');
      setEndAt('');
      setClientName('');
      setExtraInfo('');
    } catch (err: any) {
      setError(err.message || 'request_failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ marginTop: 24 }}>
      <h2>Create care request</h2>
      <form onSubmit={submit} style={{ display: 'grid', gap: 8 }}>
        <label style={{ display: 'grid', gap: 4 }}>
          <span>Kind</span>
          <select value={kind} onChange={(e) => setKind(e.target.value as 'household' | 'medical')} required>
            <option value="household">Household</option>
            <option value="medical">Medical</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: 4 }}>
          <span>Start at</span>
          <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} required />
        </label>

        <label style={{ display: 'grid', gap: 4 }}>
          <span>End at</span>
          <input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} required />
        </label>

        <label style={{ display: 'grid', gap: 4 }}>
          <span>Client name</span>
          <input placeholder="Client name" value={clientName} onChange={(e) => setClientName(e.target.value)} required />
        </label>

        <label style={{ display: 'grid', gap: 4 }}>
          <span>Extra info (optional)</span>
          <textarea placeholder="Any additional details" value={extraInfo} onChange={(e) => setExtraInfo(e.target.value)} rows={4} />
        </label>

        {error && <div style={{ color: 'crimson' }}>{error}</div>}
        {createdId !== null && <div style={{ color: 'seagreen' }}>Created care request with id: <b>{createdId}</b></div>}

        <button type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Create request'}</button>
      </form>
    </div>
  );
}

