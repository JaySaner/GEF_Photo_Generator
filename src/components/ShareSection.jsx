import React, { useMemo, useState } from 'react';
import { Copy, Check, Download, Share2, RotateCcw, Info, ExternalLink } from 'lucide-react';
import { GEF_EVENT, OUTPUT_FORMATS, buildCaptions } from '../constants/gefData';
import { exportDPBlob } from '../utils/gefCanvasRenderer';

const LinkedInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#C13584" aria-hidden="true">
    <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366" aria-hidden="true">
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.264 8.264 0 0 1-1.26-4.38c.01-4.54 3.7-8.24 8.25-8.24m-3.44 4.17c-.19 0-.5.07-.76.35-.26.28-.99.97-.99 2.36 0 1.39 1.01 2.74 1.15 2.93.14.19 1.98 3.03 4.81 4.25 2.38 1.03 2.86.82 3.38.77.52-.05 1.66-.68 1.9-1.33.24-.66.24-1.22.17-1.33-.07-.12-.26-.19-.54-.33-.29-.14-1.66-.82-1.92-.92-.26-.09-.45-.14-.64.14-.19.28-.73.92-.89 1.11-.16.19-.33.21-.61.07-.29-.14-1.2-.44-2.29-1.41-.85-.75-1.42-1.69-1.59-1.97-.17-.28-.02-.44.13-.58.13-.13.28-.33.42-.49.14-.16.19-.28.29-.47.09-.19.05-.36-.02-.5-.07-.14-.64-1.55-.88-2.12-.23-.55-.47-.48-.64-.49z" />
  </svg>
);

const CAPTION_TABS = [
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'general', label: 'Announcement' },
];

export default function ShareSection({ formData, activeFormat, onDownloadFormat, hasGenerated }) {
  const [captionTab, setCaptionTab] = useState('linkedin');
  const [customCaptions, setCustomCaptions] = useState({});
  const [copiedState, setCopiedState] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [busyAction, setBusyAction] = useState('');

  const categoryLabel =
    formData.category === 'Custom / Other'
      ? (formData.customCategory || '').trim() || 'Participant'
      : formData.category || 'Delegate';

  const defaultCaptions = useMemo(
    () =>
      buildCaptions({
        name: formData.name,
        categoryLabel,
        designation: formData.designation,
        organisation: formData.organisation,
      }),
    [formData.name, categoryLabel, formData.designation, formData.organisation]
  );

  const activeCaption = customCaptions[captionTab] ?? defaultCaptions[captionTab];

  const triggerBlobDownload = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopiedState(true);
      setTimeout(() => setCopiedState(false), 2400);
      return true;
    } catch {
      return false;
    }
  };

  const shareImageWithFallback = async ({ formatKey, filename, captionText, platformLabel, fallbackInstructions }) => {
    setBusyAction(formatKey + platformLabel);
    // Copy caption immediately during user gesture so it's ready to paste even if the target app drops `text`
    await copyText(captionText);

    try {
      const { blob } = await exportDPBlob(formData, formatKey, 'image/png');
      const file = new File([blob], filename, { type: 'image/png' });

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'GEF Pune 2027 – Global Entrepreneurs Forum',
            text: captionText,
          });
          setShareNote(
            `Native share sheet opened with your ${platformLabel} image attached and caption copied to clipboard. Select ${platformLabel} to post (tap Paste if the app does not pre-fill the caption).`
          );
          return;
        } catch (err) {
          if (err?.name === 'AbortError') {
            setShareNote('Share cancelled. Your caption is copied and you can download the image below anytime.');
            return;
          }
        }
      }

      // Desktop / unsupported browser fallback: download exact format and copy caption
      triggerBlobDownload(blob, filename);
      setShareNote(fallbackInstructions);
    } catch (err) {
      console.error('Share image error:', err);
      setShareNote('Could not prepare the image automatically. Please use the Download PNG button above.');
    } finally {
      setBusyAction('');
    }
  };

  const handleLinkedInShare = async () => {
    const linkedInCaption = customCaptions.linkedin ?? defaultCaptions.linkedin;
    await copyText(linkedInCaption);
    const linkedInFormat = activeFormat === 'linkedin_landscape' ? 'linkedin_landscape' : 'linkedin_square';

    // Try native file share first on mobile devices; otherwise download image + open LinkedIn web composer
    try {
      const { blob } = await exportDPBlob(formData, linkedInFormat, 'image/png');
      const file = new File([blob], `GEF_Pune_2027_${linkedInFormat}.png`, { type: 'image/png' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'GEF Pune 2027 – Global Entrepreneurs Forum',
          text: linkedInCaption,
        });
        setShareNote('Share sheet opened with your LinkedIn image attached and caption copied to clipboard.');
        return;
      }
      triggerBlobDownload(blob, `GEF_Pune_2027_${linkedInFormat}.png`);
    } catch {
      // Proceed to open LinkedIn web share dialog even if download/share step had an issue
    }

    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(GEF_EVENT.eventUrl)}`;
    window.open(linkedInUrl, '_blank', 'noopener,noreferrer');
    setShareNote(
      'LinkedIn share dialog opened, your LinkedIn Post image has been downloaded, and your caption is copied to your clipboard. Browser security does not allow websites to auto-attach local files into LinkedIn—click the image icon in LinkedIn, select the downloaded file, and press Ctrl+V / Paste.'
    );
  };

  const handleWhatsAppMessage = async () => {
    const text = customCaptions.whatsapp ?? defaultCaptions.whatsapp;
    await copyText(text);
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    setShareNote('WhatsApp opened with your pre-filled GEF Pune 2027 message (and copied to clipboard).');
  };

  const currentFormatObj = OUTPUT_FORMATS.find((f) => f.key === activeFormat) || OUTPUT_FORMATS[0];

  return (
    <section id="share-moment" className="share-section">
      <div className="container">
        <div className="section-header">
          <span className="section-kicker">Amplify Your Participation</span>
          <h2 className="section-title">SHARE YOUR GEF MOMENT</h2>
          <p className="section-desc">
            {hasGenerated
              ? 'Your personalised GEF Pune 2027 visual is ready. Download your preferred format, copy a tailored caption, and share your participation across your network.'
              : 'Customise your DP above and generate your frame—or prepare your announcement captions and download any format directly from here.'}
          </p>
        </div>

        <div className="share-grid">
          {/* Left: Platform Share Flows */}
          <div className="share-card">
            <h3>Direct Social Sharing</h3>
            <p>
              On mobile devices, native sharing automatically attaches your image and caption. On desktop browsers, your image downloads and your caption copies automatically so you can paste &amp; attach in seconds.
            </p>

            <div className="platform-buttons">
              <button
                type="button"
                className="platform-btn linkedin"
                onClick={handleLinkedInShare}
              >
                <LinkedInIcon />
                <div>
                  <div>Share on LinkedIn</div>
                  <small style={{ fontWeight: 500, color: 'var(--text-muted)', display: 'block', fontSize: '0.73rem' }}>
                    Downloads image + copies caption + opens LinkedIn
                  </small>
                </div>
              </button>

              <button
                type="button"
                className="platform-btn linkedin"
                onClick={() => onDownloadFormat(activeFormat === 'linkedin_landscape' ? 'linkedin_landscape' : 'linkedin_square', 'image/png')}
              >
                <Download size={18} color="#0A66C2" />
                <div>
                  <div>Download LinkedIn Image</div>
                  <small style={{ fontWeight: 500, color: 'var(--text-muted)', display: 'block', fontSize: '0.73rem' }}>
                    {activeFormat === 'linkedin_landscape' ? '1200 × 627 px PNG' : '1200 × 1200 px PNG'}
                  </small>
                </div>
              </button>

              <button
                type="button"
                className="platform-btn instagram"
                disabled={Boolean(busyAction)}
                onClick={() =>
                  shareImageWithFallback({
                    formatKey: 'instagram_post',
                    filename: 'GEF_Pune_2027_Instagram_Post.png',
                    captionText: customCaptions.instagram ?? defaultCaptions.instagram,
                    platformLabel: 'Instagram Post',
                    fallbackInstructions:
                      'Instagram Post image (1080×1080 PNG) downloaded and your Instagram caption has been copied. Open Instagram, tap "+", select the downloaded image from your gallery, and paste the caption.',
                  })
                }
              >
                <InstagramIcon />
                <div>
                  <div>Instagram Post</div>
                  <small style={{ fontWeight: 500, color: 'var(--text-muted)', display: 'block', fontSize: '0.73rem' }}>
                    1080 × 1080 px (1:1)
                  </small>
                </div>
              </button>

              <button
                type="button"
                className="platform-btn instagram"
                disabled={Boolean(busyAction)}
                onClick={() =>
                  shareImageWithFallback({
                    formatKey: 'instagram_story',
                    filename: 'GEF_Pune_2027_Instagram_Story.png',
                    captionText: customCaptions.instagram ?? defaultCaptions.instagram,
                    platformLabel: 'Instagram Story',
                    fallbackInstructions:
                      'Instagram Story image (1080×1920 PNG) downloaded and caption copied. Open Instagram -> Your Story -> select the vertical graphic from your gallery.',
                  })
                }
              >
                <InstagramIcon />
                <div>
                  <div>Instagram Story</div>
                  <small style={{ fontWeight: 500, color: 'var(--text-muted)', display: 'block', fontSize: '0.73rem' }}>
                    1080 × 1920 px (9:16)
                  </small>
                </div>
              </button>

              <button
                type="button"
                className="platform-btn whatsapp"
                disabled={Boolean(busyAction)}
                onClick={() =>
                  shareImageWithFallback({
                    formatKey: 'whatsapp_status',
                    filename: 'GEF_Pune_2027_WhatsApp_Status.png',
                    captionText: customCaptions.whatsapp ?? defaultCaptions.whatsapp,
                    platformLabel: 'WhatsApp Status',
                    fallbackInstructions:
                      'Vertical WhatsApp Status image (1080×1920 PNG) downloaded and message copied. Open WhatsApp -> Updates / Status -> My Status -> choose the downloaded vertical image and paste your caption.',
                  })
                }
              >
                <WhatsAppIcon />
                <div>
                  <div>WhatsApp Status</div>
                  <small style={{ fontWeight: 500, color: 'var(--text-muted)', display: 'block', fontSize: '0.73rem' }}>
                    1080 × 1920 px vertical
                  </small>
                </div>
              </button>

              <button
                type="button"
                className="platform-btn whatsapp"
                onClick={handleWhatsAppMessage}
              >
                <WhatsAppIcon />
                <div>
                  <div>WhatsApp Message</div>
                  <small style={{ fontWeight: 500, color: 'var(--text-muted)', display: 'block', fontSize: '0.73rem' }}>
                    Pre-filled invitation text
                  </small>
                </div>
              </button>
            </div>

            {/* Additional Quick Actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
              <button
                type="button"
                className="btn btn-navy btn-sm"
                onClick={() => onDownloadFormat(activeFormat, 'image/png')}
              >
                <Download size={15} /> Download PNG ({currentFormatObj.label})
              </button>
              <button
                type="button"
                className="btn btn-outline-navy btn-sm"
                onClick={() => onDownloadFormat(activeFormat, 'image/jpeg')}
              >
                <Download size={15} /> Download JPG
              </button>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                disabled={Boolean(busyAction)}
                onClick={() =>
                  shareImageWithFallback({
                    formatKey: activeFormat,
                    filename: `GEF_Pune_2027_${activeFormat}.png`,
                    captionText: activeCaption,
                    platformLabel: 'Share Image',
                    fallbackInstructions: `Your ${currentFormatObj.label} (${currentFormatObj.dimensionsLabel}) has been downloaded and your active caption has been copied so you can paste & upload it anywhere.`,
                  })
                }
              >
                <Share2 size={15} /> Share Image
              </button>
            </div>

            {shareNote && (
              <div className="share-feedback" role="status">
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: 'var(--gold-dark)' }} />
                  <div>{shareNote}</div>
                </div>
              </div>
            )}

            <div style={{ marginTop: 14, fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
              <ExternalLink size={13} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Note: Browsers only allow automatic file + caption handoff via the mobile OS share sheet (`Web Share API`). On desktop LinkedIn/Instagram/WhatsApp Web, attach the downloaded image file and press Paste for your caption.
              </span>
            </div>
          </div>

          {/* Right: Ready-to-Share Caption Generator */}
          <div className="share-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 6 }}>
              <h3 style={{ marginBottom: 0 }}>Ready-to-Share Caption Generator</h3>
              {customCaptions[captionTab] !== undefined && (
                <button
                  type="button"
                  className="btn btn-outline-navy btn-sm"
                  onClick={() =>
                    setCustomCaptions((prev) => {
                      const next = { ...prev };
                      delete next[captionTab];
                      return next;
                    })
                  }
                >
                  <RotateCcw size={13} /> Reset
                </button>
              )}
            </div>
            <p>Select a platform format, customise your message if needed, and copy it in one click.</p>

            <div className="caption-tabs" role="tablist" aria-label="Caption platform">
              {CAPTION_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={captionTab === tab.key}
                  className={`caption-tab ${captionTab === tab.key ? 'active' : ''}`}
                  onClick={() => setCaptionTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <textarea
              className="caption-textarea"
              aria-label="Editable social media caption"
              value={activeCaption}
              onChange={(e) =>
                setCustomCaptions((prev) => ({
                  ...prev,
                  [captionTab]: e.target.value,
                }))
              }
            />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                className="btn btn-navy"
                onClick={() => copyText(activeCaption)}
                style={{ flex: 1 }}
              >
                {copiedState ? <Check size={16} /> : <Copy size={16} />}
                {copiedState ? 'Caption Copied!' : 'Copy Caption'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
