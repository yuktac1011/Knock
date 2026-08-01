export function LandingFooter() {
  return (
    <footer className="bg-[#111827] text-gray-400 py-14">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid sm:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div>
            <p className="text-[#C41E3A] font-black text-xl mb-3">NullTrust</p>
            <p className="text-sm leading-relaxed">
              Zero-Trust Access Control for Decentralized APIs.
              Built for security engineers who don't accept implicit trust.
            </p>
          </div>

          {/* Links */}
          <div>
            <p className="text-white font-semibold text-sm mb-4">Resources</p>
            <ul className="space-y-2.5 text-sm">
              <li><a href="/dashboard" className="hover:text-white transition-colors">Live Dashboard</a></li>
              <li><a href="/dashboard/playground" className="hover:text-white transition-colors">Attack Playground</a></li>
              <li><a href="/dashboard/audit-log" className="hover:text-white transition-colors">Audit Log</a></li>
              <li>
                <a
                  href="https://github.com/yuktac1011/Zero-Trust-Access-Control-for-Decentralized-APIs"
                  target="_blank" rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub Repository
                </a>
              </li>
            </ul>
          </div>

          {/* Hackathon info */}
          <div>
            <p className="text-white font-semibold text-sm mb-4">Hackathon</p>
            <ul className="space-y-2 text-sm">
              <li>Built for: Hackathon 2026</li>
              <li>Stack: Next.js 16 · FastAPI · Go · OPA</li>
              <li>Deployment: Docker Compose</li>
              <li className="mt-3">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#C41E3A]/15 border border-[#C41E3A]/30 text-[#C41E3A] text-xs font-semibold">
                  🏆 Hackathon Submission
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-600">
          <p>© 2026 NullTrust · Built for the Hackathon</p>
          <div className="flex items-center gap-4">
            <span>NIST SP 800-207 compliant design</span>
            <span>·</span>
            <span>SPIFFE-inspired identity format</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
