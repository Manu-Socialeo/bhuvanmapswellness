/**
 * Bhuvan Maps Wellness — Canonical Navigation Component
 * Single Source of Truth for the Header Emblem, Brand Wordmark, Nav Links & Mobile Menu.
 * Preserves the Non-Negotiable Prime Directive from AGENTS.md:
 * NEVER remove, hide, or alter the brand emblem (images/logo_badge.png?v=3) or the wordmark (BHUVAN MAPS WELLNESS).
 */

window.BhuvanNavbar = function BhuvanNavbar({ onOpenRegister, activePage = "home" }) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <>
      {/* 1. TOP NOTICE / QUICK BANNER */}
      <div className="bg-[#122A1E] text-[#DCE8DD] text-xs sm:text-[13px] py-2.5 px-4 text-center border-b border-[#1E3B2C] relative z-50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2 sm:gap-4 tracking-wide font-sans">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>✨ <strong>2026 Batch Enrollment Open:</strong> 50% Flat Discount Active!</span>
          </span>
          <span className="hidden md:inline text-sage-400 opacity-60">•</span>
          <span className="hidden sm:inline">🌅 Daily Google Meet: <strong>5:45 AM - 6:45 AM IST</strong></span>
          <span className="hidden md:inline text-sage-400 opacity-60">•</span>
          <a href="/classes/" className="underline hover:text-white font-semibold transition">Explore All Classes &rarr;</a>
        </div>
      </div>

      {/* 2. MAIN STICKY NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#F4F7F2]/95 backdrop-blur-md border-b border-sage-200/60 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between">
          
          {/* Brand Emblem & Wordmark (Strict Non-Negotiable Rule from AGENTS.md) */}
          <a href="/" className="flex items-center gap-2.5 sm:gap-3 group flex-shrink-0">
            <img 
              src="/images/logo_badge.png?v=3" 
              alt="Bhuvan Maps Wellness Emblem" 
              className="w-9 h-9 sm:w-10 sm:h-10 object-contain rounded-full shadow-xs group-hover:scale-105 transition-transform duration-300"
            />
            <span className="font-serif text-base sm:text-xl md:text-2xl tracking-[0.12em] uppercase text-forest-900 font-normal whitespace-nowrap">
              BHUVAN <span className="font-semibold text-sage-600">MAPS</span> WELLNESS
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] font-medium text-forest-900 tracking-wider font-sans">
            <a href="/#about" className={`hover:text-sage-600 transition ${activePage === 'about' ? 'text-sage-700 font-semibold' : ''}`}>About Us</a>
            <a href="/classes/" className={`hover:text-sage-600 transition ${activePage === 'classes' ? 'text-sage-700 font-semibold' : ''}`}>Classes</a>
            <a href="/blogs/" className={`hover:text-sage-600 transition ${activePage === 'blogs' ? 'text-sage-700 font-semibold' : ''}`}>Blogs</a>
            <a 
              href="/portal/" 
              target="_blank" 
              rel="noopener noreferrer" 
              id="btn-nav-lms"
              role="button"
              aria-label="LMS Video Vault"
              className="px-3 py-1 rounded-full bg-sage-100 hover:bg-sage-200 text-forest-900 border border-sage-300/80 transition flex items-center gap-1.5 font-semibold text-xs shadow-2xs"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>LMS</span>
            </a>
            <a href="/gallery/" className={`hover:text-sage-600 transition ${activePage === 'gallery' ? 'text-sage-700 font-semibold' : ''}`}>Gallery</a>
            <a href="/#testimonials" className="hover:text-sage-600 transition">Testimonials</a>
            <a href="/#contact" className="hover:text-sage-600 transition">Contact</a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden sm:flex items-center gap-3">
            <a 
              href="https://www.instagram.com/bhuvan_maps_wellness" 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 rounded-full border border-sage-300 text-forest-900 hover:bg-sage-100 transition flex items-center justify-center"
              title="Instagram: Yoga with Bhuvan"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>

            <button
              type="button"
              data-open-schedule
              aria-label="Weekly Yoga Class Schedule"
              title="Weekly Yoga Class Schedule"
              className="p-2 rounded-full border border-sage-300 text-forest-900 hover:bg-sage-100 transition flex items-center justify-center cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </button>

            <button 
              onClick={() => onOpenRegister ? onOpenRegister('3-month') : (window.location.href = '/classes/')}
              className="bg-sage-500 hover:bg-forest-900 text-white font-medium text-xs px-5 py-2.5 rounded-full transition-all duration-300 ease-in-out shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5 group whitespace-nowrap"
            >
              <span>Join Now</span>
              <span className="group-hover:translate-x-1 transition-transform duration-300 ease-in-out">&rarr;</span>
            </button>
          </div>

          {/* Mobile Actions + Menu Toggle Button */}
          <div className="flex lg:hidden items-center gap-2">
            <div className="flex sm:hidden items-center gap-1.5">
              <a href="https://www.instagram.com/bhuvan_maps_wellness" target="_blank" rel="noopener noreferrer" aria-label="Instagram: Yoga with Bhuvan" title="Instagram: Yoga with Bhuvan" className="p-2 rounded-full border border-sage-300 text-forest-900 hover:bg-sage-100 transition flex items-center justify-center">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
            <button
              type="button"
              data-open-schedule
              aria-label="Weekly Yoga Class Schedule"
              title="Weekly Yoga Class Schedule"
              className="p-2 rounded-full border border-sage-300 text-forest-900 hover:bg-sage-100 transition flex items-center justify-center cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </button>
            </div>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-forest-900 hover:bg-sage-100"
            aria-label="Toggle Navigation Menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
          </div>
        </div>

        {/* Mobile Animated Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#F4F7F2] border-b border-sage-300 px-6 py-5 space-y-3 shadow-md animate-fadeIn">
            <a href="/#about" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition">About Us</a>
            <a href="/classes/" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition">Classes</a>
            <a href="/blogs/" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition">Blogs</a>
            <a href="/portal/" target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition">LMS Vault</a>
            <a href="/gallery/" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition">Gallery</a>
            <a href="/#testimonials" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition">Testimonials</a>
            <a href="/#contact" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition">Contact</a>
            
            <div className="pt-3 border-t border-sage-200 flex items-center justify-between gap-3">
              <a 
                href="https://wa.me/916364215251" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-xs text-forest-900 font-semibold flex items-center gap-1.5"
              >
                <span>WhatsApp:</span>
                <span className="text-emerald-700">+91 63642 15251</span>
              </a>
              <button 
                onClick={() => { setMobileMenuOpen(false); if (onOpenRegister) onOpenRegister('3-month'); else window.location.href = '/classes/'; }}
                className="bg-sage-500 text-white font-medium text-xs px-4 py-2 rounded-full"
              >
                Join Now &rarr;
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

