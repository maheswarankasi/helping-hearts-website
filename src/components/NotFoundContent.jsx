import Link from 'next/link';

export default function NotFoundContent() {
  return (
    <section className="relative pt-36 pb-20 lg:pt-44 lg:pb-28 bg-brand-cream dark:bg-[#081021] overflow-hidden transition-colors">
      {/* Subtle decorative ambient glow matching brand palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-blue/5 dark:bg-blue-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-brand-red/5 dark:bg-rose-500/10 blur-3xl"
      />

      <div className="container mx-auto px-4 max-w-3xl relative z-10">
        <div className="bg-white dark:bg-[#0f1c36] rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-xl shadow-brand-blue/5 dark:shadow-black/30 px-8 py-14 md:px-14 md:py-20 text-center">
          {/* Brand compass icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-brand-softblue dark:bg-[#142342] text-brand-blue dark:text-blue-300 text-3xl mb-6 border border-blue-100 dark:border-slate-700 shadow-sm">
            <i className="fa-solid fa-compass" aria-hidden="true"></i>
          </div>

          {/* 404 Numeral */}
          <p className="font-heading text-xs font-extrabold uppercase tracking-[0.25em] text-brand-red dark:text-rose-400 mb-3">
            Error 404
          </p>
          <div
            aria-hidden="true"
            className="font-heading text-7xl sm:text-8xl md:text-9xl font-black leading-none tracking-tight text-brand-blue dark:text-white mb-4 select-none"
          >
            4<span className="text-brand-red dark:text-rose-400">0</span>4
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-4">
            Page Not Found
          </h1>

          <div className="w-16 h-1.5 bg-brand-red rounded-full mx-auto mb-6"></div>

          <p className="text-gray-600 dark:text-slate-300 text-base md:text-lg leading-relaxed max-w-xl mx-auto mb-10">
            The page you are looking for may have been moved, renamed, or is no
            longer available. You can return home or explore our ongoing care
            programmes below.
          </p>

          {/* Primary & Secondary Quick Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-brand-blue hover:bg-brand-red text-white font-heading font-bold text-sm sm:text-base shadow-lg shadow-brand-blue/20 dark:shadow-black/30 transition-all hover:-translate-y-0.5"
            >
              <i className="fa-solid fa-house text-xs" aria-hidden="true"></i>
              <span>Back to Home</span>
            </Link>

            <Link
              href="/programs"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-brand-softblue dark:bg-[#142342] text-brand-blue dark:text-blue-300 hover:bg-brand-blue hover:text-white dark:hover:bg-blue-500 dark:hover:text-white font-heading font-bold text-sm sm:text-base border border-blue-100 dark:border-slate-700 transition-all hover:-translate-y-0.5"
            >
              <i
                className="fa-solid fa-hand-holding-heart text-xs"
                aria-hidden="true"
              ></i>
              <span>Our Programs</span>
            </Link>

            <Link
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white dark:bg-[#081021] text-gray-700 dark:text-slate-200 hover:text-brand-blue dark:hover:text-blue-300 hover:border-brand-blue/40 dark:hover:border-blue-400/50 font-heading font-bold text-sm sm:text-base border border-gray-200 dark:border-slate-700 transition-all hover:-translate-y-0.5"
            >
              <i
                className="fa-solid fa-envelope text-xs"
                aria-hidden="true"
              ></i>
              <span>Contact Us</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
