import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        navigate('/admin/dashboard');
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError(`An error occurred: ${err.message || err.toString()}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="gef-admin-shell"
      style={{ alignItems: 'center', justifyContent: 'center', padding: 20 }}
    >
      <div className="gef-card" style={{ maxWidth: 420, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <img
            src="/gef-logo.jpg"
            alt="Global Entrepreneurs Forum"
            style={{ height: 54, margin: '0 auto 16px', width: 'auto' }}
          />
          <h2 style={{ fontSize: '1.45rem', color: 'var(--navy)', marginBottom: 6 }}>
            GEF Pune 2027 Admin
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Secure access for authorized conference personnel.
          </p>
        </div>

        {error && <div className="error-banner" style={{ textAlign: 'center' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="admin-email">Email Address</label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gefofficial.com"
              required
            />
          </div>
          <div className="field-group">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-navy btn-lg"
            disabled={loading}
            style={{ width: '100%', marginTop: 8 }}
          >
            {loading ? <span className="spinner-ring" /> : 'Log In'}
          </button>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <button
              type="button"
              className="btn btn-outline-navy btn-sm"
              onClick={() => navigate(location.state?.from || '/')}
            >
              ← Back to GEF DP Generator
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
