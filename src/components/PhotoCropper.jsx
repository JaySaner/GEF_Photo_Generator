import React, { useRef, useState } from 'react';
import { Upload, ZoomIn, ZoomOut, RotateCcw, RefreshCw, Trash2, Move } from 'lucide-react';

const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ACCEPTED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
const STAGE_SIZE = 220;

export default function PhotoCropper({ photo, crop, onPhotoChange, onCropChange, onRemovePhoto }) {
  const fileInputRef = useRef(null);
  const dragRef = useRef(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [fileError, setFileError] = useState('');
  const [imageMeta, setImageMeta] = useState({ src: null, width: 0, height: 0 });

  const naturalSize =
    photo && imageMeta.src === photo
      ? { width: imageMeta.width, height: imageMeta.height }
      : { width: 0, height: 0 };

  const processFile = (file) => {
    if (!file) return;
    setFileError('');

    const isValidType =
      ACCEPTED_MIME_TYPES.includes(file.type.toLowerCase()) || ACCEPTED_EXTENSIONS.test(file.name);
    if (!isValidType) {
      setFileError('Please upload a JPG, JPEG, PNG, or WebP image.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        onPhotoChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  // Compute exact cover dimensions matching gefCanvasRenderer.js
  const getDrawMetrics = () => {
    if (!naturalSize.width || !naturalSize.height) {
      return { drawW: STAGE_SIZE, drawH: STAGE_SIZE, maxPanX: 0, maxPanY: 0 };
    }
    const zoom = Math.max(1, Math.min(3, crop.zoom || 1));
    const baseScale = Math.max(STAGE_SIZE / naturalSize.width, STAGE_SIZE / naturalSize.height);
    const scale = baseScale * zoom;
    const drawW = naturalSize.width * scale;
    const drawH = naturalSize.height * scale;
    const maxPanX = Math.max(0, (drawW - STAGE_SIZE) / 2);
    const maxPanY = Math.max(0, (drawH - STAGE_SIZE) / 2);
    return { drawW, drawH, maxPanX, maxPanY };
  };

  const handlePointerDown = (e) => {
    if (!photo) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startPanX: crop.panX || 0,
      startPanY: crop.panY || 0,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const { maxPanX, maxPanY } = getDrawMetrics();
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    const nextPanX =
      maxPanX > 0
        ? Math.max(-1, Math.min(1, dragRef.current.startPanX + dx / maxPanX))
        : 0;
    const nextPanY =
      maxPanY > 0
        ? Math.max(-1, Math.min(1, dragRef.current.startPanY + dy / maxPanY))
        : 0;

    onCropChange({ ...crop, panX: nextPanX, panY: nextPanY });
  };

  const handlePointerUp = (e) => {
    if (dragRef.current) {
      dragRef.current = null;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }
  };

  const { drawW, drawH, maxPanX, maxPanY } = getDrawMetrics();
  const leftPx = STAGE_SIZE / 2 - drawW / 2 + (crop.panX || 0) * maxPanX;
  const topPx = STAGE_SIZE / 2 - drawH / 2 + (crop.panY || 0) * maxPanY;

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        hidden
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileInput}
      />

      {fileError && <div className="error-banner">{fileError}</div>}

      {!photo ? (
        <div
          className={`upload-dropzone ${isDraggingFile ? 'dragging' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFile(true);
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
        >
          <Upload size={32} style={{ margin: '0 auto', color: 'var(--navy)' }} />
          <strong>Click or drag and drop your photograph</strong>
          <span>Supports JPG, JPEG, PNG &amp; WebP · High-resolution portrait recommended</span>
        </div>
      ) : (
        <div className="cropper-box">
          <div className="cropper-stage-wrap">
            <div
              className="cropper-circle"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              title="Drag to reposition your photo"
            >
              <img
                src={photo}
                alt="Participant crop preview"
                draggable={false}
                onLoad={(e) =>
                  setImageMeta({
                    src: photo,
                    width: e.currentTarget.naturalWidth,
                    height: e.currentTarget.naturalHeight,
                  })
                }
                style={{
                  position: 'absolute',
                  left: `${leftPx}px`,
                  top: `${topPx}px`,
                  width: `${drawW}px`,
                  height: `${drawH}px`,
                  maxWidth: 'none',
                  pointerEvents: 'none',
                }}
              />
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Move size={14} /> Drag inside the circle to reposition face
            </div>

            <div className="cropper-controls">
              <div className="zoom-row">
                <button
                  type="button"
                  className="btn btn-outline-navy btn-sm"
                  onClick={() => onCropChange({ ...crop, zoom: Math.max(1, +(crop.zoom - 0.15).toFixed(2)) })}
                  aria-label="Zoom out"
                >
                  <ZoomOut size={15} />
                </button>
                <input
                  type="range"
                  className="zoom-slider"
                  min="1"
                  max="3"
                  step="0.02"
                  value={crop.zoom}
                  onChange={(e) => onCropChange({ ...crop, zoom: parseFloat(e.target.value) })}
                  aria-label="Zoom photograph"
                />
                <button
                  type="button"
                  className="btn btn-outline-navy btn-sm"
                  onClick={() => onCropChange({ ...crop, zoom: Math.min(3, +(crop.zoom + 0.15).toFixed(2)) })}
                  aria-label="Zoom in"
                >
                  <ZoomIn size={15} />
                </button>
                <span style={{ minWidth: 42, textAlign: 'right' }}>{crop.zoom.toFixed(1)}×</span>
              </div>

              <div className="cropper-actions">
                <button
                  type="button"
                  className="btn btn-outline-navy btn-sm"
                  onClick={() => onCropChange({ zoom: 1, panX: 0, panY: 0 })}
                >
                  <RotateCcw size={14} /> Reset Crop
                </button>
                <button
                  type="button"
                  className="btn btn-outline-navy btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <RefreshCw size={14} /> Replace Photo
                </button>
                <button
                  type="button"
                  className="btn btn-outline-navy btn-sm"
                  onClick={onRemovePhoto}
                  style={{ color: '#B91C1C', borderColor: '#FECACA' }}
                >
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
