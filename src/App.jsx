import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar,
  MapPin,
  Sparkles,
  ExternalLink,
  Download,
  User,
  Briefcase,
  Building2,
  Flag,
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  Trash2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import {
  GEF_EVENT,
  OFFICIAL_STATS,
  PARTICIPANT_CATEGORIES,
  OUTPUT_FORMATS,
} from './constants/gefData';
import { renderDPToCanvas, exportDPBlob } from './utils/gefCanvasRenderer';
import CountUpStat from './components/CountUpStat';
import CountdownStrip from './components/CountdownStrip';
import PhotoCropper from './components/PhotoCropper';
import ShareSection from './components/ShareSection';
import { useAuth } from './context/AuthContext';
import AdminLogin from './pages/AdminLogin';
import ProtectedRoute from './components/ProtectedRoute';

function GefLandingAndGenerator() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);

  const [formData, setFormData] = useState({
    category: 'Delegate',
    customCategory: '',
    photo: null,
    crop: { zoom: 1, panX: 0, panY: 0 },
    name: '',
    designation: '',
    organisation: '',
    country: '',
  });

  const [activeFormat, setActiveFormat] = useState('instagram_post');
  const [formError, setFormError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const previewCanvasRef = useRef(null);
  const shareSectionRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    const draw = async () => {
      if (!active || !previewCanvasRef.current) return;
      await renderDPToCanvas(previewCanvasRef.current, formData, activeFormat);
    };
    draw();
    return () => {
      active = false;
    };
  }, [formData, activeFormat]);

  const handleDownloadFormat = async (formatKey = activeFormat, mimeType = 'image/png') => {
    setFormError('');
    if (!formData.photo) {
      setFormError('Please upload your photograph in Step 2 before downloading.');
      document.getElementById('dp-generator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (formatKey !== 'profile' && !formData.name.trim()) {
      setFormError('Please enter your Full Name in Step 3 before downloading this format.');
      document.getElementById('dp-generator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    try {
      const { blob } = await exportDPBlob(formData, formatKey, mimeType);
      const ext = mimeType === 'image/jpeg' ? 'jpg' : 'png';
      const safeName =
        formData.name.trim().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'Participant';
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `GEF_Pune_2027_${safeName}_${formatKey}.${ext}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('Download error:', err);
      setFormError('Unable to export image. Please try again.');
    }
  };

  const handleGenerateDP = async () => {
    setFormError('');
    if (!formData.photo) {
      setFormError('Please upload your photograph in Step 2.');
      return;
    }
    if (!formData.name.trim()) {
      setFormError('Please enter your Full Name in Step 3.');
      return;
    }
    if (formData.category === 'Custom / Other' && !formData.customCategory.trim()) {
      setFormError('Please enter your custom participant category label.');
      return;
    }

    setIsGenerating(true);
    try {
      await renderDPToCanvas(previewCanvasRef.current, formData, activeFormat);

      const categoryLabel =
        formData.category === 'Custom / Other'
          ? formData.customCategory.trim()
          : formData.category;

      const entry = {
        id: `GEF27-${Math.floor(1000 + Math.random() * 9000)}`,
        name: formData.name.trim(),
        photo: null,
        city: formData.country.trim() || 'India',
        role: [categoryLabel, formData.designation.trim(), formData.organisation.trim()]
          .filter(Boolean)
          .join(' | '),
        date: new Date().toLocaleDateString(),
      };

      try {
        const existing = JSON.parse(localStorage.getItem('gef_registrations') || '[]');
        localStorage.setItem('gef_registrations', JSON.stringify([entry, ...existing].slice(0, 50)));
      } catch {
        // Ignore storage quota errors
      }

      fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      }).catch(() => {});

      setHasGenerated(true);
      confetti({
        particleCount: 90,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#C9A45C', '#E4CC91', '#101D3A'],
      });

      setTimeout(() => {
        shareSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 260);
    } finally {
      setIsGenerating(false);
    }
  };

  const currentFormatObj = OUTPUT_FORMATS.find((f) => f.key === activeFormat) || OUTPUT_FORMATS[0];

  return (
    <div className="gef-app">
      {/* ── Event Info Top Strip ───────────────────────────────────────────── */}
      <div className="gef-topbar">
        <div className="gef-topbar-inner">
          <div className="gef-topbar-meta">
            <span className="gef-topbar-item">
              <Calendar size={13} /> {GEF_EVENT.dates}
            </span>
            <span className="gef-topbar-item">
              <MapPin size={13} /> {GEF_EVENT.venue}
            </span>
          </div>
          <span style={{ color: 'var(--gold-light)', letterSpacing: '0.04em' }}>
            {GEF_EVENT.theme} · {GEF_EVENT.pillarsLine}
          </span>
        </div>
      </div>

      {/* ── Clean White Navigation Bar ─────────────────────────────────────── */}
      <header className={`gef-navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="gef-navbar-inner">
          <a
            href="#dp-generator"
            className="gef-brand"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <img src="/gef-logo.jpg" alt="Global Entrepreneurs Forum" className="gef-brand-logo" />
            <div className="gef-brand-divider" />
            <div className="gef-brand-event">
              <strong>GEF PUNE 2027</strong>
              <span>Official Social DP Generator</span>
            </div>
          </a>

          <div className="gef-nav-actions" style={{ display: 'flex' }}>
            {user && (
              <button type="button" className="btn btn-outline-navy btn-sm" onClick={() => navigate('/admin/dashboard')}>
                <LayoutDashboard size={15} /> Admin
              </button>
            )}
            <a
              href={GEF_EVENT.eventUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-navy btn-sm"
            >
              Event Website <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* ── Direct-to-Studio Workspace (White Executive Design) ─────────── */}
        <section id="dp-generator" className="studio-section">
          <div className="container">
            {/* Compact Studio Banner */}
            <div className="studio-intro">
              <div className="gef-eyebrow" style={{ marginBottom: 12 }}>
                <Sparkles size={13} /> Global Entrepreneurs Forum · GEF Pune 2027
              </div>
              <h1 className="studio-title">Create Your Official GEF Pune 2027 DP</h1>
              <p className="studio-subtitle">
                Personalise your official profile DP and social media poster in seconds — <strong>{GEF_EVENT.dates}</strong> at <strong>{GEF_EVENT.venue}</strong>.
              </p>
            </div>

            <CountdownStrip />

            <div className="studio-layout">
              {/* Left Column: Steps 1 - 4 */}
              <div className="studio-panel">
                <div className="step-block">
                  <div className="step-heading">
                    <span className="step-badge">1</span>
                    <h3>Participant Category</h3>
                  </div>

                  <div className="category-grid" role="radiogroup" aria-label="Participant Category">
                    {PARTICIPANT_CATEGORIES.map((category) => (
                      <button
                        key={category}
                        type="button"
                        role="radio"
                        aria-checked={formData.category === category}
                        className={`category-btn ${formData.category === category ? 'active' : ''}`}
                        onClick={() => setFormData((prev) => ({ ...prev, category }))}
                      >
                        {category}
                      </button>
                    ))}
                  </div>

                  {formData.category === 'Custom / Other' && (
                    <div className="field-group" style={{ marginTop: 12, marginBottom: 0 }}>
                      <label htmlFor="custom-category-input">Custom Category Label *</label>
                      <input
                        id="custom-category-input"
                        type="text"
                        placeholder="e.g. Keynote Panelist, Jury Member, Trade Delegate"
                        value={formData.customCategory}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, customCategory: e.target.value }))
                        }
                      />
                    </div>
                  )}
                </div>

                <div className="step-block">
                  <div className="step-heading">
                    <span className="step-badge">2</span>
                    <h3>Photograph Upload &amp; Positioning</h3>
                  </div>

                  <PhotoCropper
                    photo={formData.photo}
                    crop={formData.crop}
                    onPhotoChange={(photo) =>
                      setFormData((prev) => ({
                        ...prev,
                        photo,
                        crop: { zoom: 1, panX: 0, panY: 0 },
                      }))
                    }
                    onCropChange={(crop) => setFormData((prev) => ({ ...prev, crop }))}
                    onRemovePhoto={() =>
                      setFormData((prev) => ({
                        ...prev,
                        photo: null,
                        crop: { zoom: 1, panX: 0, panY: 0 },
                      }))
                    }
                  />
                </div>

                <div className="step-block">
                  <div className="step-heading">
                    <span className="step-badge">3</span>
                    <h3>Participant Information</h3>
                  </div>

                  <div className="field-group">
                    <label htmlFor="gef-full-name">
                      <User size={14} /> Full Name *
                    </label>
                    <input
                      id="gef-full-name"
                      type="text"
                      placeholder="e.g. Aarav Deshmukh"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="gef-designation">
                      <Briefcase size={14} /> Designation / Professional Title (Optional)
                    </label>
                    <input
                      id="gef-designation"
                      type="text"
                      placeholder="e.g. Founder & Managing Director"
                      value={formData.designation}
                      onChange={(e) => setFormData((prev) => ({ ...prev, designation: e.target.value }))}
                    />
                  </div>

                  <div className="form-grid-2">
                    <div className="field-group" style={{ marginBottom: 0 }}>
                      <label htmlFor="gef-organisation">
                        <Building2 size={14} /> Organisation / Company
                      </label>
                      <input
                        id="gef-organisation"
                        type="text"
                        placeholder="e.g. Sahyadri Ventures"
                        value={formData.organisation}
                        onChange={(e) => setFormData((prev) => ({ ...prev, organisation: e.target.value }))}
                      />
                    </div>

                    <div className="field-group" style={{ marginBottom: 0 }}>
                      <label htmlFor="gef-country">
                        <Flag size={14} /> Country
                      </label>
                      <input
                        id="gef-country"
                        type="text"
                        placeholder="e.g. India"
                        value={formData.country}
                        onChange={(e) => setFormData((prev) => ({ ...prev, country: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  {formError && <div className="error-banner">{formError}</div>}

                  <button
                    type="button"
                    className="btn btn-navy btn-lg"
                    style={{ width: '100%' }}
                    disabled={isGenerating}
                    onClick={handleGenerateDP}
                  >
                    {isGenerating ? (
                      <>
                        <span className="spinner-ring" /> Generating Official DP…
                      </>
                    ) : hasGenerated ? (
                      <>
                        <CheckCircle2 size={18} /> Update &amp; Share GEF DP
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} /> Generate Official GEF DP
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Column: Live Format Switcher + High-Res Preview */}
              <div className="studio-panel studio-preview-sticky">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 10 }}>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', color: 'var(--navy)', marginBottom: 2 }}>
                      Live Format Preview
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {currentFormatObj.label} · {currentFormatObj.dimensionsLabel} ({currentFormatObj.ratioLabel})
                    </span>
                  </div>
                </div>

                <div className="format-tabs" role="tablist" aria-label="Social Media Output Format">
                  {OUTPUT_FORMATS.map((fmt) => (
                    <button
                      key={fmt.key}
                      type="button"
                      role="tab"
                      aria-selected={activeFormat === fmt.key}
                      className={`format-tab ${activeFormat === fmt.key ? 'active' : ''}`}
                      onClick={() => setActiveFormat(fmt.key)}
                    >
                      <span>{fmt.label}</span>
                      <small>{fmt.dimensionsLabel}</small>
                    </button>
                  ))}
                </div>

                <div className="canvas-preview-frame">
                  <canvas ref={previewCanvasRef} aria-label={`Live preview of ${currentFormatObj.label}`} />
                </div>

                {activeFormat === 'profile' && (
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: 10 }}>
                    Circular avatar frame with <strong>I AM ATTENDING</strong>, <strong>GEF Pune 2027</strong>, dates (<strong>15–17 Jan 2027</strong>), and official GEF emblem.
                  </p>
                )}

                <div className="export-bar">
                  <button
                    type="button"
                    className="btn btn-gold"
                    onClick={() => handleDownloadFormat(activeFormat, 'image/png')}
                  >
                    <Download size={16} /> Download PNG
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-navy"
                    onClick={() => handleDownloadFormat(activeFormat, 'image/jpeg')}
                  >
                    <Download size={16} /> Download JPG
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Share Your GEF Moment + Caption Generator ────────────────────── */}
        <div ref={shareSectionRef}>
          <ShareSection
            formData={formData}
            activeFormat={activeFormat}
            onDownloadFormat={handleDownloadFormat}
            hasGenerated={hasGenerated}
          />
        </div>

        {/* ── Partners & 6 Official Statistics Band ────────────────────────── */}
        <section className="partners-strip-section" aria-label="Presenting Partner and Hosts">
          <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
            <img
              src="/gef-partners.png"
              alt="Presenting Partner: Pimpri Chinchwad University, Pune. Hosted By: SAVA Healthcare and RECI"
              className="partners-strip-img"
            />
          </div>
        </section>

        <section className="stats-band" aria-label="GEF Pune 2027 Key Figures">
          <div className="stats-band-grid">
            {OFFICIAL_STATS.map((stat) => (
              <CountUpStat
                key={stat.label}
                target={stat.target}
                suffix={stat.suffix}
                label={stat.label}
              />
            ))}
          </div>
        </section>
      </main>

      {/* ── Clean Executive Footer ─────────────────────────────────────────── */}
      <footer className="gef-footer">
        <div className="container">
          <div className="gef-footer-compact">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div className="gef-footer-logo-wrap" style={{ marginBottom: 0 }}>
                <img src="/gef-logo.jpg" alt="Global Entrepreneurs Forum" />
              </div>
              <div>
                <strong style={{ color: 'var(--white)', display: 'block', fontSize: '0.95rem' }}>
                  Global Entrepreneurs Forum – GEF Pune 2027
                </strong>
                <span style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.75)' }}>
                  {GEF_EVENT.dates} · {GEF_EVENT.venue}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <a
                href={GEF_EVENT.eventUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold btn-sm"
              >
                Explore GEF Pune 2027 <ExternalLink size={14} />
              </a>
              {!user && (
                <button
                  type="button"
                  onClick={() => navigate('/admin/login', { state: { from: location.pathname } })}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255,255,255,0.55)',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    fontSize: '0.82rem',
                  }}
                >
                  Admin
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/registrations', { credentials: 'same-origin' });
        if (res.ok) {
          const data = await res.json();
          setRegistrations(data.registrations || []);
          return;
        }
      } catch (err) {
        console.error('Failed to fetch registrations:', err);
      }
      const saved = localStorage.getItem('gef_registrations');
      if (saved) setRegistrations(JSON.parse(saved));
    };
    load();
  }, []);

  const deleteRegistration = async (id) => {
    const updated = registrations.filter((r) => r.id !== id);
    setRegistrations(updated);
    localStorage.setItem('gef_registrations', JSON.stringify(updated));
    try {
      await fetch(`/api/registrations/${id}`, { method: 'DELETE', credentials: 'same-origin' });
    } catch (err) {
      console.error('Delete registration failed:', err);
    }
  };

  return (
    <div className="gef-admin-shell">
      <header className="gef-navbar">
        <div className="gef-navbar-inner">
          <div className="gef-brand">
            <img src="/gef-logo.jpg" alt="Global Entrepreneurs Forum" className="gef-brand-logo" />
            <div className="gef-brand-divider" />
            <div className="gef-brand-event">
              <strong>GEF PUNE 2027</strong>
              <span>Admin Dashboard</span>
            </div>
          </div>
          <div className="gef-nav-actions" style={{ display: 'flex' }}>
            <button type="button" className="btn btn-outline-navy btn-sm" onClick={() => navigate('/')}>
              Public Site
            </button>
            <button
              type="button"
              className="btn btn-navy btn-sm"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: 40, paddingBottom: 48, flex: 1 }}>
        <div className="gef-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontSize: '1.5rem', color: 'var(--navy)' }}>GEF DP Generation Log</h1>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Participant DPs generated on GEF Pune 2027.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline-navy btn-sm"
              onClick={() => {
                const csv = [
                  ['ID', 'Name', 'Country', 'Details', 'Date'],
                  ...registrations.map((r) =>
                    [r.id, r.name, r.city, r.role, r.date].map((v) => `"${String(v || '').replace(/"/g, '""')}"`)
                  ),
                ]
                  .map((e) => e.join(','))
                  .join('\n');
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
                a.download = 'GEFPune2027_DP_Entries.csv';
                a.click();
              }}
            >
              Export CSV
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Country</th>
                  <th>Category / Details</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {registrations.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                      No entries recorded yet.
                    </td>
                  </tr>
                ) : (
                  registrations.map((reg) => (
                    <tr key={reg.id}>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{reg.id}</td>
                      <td><strong>{reg.name}</strong></td>
                      <td>{reg.city}</td>
                      <td>{reg.role}</td>
                      <td>{reg.date}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline-navy btn-sm"
                          style={{ color: '#B91C1C', borderColor: '#FECACA' }}
                          onClick={() => deleteRegistration(reg.id)}
                          aria-label={`Delete ${reg.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<GefLandingAndGenerator />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
