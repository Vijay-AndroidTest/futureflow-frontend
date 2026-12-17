'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const STORAGE_KEY = 'ff_consent_v2';

function applyGtagConsent(granted) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const state = granted ? 'granted' : 'denied';
  window.gtag('consent', 'update', {
    ad_storage: state,
    ad_user_data: state,
    ad_personalization: state,
    analytics_storage: state,
  });
}

export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Defer to Google's certified TCF v2.2 CMP (e.g., AdSense Privacy & Messaging) if active
    if (typeof window.__tcfapi === 'function') {
      return;
    }

    const raf = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === 'granted') {
          applyGtagConsent(true);
          setVisible(false);
        } else if (saved === 'denied') {
          applyGtagConsent(false);
          setVisible(false);
        } else {
          setVisible(true);
        }
      } catch {
        setVisible(true);
      }
    });

    const handleOpenPreferences = () => setVisible(true);
    window.addEventListener('ff-open-consent', handleOpenPreferences);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('ff-open-consent', handleOpenPreferences);
    };
  }, []);

  const handleChoice = (granted) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, granted ? 'granted' : 'denied');
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
    applyGtagConsent(granted);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Privacy and cookie consent"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md z-[150] bg-white border border-slate-200 rounded-2xl shadow-2xl p-5 text-slate-700"
    >
      <p className="text-xs font-black uppercase tracking-[0.2em] text-[#0B1739] mb-2">
        Privacy &amp; Cookie Settings
      </p>
      <p className="text-xs leading-relaxed text-slate-600 mb-4">
        FutureFlow AI uses cookies for essential site functionality and, with your consent, analytics measurement. Review our{' '}
        <Link href="/privacy-policy" className="text-[#0878F9] font-semibold underline hover:text-[#0B1739]">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => handleChoice(false)}
          className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-[#0B1739] hover:bg-slate-50 transition-colors"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleChoice(true)}
          className="px-4 py-2 rounded-lg bg-[#0878F9] text-white text-xs font-bold hover:bg-[#0660c8] transition-colors"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}

export function ConsentPreferencesButton() {
  const handleClick = () => {
    if (typeof window === 'undefined') return;
    if (typeof window.__tcfapi === 'function') {
      try {
        window.__tcfapi('displayConsentUi', 2, () => {});
        return;
      } catch {
        // Fallback to local consent dialog
      }
    }
    window.dispatchEvent(new Event('ff-open-consent'));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="text-[9px] font-bold text-slate-400 hover:text-white uppercase tracking-[0.25em] transition-colors"
    >
      Privacy Settings
    </button>
  );
}
