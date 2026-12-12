import React, { useState, useEffect } from 'react';
import { X, Upload, CheckCircle2 } from 'lucide-react';
import { CAMPUS_ZONES, ITEM_CATEGORIES } from '../data/mockCampusData';
import { uploadCampusImage } from '../services/firebaseStore';

export default function ReportModal({ isOpen, initialPrefill, authUser, onClose, onSubmit }) {
  const [type, setType] = useState('lost');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Bottles & Gear');
  const [color, setColor] = useState('');
  const [zone, setZone] = useState(CAMPUS_ZONES[0].name);
  const [spotDetail, setSpotDetail] = useState('');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [contactHint, setContactHint] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setType(initialPrefill?.type || 'lost');
    setTitle(initialPrefill?.title || '');
    setCategory(initialPrefill?.category || 'Bottles & Gear');
    setColor(initialPrefill?.color || '');
    setZone(initialPrefill?.zone || CAMPUS_ZONES[0].name);
    setSpotDetail(initialPrefill?.spotDetail || '');
    setDescription(initialPrefill?.description || '');
    setReporterName(authUser?.displayName || '');
    setContactHint('');
    setImagePreview('');
    setSelectedFile(null);
  }, [isOpen, initialPrefill, authUser]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setImagePreview(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || uploading) return;

    setUploading(true);
    let finalImage = imagePreview || undefined;
    try {
      if (selectedFile) {
        const folder = authUser?.uid ? `lostFound/${authUser.uid}` : 'lostFound/uploads';
        finalImage = await uploadCampusImage(selectedFile, folder);
      }
    } catch {
      // keep preview fallback
    } finally {
      setUploading(false);
    }

    onSubmit({
      type,
      title: title.trim(),
      category,
      color: color.trim().toLowerCase() || 'unknown',
      zone,
      spotDetail: spotDetail.trim() || 'Reported on campus',
      description: description.trim(),
      reporterName: reporterName.trim() || 'Campus Student',
      reporterRole: 'Nivarna Verified Member',
      contactHint: contactHint.trim() || `Check ${zone} Help Desk`,
      image: finalImage,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="nv-card max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-5 shadow-2xl sm:p-6">
        <div className="mb-5 flex items-center justify-between border-b border-[var(--color-border)] pb-3.5">
          <div>
            <h2 id="report-modal-title" className="font-display text-xl font-bold text-[var(--color-text)]">
              Report Lost or Found Item
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Share basic details so our AI can match it right away.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="rounded-xl p-2 text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Lost / Found Switch */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-1">
            <button
              type="button"
              onClick={() => setType('lost')}
              className={`rounded-xl py-2 text-xs font-bold uppercase tracking-wider transition ${
                type === 'lost'
                  ? 'bg-[var(--color-error)] text-[var(--color-on-primary)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
              }`}
            >
              I Lost Something
            </button>
            <button
              type="button"
              onClick={() => setType('found')}
              className={`rounded-xl py-2 text-xs font-bold uppercase tracking-wider transition ${
                type === 'found'
                  ? 'bg-[var(--color-success)] text-[var(--color-on-primary)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
              }`}
            >
              I Found Something
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                Item Title *
              </label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Blue Stainless Water Bottle"
                className="nv-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="nv-input w-full rounded-xl px-3 py-2.5 text-sm"
              >
                {ITEM_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">Primary Color</label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g., blue, black, silver"
                className="nv-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">Campus Zone</label>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="nv-input w-full rounded-xl px-3 py-2.5 text-sm"
              >
                {CAMPUS_ZONES.map((z) => (
                  <option key={z.id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">Exact Spot</label>
              <input
                type="text"
                value={spotDetail}
                onChange={(e) => setSpotDetail(e.target.value)}
                placeholder="e.g., 2nd Floor Reading Desk"
                className="nv-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
              Description &amp; Identifying Marks *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Stickers, brand, scratches, or special details..."
              className="nv-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">Your Name</label>
              <input
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="e.g., Suyash Gupta"
                className="nv-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                Contact / Handover Note
              </label>
              <input
                type="text"
                value={contactHint}
                onChange={(e) => setContactHint(e.target.value)}
                placeholder="e.g., Left at Library Desk"
                className="nv-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Photo upload */}
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
              Item Photo (Optional)
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-3 text-xs text-[var(--color-text-secondary)] transition hover:border-[var(--color-primary)]">
              <span className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-[var(--color-primary)]" />
                {imagePreview ? 'Photo attached — click to replace' : 'Upload local photo preview'}
              </span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              {imagePreview && (
                <img src={imagePreview} alt="Upload preview" className="h-9 w-12 rounded object-cover" />
              )}
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-4 py-2.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {uploading ? 'Saving...' : 'Submit to Nivarna'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
