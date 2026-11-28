"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const ALLOWED_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""], .allow-select';

function isEditableOrAllowed(target) {
  if (!target || typeof target.closest !== 'function') {
    if (target?.parentElement) {
      return Boolean(target.parentElement.closest(ALLOWED_SELECTOR));
    }
    return false;
  }
  return Boolean(target.closest(ALLOWED_SELECTOR));
}

/**
 * Silently blocks casual text copying, right-clicking, image dragging, and
 * common copy/save/print/source shortcuts on public routes, while keeping
 * form fields, explicit `.allow-select` blocks (e.g. bank transfer details),
 * and all `/admin` routes unrestricted.
 */
export default function ContentProtection() {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    if (isAdminRoute) {
      document.body.classList.remove('public-protected');
      return undefined;
    }

    document.body.classList.add('public-protected');

    const handleContextMenu = (e) => {
      if (isEditableOrAllowed(e.target)) return;
      e.preventDefault();
    };

    const handleDragStart = (e) => {
      const target = e.target;
      const isImage =
        target instanceof Element &&
        (target.tagName === 'IMG' || Boolean(target.closest('img')));

      if (isImage || !isEditableOrAllowed(target)) {
        e.preventDefault();
      }
    };

    const handleCopy = (e) => {
      if (isEditableOrAllowed(e.target)) return;
      e.preventDefault();
    };

    const handleKeyDown = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;

      const key = (e.key || '').toLowerCase();

      // Always block Save (S), View Source (U), and Print (P) on public pages
      if (key === 's' || key === 'u' || key === 'p') {
        e.preventDefault();
        return;
      }

      // Block Copy (C) outside form fields and explicit selectable blocks
      if (key === 'c' && !isEditableOrAllowed(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.classList.remove('public-protected');
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAdminRoute]);

  return null;
}
