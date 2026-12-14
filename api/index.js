import crypto from 'crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// ── Supabase Client (Server-Side Only) ───────────────────────────────────────
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY;
let supabase = null;

if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const keyMode = process.env.SUPABASE_SERVICE_ROLE_KEY ? 'service role' : 'anon key';
  console.log(`[API] Supabase connected (${keyMode})`);
} else {
  console.warn('[API] WARNING: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set. Database features disabled.');
}

// ── Allowed Admins & Secret Helpers ──────────────────────────────────────────
const DEFAULT_ADMIN_EMAILS = ['jaysaner14@gmail.com', 'omkarwaghmare737@gmail.com'];

const getAllowedAdmins = () => {
  const fromEnv = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return fromEnv.length > 0 ? fromEnv : DEFAULT_ADMIN_EMAILS;
};

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const seed = process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH;
  return seed ? crypto.createHash('sha256').update(seed).digest('hex') : '';
};

const timingSafeEquals = (a, b) => {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

// ── Auth Middleware ──────────────────────────────────────────────────────────
const authenticateToken = (req, res, next) => {
  const jwtSecret = getJwtSecret();
  if (!jwtSecret) {
    return res.status(500).json({ message: 'Server authentication not configured' });
  }

  const token = req.cookies.admin_token;
  if (!token) return res.status(401).json({ message: 'Access Denied: No token provided' });

  jwt.verify(token, jwtSecret, (err, user) => {
    if (err) return res.status(403).json({ message: 'Access Denied: Invalid token' });
    req.user = user;
    next();
  });
};

// ══════════════════════════════════════════════════════════════════════════════
// AUTH ROUTES
// ══════════════════════════════════════════════════════════════════════════════

// Login
app.post('/api/auth/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  const allowedAdmins = getAllowedAdmins();
  if (!allowedAdmins.includes(email)) {
    return res.status(403).json({ message: 'Access Denied: Unauthorized admin email' });
  }

  const plainAdminPass = process.env.ADMIN_PASSWORD;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
  const jwtSecret = getJwtSecret();

  if ((!plainAdminPass && !adminPasswordHash) || !jwtSecret) {
    return res.status(500).json({ message: 'Admin password secret is not configured on server' });
  }

  let isValid = false;
  if (plainAdminPass) {
    isValid = timingSafeEquals(password, plainAdminPass);
  } else {
    isValid = await bcrypt.compare(password, adminPasswordHash);
  }

  if (!isValid) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ email }, jwtSecret, { expiresIn: '8h' });

  res.cookie('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  });

  res.json({ message: 'Logged in successfully', email });
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('admin_token', { path: '/' });
  res.json({ message: 'Logged out successfully' });
});

// Verify
app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({ authenticated: true, user: req.user });
});

// ══════════════════════════════════════════════════════════════════════════════
// REGISTRATION / DP LOG ROUTES
// ══════════════════════════════════════════════════════════════════════════════

// PUBLIC: Log a generated DP entry (text metadata only — never stores user photos)
app.post('/api/registrations', async (req, res) => {
  if (!supabase) {
    return res.status(503).json({ message: 'Database not configured' });
  }

  try {
    const cleanName = String(req.body?.name || '').trim().slice(0, 120);
    if (!cleanName) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const cleanId =
      String(req.body?.id || '').trim().slice(0, 40) ||
      `GEF27-${Math.floor(1000 + Math.random() * 9000)}`;
    const cleanCity = String(req.body?.city || '').trim().slice(0, 100);
    const cleanRole = String(req.body?.role || 'Delegate').trim().slice(0, 200);
    const cleanDate =
      String(req.body?.date || '').trim().slice(0, 40) || new Date().toLocaleDateString();

    const { error } = await supabase.from('registrations').insert([
      {
        id: cleanId,
        name: cleanName,
        photo: null,
        city: cleanCity,
        role: cleanRole,
        gender: 'unspecified',
        date: cleanDate,
        is_group: false,
        group_data: null,
      },
    ]);

    if (error) {
      console.error('[API] Supabase insert error:', error);
      return res.status(500).json({ message: 'Failed to save registration' });
    }

    res.status(201).json({ message: 'Registration saved', id: cleanId });
  } catch (err) {
    console.error('[API] Registration save error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ADMIN: Get all registrations
app.get('/api/registrations', authenticateToken, async (req, res) => {
  if (!supabase) {
    return res.status(503).json({ message: 'Database not configured' });
  }

  try {
    const { data, error } = await supabase
      .from('registrations')
      .select('id, name, city, role, date, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[API] Supabase fetch error:', error);
      return res.status(500).json({ message: 'Failed to fetch registrations' });
    }

    const registrations = (data || []).map((r) => ({
      id: r.id,
      name: r.name,
      city: r.city,
      role: r.role,
      date: r.date,
    }));

    res.json({ registrations });
  } catch (err) {
    console.error('[API] Registration fetch error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ADMIN: Delete a registration
app.delete('/api/registrations/:id', authenticateToken, async (req, res) => {
  if (!supabase) {
    return res.status(503).json({ message: 'Database not configured' });
  }

  try {
    const { error } = await supabase
      .from('registrations')
      .delete()
      .eq('id', req.params.id);

    if (error) {
      console.error('[API] Supabase delete error:', error);
      return res.status(500).json({ message: 'Failed to delete registration' });
    }

    res.json({ message: 'Registration deleted' });
  } catch (err) {
    console.error('[API] Registration delete error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default app;
