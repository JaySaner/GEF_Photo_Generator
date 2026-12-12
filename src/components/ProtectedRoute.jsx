import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        className="gef-admin-shell"
        style={{ alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}
      >
        <div style={{ textAlign: 'center' }}>
          <span
            className="spinner-ring"
            style={{
              width: 38,
              height: 38,
              borderWidth: 3.5,
              borderColor: 'rgba(16, 29, 58, 0.2)',
              borderTopColor: '#101D3A',
              margin: '0 auto 14px',
            }}
          />
          <p style={{ color: '#101D3A', fontWeight: 600 }}>Verifying Access…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
