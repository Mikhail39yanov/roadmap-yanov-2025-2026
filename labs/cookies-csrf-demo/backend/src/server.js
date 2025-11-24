import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { nanoid } from 'nanoid';

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';
const isProd = process.env.NODE_ENV === 'production';

const sessions = new Map();
const csrfTokens = new Map();

const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProd,
  path: '/',
  maxAge: 1000 * 60 * 60
};

const csrfCookieOptions = {
  httpOnly: false,
  sameSite: 'strict',
  secure: isProd,
  path: '/',
  maxAge: 1000 * 60 * 15
};

app.use(cookieParser());
app.use(express.json());
app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    credentials: true
  })
);

function requireAuth(req, res, next) {
  const sessionId = req.cookies.sessionId;
  if (!sessionId || !sessions.has(sessionId)) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  req.session = sessions.get(sessionId);
  req.sessionId = sessionId;
  next();
}

function requireCsrf(req, res, next) {
  const tokenFromHeader = req.get('x-xsrf-token');
  const tokenFromCookie = req.cookies['XSRF-TOKEN'];
  const expected = csrfTokens.get(req.sessionId);
  if (!tokenFromHeader || !tokenFromCookie || tokenFromHeader !== tokenFromCookie || expected !== tokenFromCookie) {
    return res.status(403).json({ error: 'CSRF token invalid or missing' });
  }
  next();
}

function issueSession(res, username = 'demo') {
  const sessionId = nanoid();
  const csrfToken = nanoid();

  sessions.set(sessionId, { username });
  csrfTokens.set(sessionId, csrfToken);

  res.cookie('sessionId', sessionId, sessionCookieOptions);
  res.cookie('XSRF-TOKEN', csrfToken, csrfCookieOptions);

  return { sessionId, csrfToken };
}

function destroySession(sessionId, res) {
  sessions.delete(sessionId);
  csrfTokens.delete(sessionId);

  res.cookie('sessionId', '', { ...sessionCookieOptions, maxAge: 0 });
  res.cookie('XSRF-TOKEN', '', { ...csrfCookieOptions, maxAge: 0 });
}

app.post('/api/login', (req, res) => {
  const { username = 'demo-user' } = req.body || {};
  const { csrfToken } = issueSession(res, username);
  res.json({ username, csrfToken });
});

app.post('/api/logout', requireAuth, (req, res) => {
  destroySession(req.sessionId, res);
  res.json({ ok: true });
});

app.get('/api/profile', requireAuth, (req, res) => {
  res.json({ user: req.session });
});

app.post('/api/transfer', requireAuth, requireCsrf, (req, res) => {
  const { amount = 100, to = 'attacker' } = req.body || {};
  res.json({
    ok: true,
    message: `Transferred $${amount} to ${to} as ${req.session.username}`
  });
});

app.post('/api/transfer/unsafe', requireAuth, (req, res) => {
  res.json({
    ok: true,
    message: 'Unsafe transfer endpoint executed (no CSRF check)'
  });
});

app.listen(PORT, () => {
  console.log(`Auth server listening on http://localhost:${PORT}`);
});

