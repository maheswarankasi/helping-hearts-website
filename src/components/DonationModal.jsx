"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

const emptySubscribe = () => () => {};
import { submitDonation } from '@/app/actions';
import DonationQr from './DonationQr';
import { formatAmount } from '@/lib/firestoreUtils';
import { PHONE_INPUT_PROPS, normalisePhone, phoneError } from '@/lib/phone';
import {
  ID_TYPES,
  ID_TYPE_OPTIONS,
  idInputProps,
  idLabel,
  idNumberError,
  normaliseIdNumber,
} from '@/lib/identity';
import { useSiteConfig } from './SiteConfigProvider';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  address: '',
  idType: ID_TYPES.PAN,
  idNumber: '',
  amount: '',
  message: '',
};

const QUICK_AMOUNTS = [500, 1500, 3000, 10000];

function validate(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Please enter your name.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const phoneProblem = phoneError(values.phone);
  if (phoneProblem) errors.phone = phoneProblem;

  if (!values.address.trim()) {
    errors.address = 'Please enter your address.';
  }

  const idProblem = idNumberError(values.idType, values.idNumber);
  if (idProblem) errors.idNumber = idProblem;

  const amount = Number(values.amount);
  if (!String(values.amount).trim()) {
    errors.amount = 'Please enter an amount.';
  } else if (!Number.isFinite(amount) || amount < 1) {
    errors.amount = 'Please enter a valid amount.';
  }

  return errors;
}

/**
 * Defined at module scope on purpose — see the note in VolunteerForm.jsx.
 */
function FieldError({ message }) {
  if (!message) return null;

  return (
    <p className="mt-1.5 text-xs font-medium text-brand-red flex items-center gap-1.5">
      <i className="fa-solid fa-circle-exclamation"></i>
      {message}
    </p>
  );
}

export default function DonationModal({ onClose }) {
  const siteInfo = useSiteConfig();
  const donation = siteInfo.donation || { upiId: '', bank: {} };
  // 'details' collects who is giving; 'pay' shows the QR to scan.
  const [step, setStep] = useState('details');
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [savedAmount, setSavedAmount] = useState(null);
  const [copied, setCopied] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  useEffect(() => {
    // Measure scrollbar width before locking body scroll to eliminate page layout shift
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handleChange = (name) => (e) => {
    // Phone drops non-digits; idNumber is normalised for whichever of
    // PAN/Aadhaar is currently selected — both as they are typed, so neither
    // can be entered in an invalid shape.
    let value = e.target.value;
    if (name === 'phone') value = normalisePhone(value);
    if (name === 'idNumber') value = normaliseIdNumber(values.idType, value);

    setValues((prev) => ({ ...prev, [name]: value }));
    setSaveError(null);

    if (hasSubmitted) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  // Switching between PAN and Aadhaar clears whatever was typed — a PAN and
  // an Aadhaar number look nothing alike, so keeping the old value around
  // would just carry over an invalid one.
  const handleIdTypeChange = (idType) => {
    setValues((prev) => ({ ...prev, idType, idNumber: '' }));
    setSaveError(null);
    if (hasSubmitted) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.idNumber;
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHasSubmitted(true);
    setSaveError(null);

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    const result = await submitDonation(values);
    setIsSaving(false);

    if (result.ok) {
      setSavedAmount(result.amount);
      setStep('pay');
      return;
    }

    // The server re-validates, so it can reject input the browser let through.
    if (result.errors) setErrors(result.errors);
    if (result.message) setSaveError(result.message);
  };

  const copyUpiId = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(donation.upiId || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked — the id is on screen to copy by hand.
    }
  }, [donation.upiId]);

  const fieldClasses = (name) =>
    `w-full rounded-xl border bg-brand-cream/60 dark:bg-[#142342] px-4 py-3 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none transition focus:bg-white dark:focus:bg-[#192b50] focus:ring-4 ${
      errors[name]
        ? 'border-brand-red focus:ring-red-100 dark:focus:ring-red-900/40'
        : 'border-gray-200 dark:border-slate-700 focus:border-brand-blue dark:focus:border-blue-400 focus:ring-blue-100 dark:focus:ring-blue-900/40'
    }`;

  if (!mounted) return null;

  return createPortal(
    <div
      className="public-theme fixed inset-0 z-[9999] overflow-y-auto overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="donation-modal-title"
    >
      {/* Full-viewport fixed backdrop covering entire screen */}
      <div
        className="fixed inset-0 bg-gray-900/70 dark:bg-black/80 backdrop-blur-sm transition-opacity pointer-events-auto"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Centering container */}
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-center pointer-events-none">
        {/* Modal card */}
        <div
          className="relative bg-white dark:bg-[#0f1c36] dark:border dark:border-slate-800 rounded-[2rem] w-full max-w-xl shadow-2xl max-h-[92vh] overflow-y-auto text-left pointer-events-auto transform transition-all"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 w-10 h-10 bg-gray-100 dark:bg-[#142342] rounded-full flex items-center justify-center text-gray-700 dark:text-slate-200 hover:bg-brand-red hover:text-white transition z-10"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>

          <div className="p-8 md:p-10">
          {step === 'details' ? (
            <>
              <h3
                id="donation-modal-title"
                className="font-heading text-3xl font-black text-gray-900 dark:text-white mb-2"
              >
                Make a Donation
              </h3>
              <div className="w-12 h-1.5 bg-brand-red rounded-full mb-4"></div>
              <p className="text-gray-500 dark:text-slate-400 mb-8">
                Tell us a little about yourself so we can send your receipt.
                You&apos;ll get our payment QR code on the next step.
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="donor-name"
                      className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-1.5"
                    >
                      Full Name <span className="text-brand-red dark:text-rose-400">*</span>
                    </label>
                    <input
                      id="donor-name"
                      type="text"
                      required
                      placeholder="Your full name"
                      value={values.name}
                      onChange={handleChange('name')}
                      className={fieldClasses('name')}
                    />
                    <FieldError message={errors.name} />
                  </div>

                  <div>
                    <label
                      htmlFor="donor-phone"
                      className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-1.5"
                    >
                      Mobile <span className="text-brand-red dark:text-rose-400">*</span>
                    </label>
                    <input
                      id="donor-phone"
                      required
                      {...PHONE_INPUT_PROPS}
                      value={values.phone}
                      onChange={handleChange('phone')}
                      className={fieldClasses('phone')}
                    />
                    <FieldError message={errors.phone} />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="donor-email"
                    className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-1.5"
                  >
                    Email <span className="text-brand-red dark:text-rose-400">*</span>
                  </label>
                  <input
                    id="donor-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={values.email}
                    onChange={handleChange('email')}
                    className={fieldClasses('email')}
                  />
                  <FieldError message={errors.email} />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-1.5">
                    Identity Proof <span className="text-brand-red dark:text-rose-400">*</span>
                  </label>
                  <div className="flex gap-2 mb-3" role="radiogroup" aria-label="Identity proof type">
                    {ID_TYPE_OPTIONS.map((option) => {
                      const isSelected = values.idType === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleIdTypeChange(option.value)}
                          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-bold border transition ${
                            isSelected
                              ? 'bg-brand-blue text-white border-brand-blue dark:bg-blue-600 dark:border-blue-500'
                              : 'bg-brand-cream dark:bg-[#142342] text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:border-brand-blue dark:hover:border-blue-400'
                          }`}
                        >
                          <i
                            className={`fa-regular ${
                              isSelected ? 'fa-square-check' : 'fa-square'
                            }`}
                          ></i>
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  <label
                    htmlFor="donor-id-number"
                    className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-1.5"
                  >
                    {idLabel(values.idType)}{' '}
                    <span className="text-brand-red dark:text-rose-400">*</span>
                  </label>
                  <input
                    id="donor-id-number"
                    required
                    {...idInputProps(values.idType)}
                    value={values.idNumber}
                    onChange={handleChange('idNumber')}
                    className={`${fieldClasses('idNumber')} uppercase tracking-wider`}
                  />
                  <FieldError message={errors.idNumber} />
                  <p className="mt-1.5 text-xs text-gray-500 dark:text-slate-400">
                    Required so we can issue a valid donation receipt.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="donor-address"
                    className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-1.5"
                  >
                    Address <span className="text-brand-red dark:text-rose-400">*</span>
                  </label>
                  <textarea
                    id="donor-address"
                    rows={2}
                    required
                    placeholder="Your postal address, for the donation receipt"
                    value={values.address}
                    onChange={handleChange('address')}
                    className={`${fieldClasses('address')} resize-y`}
                  />
                  <FieldError message={errors.address} />
                </div>

                <div>
                  <label
                    htmlFor="donor-amount"
                    className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-1.5"
                  >
                    Amount (₹) <span className="text-brand-red dark:text-rose-400">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {QUICK_AMOUNTS.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() =>
                          handleChange('amount')({
                            target: { value: String(amount) },
                          })
                        }
                        className={`px-4 py-1.5 rounded-full text-sm font-bold border transition ${
                          String(values.amount) === String(amount)
                            ? 'bg-brand-blue text-white border-brand-blue dark:bg-blue-600 dark:border-blue-500'
                            : 'bg-brand-cream dark:bg-[#142342] text-brand-blue dark:text-blue-300 border-gray-200 dark:border-slate-700 hover:border-brand-blue dark:hover:border-blue-400'
                        }`}
                      >
                        ₹{amount.toLocaleString('en-IN')}
                      </button>
                    ))}
                  </div>
                  <input
                    id="donor-amount"
                    type="number"
                    min="1"
                    step="1"
                    required
                    placeholder="Or enter another amount"
                    value={values.amount}
                    onChange={handleChange('amount')}
                    className={fieldClasses('amount')}
                  />
                  <FieldError message={errors.amount} />
                </div>


                <div>
                  <label
                    htmlFor="donor-message"
                    className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-1.5"
                  >
                    Message{' '}
                    <span className="text-gray-400 dark:text-slate-500 font-medium">(optional)</span>
                  </label>
                  <textarea
                    id="donor-message"
                    rows={3}
                    placeholder="Anything you would like to tell us"
                    value={values.message}
                    onChange={handleChange('message')}
                    className={`${fieldClasses('message')} resize-y`}
                  />
                </div>

                <p className="text-xs text-gray-500 dark:text-slate-300 leading-relaxed bg-brand-cream dark:bg-[#142342] dark:border dark:border-slate-800 rounded-xl p-4">
                  <i className="fa-solid fa-shield-halved text-brand-blue dark:text-blue-300 mr-2"></i>
                  We never ask for your card number, UPI PIN, OTP, or bank
                  password. You pay directly from your own UPI app by scanning
                  our QR code.
                </p>

                {saveError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-brand-red dark:text-rose-300 text-sm font-medium flex items-start gap-2"
                  >
                    <i className="fa-solid fa-circle-exclamation mt-0.5"></i>
                    <span>{saveError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSaving}
                  className="group w-full bg-brand-red text-white font-heading font-bold text-lg px-8 py-4 rounded-full hover:bg-red-800 transition-all shadow-lg shadow-brand-red/30 flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {isSaving ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin"></i> Saving...
                    </>
                  ) : (
                    <>
                      <span>Continue to Payment</span>
                      <i className="fa-solid fa-arrow-right pt-[2px] transition-transform group-hover:translate-x-1 shrink-0"></i>
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-green-50 dark:bg-emerald-500/15 text-green-600 dark:text-emerald-400 flex items-center justify-center text-3xl mb-5">
                  <i className="fa-solid fa-qrcode"></i>
                </div>
                <h3
                  id="donation-modal-title"
                  className="font-heading text-3xl font-black text-gray-900 dark:text-white mb-3"
                >
                  Scan &amp; Pay {formatAmount(savedAmount)}
                </h3>
                <p className="text-gray-500 dark:text-slate-400 mb-8">
                  Thank you, {values.name.trim().split(' ')[0]}. Open Google
                  Pay, PhonePe, Paytm, or any UPI app and scan the code below.
                </p>
              </div>

              {/* Carries the amount the donor just entered, so their UPI app
                  opens pre-filled. */}
              <DonationQr
                amount={savedAmount}
                note={`Donation - ${values.name.trim()}`}
              />

              <div className="mt-8 space-y-3">
                {donation.upiId && (
                  <div className="flex items-center justify-between gap-3 bg-brand-softblue dark:bg-[#142342] dark:border dark:border-slate-800 rounded-xl px-5 py-4">
                    <div className="min-w-0 allow-select">
                      <p className="text-xs text-gray-500 dark:text-slate-400 font-bold uppercase tracking-widest mb-1">
                        UPI ID
                      </p>
                      <p className="font-heading font-bold text-brand-blue dark:text-blue-300 truncate">
                        {donation.upiId}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={copyUpiId}
                      className="shrink-0 px-4 py-2 rounded-full bg-brand-blue text-white text-sm font-bold hover:bg-brand-red transition"
                    >
                      {copied ? (
                        <>
                          <i className="fa-solid fa-check mr-1"></i> Copied
                        </>
                      ) : (
                        'Copy'
                      )}
                    </button>
                  </div>
                )}

                {donation.bank?.accountNumber && (
                  <div className="bg-brand-cream dark:bg-[#142342] dark:border dark:border-slate-800 rounded-xl px-5 py-4 text-sm allow-select">
                    <p className="text-xs text-gray-500 dark:text-slate-400 font-bold uppercase tracking-widest mb-2">
                      Bank Transfer
                    </p>
                    <dl className="space-y-1 text-gray-700 dark:text-slate-300">
                      {donation.bank.accountName && (
                        <div className="flex gap-2">
                          <dt className="font-semibold text-gray-900 dark:text-white">Name:</dt>
                          <dd>{donation.bank.accountName}</dd>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <dt className="font-semibold text-gray-900 dark:text-white">A/c No:</dt>
                        <dd>{donation.bank.accountNumber}</dd>
                      </div>
                      {donation.bank.ifsc && (
                        <div className="flex gap-2">
                          <dt className="font-semibold text-gray-900 dark:text-white">IFSC:</dt>
                          <dd>{donation.bank.ifsc}</dd>
                        </div>
                      )}
                      {donation.bank.bankName && (
                        <div className="flex gap-2">
                          <dt className="font-semibold text-gray-900 dark:text-white">Bank:</dt>
                          <dd>{donation.bank.bankName}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}
              </div>

              {(siteInfo.email || siteInfo.phone) && (
                <div className="mt-8 bg-brand-cream dark:bg-[#142342] dark:border dark:border-slate-800 rounded-2xl p-5 text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
                  <p className="font-bold text-gray-800 dark:text-white mb-2">
                    <i className="fa-solid fa-circle-info text-brand-blue dark:text-blue-300 mr-2"></i>
                    One last step
                  </p>
                  <p>
                    Since we do not use a payment gateway, your transfer
                    won&apos;t reach us automatically. Please send the payment
                    screenshot or UPI reference number
                    {siteInfo.email && (
                      <>
                        {' '}to{' '}
                        <a
                          href={`mailto:${siteInfo.email}`}
                          className="text-brand-blue dark:text-blue-300 font-semibold hover:underline break-all"
                        >
                          {siteInfo.email}
                        </a>
                      </>
                    )}
                    {siteInfo.email && siteInfo.phone && ' or'}
                    {siteInfo.phone && (
                      <>
                        {' '}WhatsApp it to{' '}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {siteInfo.phone}
                        </span>
                      </>
                    )}{' '}
                    so we can confirm it and issue your receipt.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="mt-6 w-full bg-brand-blue text-white font-heading font-bold px-8 py-4 rounded-full hover:bg-brand-red transition-colors"
              >
                Done
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  </div>,
  document.body
);
}
