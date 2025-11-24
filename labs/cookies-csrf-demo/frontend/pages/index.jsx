import { useState } from 'react';
import Cookies from 'js-cookie';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const text = await response.text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    payload = text;
  }

  return { ok: response.ok, status: response.status, payload };
}

export default function Home() {
  const [log, setLog] = useState([]);

  const pushLog = (entry) => setLog((prev) => [{ ts: Date.now(), ...entry }, ...prev].slice(0, 8));

  const handleLogin = async () => {
    const res = await request('/api/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'demo-user' })
    });
    pushLog({ action: 'Login', res });
  };

  const handleTransfer = async () => {
    const token = Cookies.get('XSRF-TOKEN');
    const res = await request('/api/transfer', {
      method: 'POST',
      headers: {
        'X-XSRF-TOKEN': token
      },
      body: JSON.stringify({ amount: 1337, to: 'secure-beneficiary' })
    });
    pushLog({ action: 'Secure transfer', res });
  };

  const handleTransferNoToken = async () => {
    const res = await request('/api/transfer', {
      method: 'POST',
      body: JSON.stringify({ amount: 5000, to: 'attacker' })
    });
    pushLog({ action: 'Transfer without token', res });
  };

  const handleUnsafeEndpoint = async () => {
    const res = await request('/api/transfer/unsafe', {
      method: 'POST',
      body: JSON.stringify({ amount: 5000 })
    });
    pushLog({ action: 'Unsafe endpoint', res });
  };

  const handleLogout = async () => {
    const res = await request('/api/logout', { method: 'POST' });
    pushLog({ action: 'Logout', res });
  };

  return (
    <main style={styles.main}>
      <section style={styles.card}>
        <h1>Cookies + CSRF demo</h1>
        <p>Backend: Express, double submit token. Frontend: Next + Cookies.</p>

        <div style={styles.actions}>
          <button onClick={handleLogin}>1. Login (set cookies)</button>
          <button onClick={handleTransfer}>2. Transfer (with token)</button>
          <button onClick={handleTransferNoToken}>3. Transfer (no token)</button>
          <button onClick={handleUnsafeEndpoint}>4. Unsafe endpoint (no checks)</button>
          <button onClick={handleLogout}>5. Logout (clear cookies)</button>
        </div>
      </section>

      <section style={styles.logCard}>
        <h2>Последние события</h2>
        {log.length === 0 && <p>Ещё ничего не произошло</p>}
        <ul style={styles.logList}>
          {log.map(({ ts, action, res }) => (
            <li key={ts} style={styles.logItem}>
              <strong>{action}</strong>
              <span>
                Status: {res.status} {res.ok ? '✅' : '❌'}
              </span>
              <pre style={styles.pre}>{JSON.stringify(res.payload, null, 2)}</pre>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

const styles = {
  main: {
    minHeight: '100vh',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    fontFamily: 'Inter, sans-serif',
    background: '#0f172a',
    color: '#f8fafc'
  },
  card: {
    background: '#1e293b',
    borderRadius: '12px',
    padding: '1.5rem',
    boxShadow: '0 10px 25px rgba(15,23,42,0.6)'
  },
  actions: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '0.75rem',
    marginTop: '1.5rem'
  },
  logCard: {
    background: '#1e1e2d',
    borderRadius: '12px',
    padding: '1.5rem',
    minHeight: '200px'
  },
  logList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  logItem: {
    background: '#0b1121',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid rgba(148,163,184,0.2)'
  },
  pre: {
    marginTop: '0.5rem',
    background: '#020617',
    padding: '0.75rem',
    borderRadius: '6px',
    fontSize: '0.85rem',
    overflowX: 'auto'
  }
};

