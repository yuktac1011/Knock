import Link from 'next/link';

export function CTASection() {
  return (
    <section className="py-28 bg-[#C41E3A] relative overflow-hidden text-white">
      {/* Abstract geometric circle background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg className="w-full h-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 5 }, (_, i) =>
            Array.from({ length: 7 }, (_, j) => (
              <circle key={`${i}-${j}`} cx={i * 80} cy={j * 60} r="45"
                fill="none" stroke="white" strokeWidth="0.75" />
            ))
          )}
        </svg>
      </div>

      <div className="relative max-w-4xl mx-auto px-6 text-center">
        <h2 className="text-display-lg font-black mb-6">
          See zero-trust in action.<br />No setup required.
        </h2>
        <p className="text-xl text-red-100 mb-10 max-w-2xl mx-auto font-normal leading-relaxed">
          The live dashboard runs on synthetic traffic out of the box.
          Trigger lateral movement attacks, watch the graph go red, and quarantine services — all in your browser.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/dashboard"
            id="cta-live-demo-btn"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-white text-[#C41E3A] font-bold text-lg hover:bg-red-50 transition-all duration-200 shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Open Live Dashboard
          </Link>
          <a
            href="https://github.com/yuktac1011/Zero-Trust-Access-Control-for-Decentralized-APIs"
            target="_blank"
            rel="noopener noreferrer"
            id="cta-github-btn"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-xl border-2 border-white/40 text-white font-bold text-lg hover:bg-white/10 transition-all duration-200"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            View Source on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
