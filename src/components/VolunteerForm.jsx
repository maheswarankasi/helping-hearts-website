"use client";

import { useState } from 'react';
import { submitVolunteer } from '@/app/actions';
import { volunteerAvailability, volunteerInterests } from '@/lib/siteContent';
import { PHONE_INPUT_PROPS, normalisePhone, phoneError } from '@/lib/phone';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  interest: '',
  availability: '',
  message: '',
};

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

  if (!values.address.trim()) errors.address = 'Please enter your address.';
  if (!values.city.trim()) errors.city = 'Please enter your city.';
  if (!values.interest) errors.interest = 'Please choose how you would like to help.';
  if (!values.availability) errors.availability = 'Please choose your availability.';

  return errors;
}

/**
 * Defined at module scope on purpose. Declaring it inside the component body
 * creates a brand new component type on every render, which defeats the React
 * Compiler's memoisation and remounts the node each keystroke.
 */
function FieldError({ id, message }) {
  if (!message) return null;

  return (
    <p
      id={id}
      className="mt-2 text-sm font-medium text-brand-red flex items-center gap-2"
    >
      <i className="fa-solid fa-circle-exclamation"></i>
      {message}
    </p>
  );
}

export default function VolunteerForm() {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const handleChange = (name) => (e) => {
    // The phone field discards non-digits as they are typed.
    const value =
      name === 'phone' ? normalisePhone(e.target.value) : e.target.value;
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHasSubmitted(true);
    setSaveError(null);

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    const result = await submitVolunteer(values);
    setIsSaving(false);

    if (result.ok) {
      setValues(EMPTY_FORM);
      setHasSubmitted(false);
      setIsDone(true);
      return;
    }

    // The server re-validates, so it can reject input the browser let through.
    if (result.errors) setErrors(result.errors);
    if (result.message) setSaveError(result.message);
  };

  const fieldClasses = (name) =>
    `w-full rounded-2xl border bg-brand-cream/60 dark:bg-[#142342] px-5 py-3.5 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none transition focus:bg-white dark:focus:bg-[#192b50] focus:ring-4 ${
      errors[name]
        ? 'border-brand-red focus:ring-red-100 dark:focus:ring-red-900/40'
        : 'border-gray-200 dark:border-slate-700 focus:border-brand-blue dark:focus:border-blue-400 focus:ring-blue-100 dark:focus:ring-blue-900/40'
    }`;

  if (isDone) {
    return (
      <div className="text-center py-10">
        <div className="w-20 h-20 mx-auto rounded-full bg-green-50 dark:bg-emerald-500/15 text-green-600 dark:text-emerald-400 flex items-center justify-center text-4xl mb-6">
          <i className="fa-solid fa-circle-check"></i>
        </div>
        <h3 className="font-heading text-3xl font-black text-gray-900 dark:text-white mb-4">
          Welcome to the family!
        </h3>
        <p className="text-gray-600 dark:text-slate-300 max-w-md mx-auto mb-8 leading-relaxed">
          Your details have reached us. One of our coordinators will get in
          touch with you soon to talk through the next steps.
        </p>
        <button
          type="button"
          onClick={() => setIsDone(false)}
          className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full border-2 border-brand-blue dark:border-blue-400 text-brand-blue dark:text-blue-300 font-bold font-heading hover:bg-brand-blue hover:text-white dark:hover:bg-blue-500 dark:hover:border-blue-500 transition-all"
        >
          Sign up someone else
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="name" className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-2">
            <i className="fa-solid fa-user text-brand-blue dark:text-blue-300 mr-2"></i>
            Full Name <span className="text-brand-red dark:text-rose-400">*</span>
          </label>
          <input
            id="name"
            type="text"
            required
            placeholder="Your full name"
            value={values.name}
            onChange={handleChange('name')}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className={fieldClasses('name')}
          />
          <FieldError id="name-error" message={errors.name} />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-2">
            <i className="fa-solid fa-envelope text-brand-blue dark:text-blue-300 mr-2"></i>
            Email Address <span className="text-brand-red dark:text-rose-400">*</span>
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="you@example.com"
            value={values.email}
            onChange={handleChange('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            className={fieldClasses('email')}
          />
          <FieldError id="email-error" message={errors.email} />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-2">
            <i className="fa-solid fa-phone text-brand-blue dark:text-blue-300 mr-2"></i>
            Mobile Number <span className="text-brand-red dark:text-rose-400">*</span>
          </label>
          <input
            id="phone"
            required
            {...PHONE_INPUT_PROPS}
            value={values.phone}
            onChange={handleChange('phone')}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            className={fieldClasses('phone')}
          />
          <FieldError id="phone-error" message={errors.phone} />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="address" className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-2">
            <i className="fa-solid fa-map-location-dot text-brand-blue dark:text-blue-300 mr-2"></i>
            Address <span className="text-brand-red dark:text-rose-400">*</span>
          </label>
          <textarea
            id="address"
            rows={2}
            required
            placeholder="Your postal address"
            value={values.address}
            onChange={handleChange('address')}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? 'address-error' : undefined}
            className={`${fieldClasses('address')} resize-y`}
          />
          <FieldError id="address-error" message={errors.address} />
        </div>

        <div>
          <label htmlFor="city" className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-2">
            <i className="fa-solid fa-location-dot text-brand-blue dark:text-blue-300 mr-2"></i>
            City <span className="text-brand-red dark:text-rose-400">*</span>
          </label>
          <input
            id="city"
            type="text"
            required
            placeholder="e.g. Coimbatore"
            value={values.city}
            onChange={handleChange('city')}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'city-error' : undefined}
            className={fieldClasses('city')}
          />
          <FieldError id="city-error" message={errors.city} />
        </div>

        <div>
          <label htmlFor="interest" className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-2">
            <i className="fa-solid fa-hand-holding-heart text-brand-blue dark:text-blue-300 mr-2"></i>
            How would you like to help?{' '}
            <span className="text-brand-red dark:text-rose-400">*</span>
          </label>
          <select
            id="interest"
            required
            value={values.interest}
            onChange={handleChange('interest')}
            aria-invalid={Boolean(errors.interest)}
            aria-describedby={errors.interest ? 'interest-error' : undefined}
            className={fieldClasses('interest')}
          >
            <option value="">Select an option</option>
            {volunteerInterests.map((interest) => (
              <option key={interest} value={interest}>
                {interest}
              </option>
            ))}
          </select>
          <FieldError id="interest-error" message={errors.interest} />
        </div>

        <div>
          <label
            htmlFor="availability"
            className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-2"
          >
            <i className="fa-solid fa-clock text-brand-blue dark:text-blue-300 mr-2"></i>
            Availability <span className="text-brand-red dark:text-rose-400">*</span>
          </label>
          <select
            id="availability"
            required
            value={values.availability}
            onChange={handleChange('availability')}
            aria-invalid={Boolean(errors.availability)}
            aria-describedby={
              errors.availability ? 'availability-error' : undefined
            }
            className={fieldClasses('availability')}
          >
            <option value="">Select an option</option>
            {volunteerAvailability.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          <FieldError id="availability-error" message={errors.availability} />
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-bold text-gray-700 dark:text-slate-200 mb-2">
          <i className="fa-solid fa-comment-dots text-brand-blue dark:text-blue-300 mr-2"></i>
          Anything else you would like us to know?{' '}
          <span className="text-gray-400 dark:text-slate-500 font-medium">(optional)</span>
        </label>
        <textarea
          id="message"
          rows={4}
          placeholder="Your background, skills, or any questions you have..."
          value={values.message}
          onChange={handleChange('message')}
          className={`${fieldClasses('message')} resize-y`}
        />
      </div>

      {saveError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-5 py-4 text-brand-red dark:text-rose-300 font-medium flex items-start gap-3"
        >
          <i className="fa-solid fa-circle-exclamation mt-0.5"></i>
          <span>{saveError}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
        <button
          type="submit"
          disabled={isSaving}
          className="w-full sm:w-auto bg-brand-red text-white font-heading font-bold text-lg px-10 py-4 rounded-full hover:bg-red-800 hover:-translate-y-1 transition-all shadow-lg shadow-brand-red/30 flex items-center justify-center gap-3 disabled:opacity-70 disabled:hover:translate-y-0"
        >
          {isSaving ? (
            <>
              <i className="fa-solid fa-spinner fa-spin"></i> Submitting...
            </>
          ) : (
            <>
              Join Us <i className="fa-solid fa-heart"></i>
            </>
          )}
        </button>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Fields marked <span className="text-brand-red dark:text-rose-400 font-bold">*</span> are
          required.
        </p>
      </div>
    </form>
  );
}
