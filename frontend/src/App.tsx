import React, { useEffect, useState } from 'react';

const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'http://localhost:3000/api';

async function api(path: string, options?: RequestInit) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error((await res.json()).error || 'request_failed');
  return res.json();
}

export default function App() {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <h1>Elanza SaaS PoC</h1>

      <CareRequestForm onCreated={() => setReloadKey((k) => k + 1)} />

      <RequestsCalendar reloadKey={reloadKey} onChanged={() => setReloadKey((k) => k + 1)} />

      <OpenCareRequestsList reloadKey={reloadKey} onChanged={() => setReloadKey((k) => k + 1)} />
    </div>
  );
}

function CareRequestForm({ onCreated }: { onCreated: () => void }) {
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
      onCreated();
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

type CareRequestItem = {
  id: number;
  kind: 'household' | 'medical';
  startAt: string;
  endAt: string;
  clientName: string;
  extraInfo: string;
  status: 'open' | 'closed';
};

function RequestsCalendar({ reloadKey, onChanged }: { reloadKey: number; onChanged?: () => void }) {
  const [items, setItems] = useState<CareRequestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cursor, setCursor] = useState<Date>(new Date());
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api('/care-requests/open', { method: 'GET' });
      setItems(res as CareRequestItem[]);
    } catch (err: any) {
      setError(err.message || 'request_failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [reloadKey]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startWeekday = firstOfMonth.getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCursor(new Date(year, month - 1, 1));
  const nextMonth = () => setCursor(new Date(year, month + 1, 1));

  const cells: Array<{ date: Date; inMonth: boolean }> = [];
  // Leading blanks
  for (let i = 0; i < startWeekday; i++) {
    const d = new Date(year, month, i - startWeekday + 1);
    cells.push({ date: d, inMonth: false });
  }
  // Month days
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), inMonth: true });
  }
  // Trailing blanks to complete weeks
  while (cells.length % 7 !== 0) {
    const last = cells[cells.length - 1].date;
    const d = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1);
    cells.push({ date: d, inMonth: false });
  }

  const eventsOnDay = (day: Date) => {
    const startOfDay = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0, 0);
    const endOfDay = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59, 999);
    return items.filter((it) => {
      const start = new Date(it.startAt);
      const end = new Date(it.endAt);
      return start <= endOfDay && end >= startOfDay;
    });
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <h2 style={{ margin: 0 }}>{cursor.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={prevMonth}>&lt;</button>
          <button onClick={nextMonth}>&gt;</button>
        </div>
      </div>
      {loading && <div>Loading calendar…</div>}
      {error && <div style={{ color: 'crimson' }}>{error}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
          <div key={d} style={{ fontWeight: 600, textAlign: 'center', padding: '4px 0' }}>{d}</div>
        ))}
        {cells.map(({ date, inMonth }, idx) => {
          const evs = eventsOnDay(date);
          const isToday = (() => { const t = new Date(); return t.toDateString() === date.toDateString(); })();
          return (
            <div key={idx} style={{
              border: '1px solid #e5e7eb',
              borderRadius: 6,
              minHeight: 78,
              padding: 6,
              background: inMonth ? '#fff' : '#fafafa',
              opacity: inMonth ? 1 : 0.6,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 12, color: '#666' }}>{date.getDate()}</div>
                {isToday && <span style={{ fontSize: 10, color: '#2563eb' }}>today</span>}
              </div>
              <div style={{ display: 'grid', gap: 4, marginTop: 4 }}>
                {evs.slice(0, 3).map((ev) => {
                  const start = new Date(ev.startAt);
                  const end = new Date(ev.endAt);
                  const startTime = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  const endTime = end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  return (
                    <div
                      key={ev.id}
                      style={{
                        fontSize: 12,
                        padding: '2px 4px',
                        borderRadius: 4,
                        background: ev.kind === 'medical' ? '#dbeafe' : '#dcfce7',
                        color: '#111',
                        border: '1px solid #e5e7eb',
                        cursor: 'pointer',
                      }}
                      onClick={() => setSelectedId(ev.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedId(ev.id); }}
                    >
                      <span style={{ color: '#374151' }}>{startTime}–{endTime}</span> {ev.clientName}
                    </div>
                  );
                })}
                {evs.length > 3 && <div style={{ fontSize: 12, color: '#666' }}>+{evs.length - 3} more</div>}
              </div>
            </div>
          );
        })}
      </div>
      {selectedId !== null && (
        <CareRequestDetailsModal id={selectedId} onClose={() => setSelectedId(null)} onApplied={() => { load(); onChanged && onChanged(); }} />
      )}
    </div>
  );
}

function OpenCareRequestsList({ reloadKey, onChanged }: { reloadKey: number; onChanged?: () => void }) {
  const [items, setItems] = useState<CareRequestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api('/care-requests/open', { method: 'GET' });
      setItems(res as CareRequestItem[]);
    } catch (err: any) {
      setError(err.message || 'request_failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [reloadKey]);

  return (
    <div style={{ marginTop: 32 }}>
      <h2>Open care requests</h2>
      {loading && <div>Loading…</div>}
      {error && <div style={{ color: 'crimson' }}>{error}</div>}
      {!loading && items.length === 0 && !error && (
        <div>No open care requests.</div>
      )}
      <div style={{ display: 'grid', gap: 12 }}>
        {items.map((it) => {
          const start = new Date(it.startAt);
          const end = new Date(it.endAt);
          return (
            <div
              key={it.id}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: 8,
                padding: 12,
                background: '#fafafa',
                cursor: 'pointer',
              }}
              onClick={() => setSelectedId(it.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedId(it.id); }}
            >
              <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', marginBottom: 4 }}>
                <div style={{ fontWeight: 600 }}>{it.clientName}</div>
                <span style={{ fontSize: 12, color: '#666', textTransform: 'capitalize' }}>{it.kind}</span>
              </div>
              <div style={{ color: '#111' }}>
                {start.toLocaleString()} → {end.toLocaleString()}
              </div>
              {it.extraInfo && <div style={{ color: '#555', marginTop: 6 }}>{it.extraInfo}</div>}
            </div>
          );
        })}
      </div>

      {selectedId !== null && (
        <CareRequestDetailsModal id={selectedId} onClose={() => setSelectedId(null)} onApplied={() => { load(); onChanged && onChanged(); }} />
      )}
    </div>
  );
}

function CareRequestDetailsModal({ id, onClose, onApplied }: { id: number; onClose: () => void; onApplied: () => void }) {
  const [item, setItem] = useState<CareRequestItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applyLoading, setApplyLoading] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applySuccess, setApplySuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api(`/care-requests/${id}`, { method: 'GET' });
        if (!cancelled) setItem(res as CareRequestItem);
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'request_failed');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => { cancelled = true; };
  }, [id]);

  const start = item ? new Date(item.startAt) : null;
  const end = item ? new Date(item.endAt) : null;

  const apply = async () => {
    setApplyLoading(true);
    setApplyError(null);
    setApplySuccess(false);
    try {
      await api(`/care-requests/${id}/apply`, { method: 'POST' });
      setApplySuccess(true);
      const res = await api(`/care-requests/${id}`, { method: 'GET' });
      setItem(res as CareRequestItem);
      onApplied();
    } catch (err: any) {
      setApplyError(err.message || 'request_failed');
    } finally {
      setApplyLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'white',
          borderRadius: 8,
          width: 'min(640px, 94vw)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
          <div style={{ fontWeight: 600 }}>Care request details</div>
          <button onClick={onClose} style={{ border: 0, background: 'transparent', fontSize: 20, lineHeight: 1, cursor: 'pointer' }} aria-label="Close">×</button>
        </div>
        <div style={{ padding: 16 }}>
          {loading && <div>Loading…</div>}
          {error && <div style={{ color: 'crimson' }}>{error}</div>}
          {(!loading && !error && item) && (
            <div style={{ display: 'grid', gap: 8 }}>
              <div><b>Request ID:</b> {item.id}</div>
              <div><b>Client:</b> {item.clientName}</div>
              <div><b>Kind:</b> <span style={{ textTransform: 'capitalize' }}>{item.kind}</span></div>
              <div><b>Start:</b> {start?.toLocaleString()}</div>
              <div><b>End:</b> {end?.toLocaleString()}</div>
              {item.extraInfo && <div><b>Extra info:</b> {item.extraInfo}</div>}
              <div><b>Status:</b> <span style={{ textTransform: 'capitalize' }}>{item.status}</span></div>

              {applyError && <div style={{ color: 'crimson' }}>{applyError}</div>}
              {applySuccess && <div style={{ color: 'seagreen' }}>Application submitted. This request is now closed.</div>}

              {item.status === 'open' && (
                <div style={{ marginTop: 8 }}>
                  <button onClick={apply} disabled={applyLoading}>
                    {applyLoading ? 'Applying…' : 'Apply as caregiver'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

