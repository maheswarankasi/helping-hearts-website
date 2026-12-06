"use client";

import { useRef, useState } from 'react';
import SmartImage from '@/components/SmartImage';
import { isCloudinaryConfigured, uploadImages } from '@/lib/cloudinary';

/**
 * Single-image uploader backed strictly by Cloudinary.
 * Stores only the returned HTTPS Cloudinary URL (never base64) in Firestore.
 */
export default function CmsImageUploader({
  label,
  value,
  onChange,
  folder = 'HelpingHearts/CMS',
  helperText,
  aspectClass = 'h-32 w-48',
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be smaller than 10 MB.');
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const [url] = await uploadImages([file], folder);
      if (url) {
        onChange(url);
      }
    } catch (err) {
      setError(err?.message || 'Image upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
          {label}
        </label>
      )}

      <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-lg border border-slate-200 bg-slate-50/60">
        <div
          className={`relative ${aspectClass} rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0 flex items-center justify-center`}
        >
          {value ? (
            <SmartImage
              src={value}
              alt={label || 'Uploaded image'}
              fill
              sizes="240px"
              className="object-cover"
            />
          ) : (
            <div className="text-center text-slate-400 px-3">
              <i className="fa-regular fa-image text-2xl block mb-1"></i>
              <span className="text-[11px] font-medium">No image</span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2.5 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  Uploading to Cloudinary…
                </>
              ) : (
                <>
                  <i className="fa-solid fa-cloud-arrow-up"></i>
                  {value ? 'Replace Image' : 'Upload Image'}
                </>
              )}
            </button>

            {value && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:text-red-600 hover:border-red-200 transition"
              >
                <i className="fa-solid fa-trash-can"></i>
                Remove
              </button>
            )}
          </div>

          <div>
            <input
              type="text"
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Cloudinary URL or /images/... path"
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 outline-none focus:border-blue-500"
            />
          </div>

          {helperText && (
            <p className="text-[11px] text-slate-500">{helperText}</p>
          )}

          {!isCloudinaryConfigured && (
            <p className="text-[11px] text-amber-700">
              Cloudinary upload preset is not configured; you can still paste a valid image URL above.
            </p>
          )}

          {error && (
            <p className="text-xs font-medium text-red-600 flex items-center gap-1.5">
              <i className="fa-solid fa-circle-exclamation"></i>
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
