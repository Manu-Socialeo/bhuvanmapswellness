import json
import os

with open("public/data/articles.json", "r", encoding="utf-8") as f:
    articles = json.load(f)

articles_json_str = json.dumps(articles, ensure_ascii=False)

html_template = """<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bhuvan Wellness Journal | Science, Tradition &amp; Yogic Living</title>
  
  <!-- Tab Icons & Favicon -->
  <link rel="icon" type="image/png" sizes="32x32" href="../images/favicon.png" />
  <link rel="icon" type="image/x-icon" href="../favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="../images/apple-touch-icon.png" />

  <!-- Canonical & Crawl Directive -->
  <link rel="canonical" href="https://www.bhuvanmapswellness.com/blogs" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  <meta name="theme-color" content="#0B3B2C" />
  <meta name="description" content="Explore the Bhuvan Wellness Journal: Authentic Mysore classical yoga alignment, pranayama breathwork science, meditation, sound healing, and yogic lifestyle codified by Bhuvan H L." />
  <meta name="keywords" content="Bhuvan Maps Wellness, Yoga Blog, Mysore Yoga, Hatha Yoga Alignment, Pranayama Science, Yoga Nidra, Bhuvan H L, Yogic Anatomy, Breathwork Mastery" />
  <meta name="author" content="Bhuvan H L" />

  <!-- OpenGraph / Social Meta -->
  <meta property="og:site_name" content="Bhuvan Maps Wellness Journal" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://www.bhuvanmapswellness.com/blogs" />
  <meta property="og:title" content="Bhuvan Wellness Journal | Science, Tradition &amp; Yogic Living" />
  <meta property="og:description" content="Authentic Mysore classical yoga, physiological science, pranayama protocols, and ancient wisdom by Bhuvan H L (Certified 500-hr YTTC Mysuru)." />
  <meta property="og:image" content="https://www.bhuvanmapswellness.com/images/og_share.jpg" />

  <!-- Google Fonts: Playfair Display + Cormorant Garamond + Plus Jakarta Sans -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">

  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            forest: {
              50: '#F0F6F3',
              100: '#DCE8E1',
              200: '#BAD3C5',
              700: '#15523E',
              800: '#0F4433',
              900: '#0B3B2C',
              950: '#06241B'
            },
            gold: {
              50: '#FDFBF4',
              100: '#F9F4E2',
              200: '#F2E5BA',
              300: '#E8D28B',
              400: '#DEBF5D',
              500: '#D4AF37',
              600: '#BA9626',
              700: '#94751A',
              800: '#755B17',
              900: '#5A4616'
            },
            cream: {
              50: '#FFFFFF',
              100: '#FDFBF7',
              200: '#FAF6ED',
              300: '#F4ECE0',
              400: '#EBE0CF',
              500: '#DECDB5'
            },
            charcoal: {
              700: '#4A5568',
              800: '#2D3748',
              900: '#1A202C'
            }
          },
          fontFamily: {
            serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
            display: ['"Playfair Display"', 'serif'],
            cormorant: ['"Cormorant Garamond"', 'serif'],
            sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif']
          },
          boxShadow: {
            'ivory': '0 4px 20px -2px rgba(11, 59, 44, 0.05), 0 2px 6px -1px rgba(11, 59, 44, 0.03)',
            'ivory-hover': '0 12px 30px -4px rgba(11, 59, 44, 0.1), 0 4px 12px -2px rgba(212, 175, 55, 0.12)',
            'gold-glow': '0 0 25px rgba(212, 175, 55, 0.35)'
          }
        }
      }
    }
  </script>

  <!-- React 18 & ReactDOM via CDN -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>

  <!-- Initial embedded catalog for instant zero-latency loading -->
  <script>
    window.__INITIAL_ARTICLES__ = __ARTICLES_DATA_PLACEHOLDER__;
  </script>

  <style>
    /* Custom Scrollbar */
    ::-webkit-scrollbar {
      width: 8px;
    }
    ::-webkit-scrollbar-track {
      background: #FDFBF7;
    }
    ::-webkit-scrollbar-thumb {
      background: #D4AF37;
      border-radius: 4px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #0B3B2C;
    }
    
    .gold-gradient-text {
      background: linear-gradient(135deg, #D4AF37 0%, #F5DE88 50%, #B89324 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .forest-gradient-bg {
      background: linear-gradient(145deg, #0B3B2C 0%, #15523E 100%);
    }
    .ivory-card {
      background-color: #FFFFFF;
      border: 1px solid #EFEAE0;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .ivory-card:hover {
      border-color: #D4AF37;
    }
    
    /* Prose styling for article reader */
    .article-body p {
      margin-bottom: 1.5rem;
      line-height: 1.85;
      color: #2D3748;
      font-size: 1.0625rem;
    }
    .article-body strong {
      color: #0B3B2C;
      font-weight: 600;
    }
    .article-body em {
      font-family: 'Playfair Display', serif;
      font-style: italic;
      color: #0B3B2C;
    }
  </style>
</head>
<body class="bg-cream-100 text-charcoal-900 font-sans antialiased selection:bg-gold-200 selection:text-forest-900 min-h-screen flex flex-col">
  <div id="blog-app"></div>

  <!-- React Blog Engine Application -->
  <script type="text/babel">
    const { useState, useEffect, useMemo, useRef } = React;

    // --- ICON SVGs (Built-in Zero-Latency Vectors) ---
    const Icons = {
      ArrowLeft: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      ),
      ArrowRight: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      ),
      Search: () => (
        <svg className="w-5 h-5 text-forest-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
      Clock: () => (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" strokeWidth="2" />
          <polyline points="12 6 12 12 16 14" strokeWidth="2" />
        </svg>
      ),
      Calendar: () => (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2" />
          <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2" />
          <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2" />
          <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2" />
        </svg>
      ),
      Sparkles: () => (
        <svg className="w-4 h-4 text-gold-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z" clipRule="evenodd" />
        </svg>
      ),
      Check: () => (
        <svg className="w-4 h-4 text-gold-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
        </svg>
      ),
      ChevronDown: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      ),
      Share: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="18" cy="5" r="3" strokeWidth="2" />
          <circle cx="6" cy="12" r="3" strokeWidth="2" />
          <circle cx="18" cy="19" r="3" strokeWidth="2" />
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" strokeWidth="2" />
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" strokeWidth="2" />
        </svg>
      ),
      Bookmark: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      ),
      AlertCircle: () => (
        <svg className="w-5 h-5 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" strokeWidth="2" />
          <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2" />
          <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2" />
        </svg>
      ),
      BookOpen: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      X: () => (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      )
    };

    // Categories List
    const CATEGORIES = [
      { id: "all", name: "All Articles" },
      { id: "hatha-yoga-asana-alignment", name: "Hatha Yoga & Asana Alignment" },
      { id: "pranayama-breathwork-mastery", name: "Pranayama & Breathwork Mastery" },
      { id: "meditation-mindfulness", name: "Meditation & Mindfulness" },
      { id: "sound-healing-vibrational-therapy", name: "Sound Healing & Vibrational Therapy" },
      { id: "corporate-wellness-ergonomics", name: "Corporate Wellness & Ergonomics" },
      { id: "therapeutic-yoga-injury-recovery", name: "Therapeutic Yoga & Injury Recovery" },
      { id: "nutrition-ayurvedic-lifestyle", name: "Nutrition & Ayurvedic Lifestyle" },
      { id: "yogic-anatomy-physiology", name: "Yogic Anatomy & Physiology" },
      { id: "stress-management-mental-clarity", name: "Stress Management & Mental Clarity" },
      { id: "womens-wellness-hormonal-balance", name: "Women's Wellness & Hormonal Balance" },
      { id: "beginners-guide-daily-yoga", name: "Beginners Guide to Daily Yoga" },
      { id: "yoga-philosophy-ancient-wisdom", name: "Yoga Philosophy & Ancient Wisdom" }
    ];

    // --- MAIN BLOG APP COMPONENT ---
    function BlogApp() {
      const [articles, setArticles] = useState(window.__INITIAL_ARTICLES__ || []);
      const [currentRoute, setCurrentRoute] = useState({ view: 'archive', slug: null, category: 'all' });
      const [searchQuery, setSearchQuery] = useState('');
      const [selectedCategory, setSelectedCategory] = useState('all');
      const [readingProgress, setReadingProgress] = useState(0);
      const [copiedToast, setCopiedToast] = useState(false);
      const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

      // Fetch dynamic articles if available from API / fallback JSON
      useEffect(() => {
        async function fetchArticles() {
          try {
            const res = await fetch('/api/blogs');
            if (res.ok) {
              const data = await res.json();
              if (data.articles && data.articles.length > 0) {
                setArticles(data.articles);
                return;
              }}
          } catch (e) {
            console.log("Using static data fallback");
          }

          try {
            const res = await fetch('/data/articles.json');
            if (res.ok) {
              const data = await res.json();
              if (Array.isArray(data) && data.length > 0) {
                setArticles(data);
              }
            }
          } catch (err) {
            console.log("Loaded embedded initial dataset");
          }
        }
        fetchArticles();
      }, []);

      // Hash-based routing listener
      const parseHash = () => {
        const hash = window.location.hash.replace(/^#\/?/, '');
        const urlParams = new URLSearchParams(window.location.search);
        const querySlug = urlParams.get('slug');
        const queryCat = urlParams.get('category');

        if (querySlug) {
          return { view: 'article', slug: querySlug, category: 'all' };
        }
        if (queryCat) {
          return { view: 'archive', slug: null, category: queryCat };
        }

        if (!hash || hash === '' || hash === '/') {
          return { view: 'archive', slug: null, category: 'all' };
        }
        if (hash.startsWith('category/')) {
          const cat = hash.replace('category/', '');
          return { view: 'archive', slug: null, category: cat };
        }
        // Individual article slug
        return { view: 'article', slug: hash, category: 'all' };
      };

      useEffect(() => {
        const handleRouting = () => {
          const route = parseHash();
          setCurrentRoute(route);
          if (route.category) {
            setSelectedCategory(route.category);
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        };

        handleRouting();
        window.addEventListener('hashchange', handleRouting);
        return () => window.removeEventListener('hashchange', handleRouting);
      }, []);

      // Reading progress bar calculation
      useEffect(() => {
        const handleScroll = () => {
          const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (totalHeight > 0) {
            const currentProgress = (window.scrollY / totalHeight) * 100;
            setReadingProgress(Math.min(100, Math.max(0, currentProgress)));
          }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
      }, []);

      // Navigation helpers
      const navigateToArticle = (slug) => {
        window.location.hash = `#/${slug}`;
      };

      const navigateToArchive = (cat = 'all') => {
        if (cat === 'all') {
          window.location.hash = '#/';
        } else {
          window.location.hash = `#/category/${cat}`;
        }
      };

      const handleShare = () => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(window.location.href);
          setCopiedToast(true);
          setTimeout(() => setCopiedToast(false), 2500);
        }
      };

      // Active article object
      const activeArticle = useMemo(() => {
        if (currentRoute.view !== 'article') return null;
        return articles.find(a => a.slug === currentRoute.slug) || articles[0];
      }, [currentRoute, articles]);

      // Filtered articles for Archive
      const filteredArticles = useMemo(() => {
        return articles.filter(art => {
          const matchesCategory = selectedCategory === 'all' || 
            art.categorySlug === selectedCategory || 
            art.category.toLowerCase() === selectedCategory.toLowerCase();
          
          const matchesSearch = !searchQuery.trim() || 
            art.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
            art.summary.toLowerCase().includes(searchQuery.toLowerCase()) || 
            (art.tags && art.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
          
          return matchesCategory && matchesSearch;
        });
      }, [articles, selectedCategory, searchQuery]);

      // Featured / Spotlight Article
      const featuredArticle = useMemo(() => {
        return articles.find(a => a.featured) || articles[0];
      }, [articles]);

      return (
        <div className="flex-1 flex flex-col">
          {/* Top Sticky Reading Progress Bar */}
          <div 
            className="fixed top-0 left-0 h-[3px] bg-gradient-to-r from-gold-500 via-gold-300 to-gold-600 z-50 transition-all duration-150 ease-out"
            style={{ width: `${readingProgress}%` }}
          />

          {/* Navigation Bar */}
          <header className="sticky top-0 z-40 bg-cream-100/95 backdrop-blur-md border-b border-[#EFEAE0] transition">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
              
              {/* Logo with Back to Home Link */}
              <div className="flex items-center gap-3">
                <a href="/" className="flex items-center gap-2 group">
                  <img 
                    src="../images/logo_badge.png" 
                    alt="Bhuvan Maps Wellness Emblem" 
                    className="w-10 h-10 object-contain drop-shadow-sm group-hover:scale-105 transition"
                    onError={(e) => { e.target.src = '/images/logo_badge.png'; }}
                  />
                  <div className="flex flex-col">
                    <span className="font-serif text-lg font-bold tracking-wider text-forest-900 group-hover:text-forest-700 transition">
                      BHUVAN <span className="text-gold-600 font-semibold">MAPS</span> WELLNESS
                    </span>
                    <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-charcoal-700">
                      Journal of Science &amp; Tradition
                    </span>
                  </div>
                </a>
              </div>

              {/* Desktop Nav Links */}
              <nav className="hidden md:flex items-center gap-7 text-xs font-semibold tracking-wider text-charcoal-800 uppercase">
                <a href="/" className="hover:text-gold-600 transition">Home</a>
                <a href="/#classes" className="hover:text-gold-600 transition">Classes</a>
                <a href="/#lms" className="hover:text-gold-600 transition">LMS Vault</a>
                <a href="/#about" className="hover:text-gold-600 transition">About Bhuvan</a>
                <a 
                  href="#/" 
                  onClick={(e) => { e.preventDefault(); navigateToArchive('all'); }} 
                  className={`transition pb-0.5 ${currentRoute.view === 'archive' ? 'text-forest-900 border-b-2 border-gold-500' : 'hover:text-gold-600'}`}
                >
                  All Articles
                </a>
              </nav>

              {/* Action Buttons */}
              <div className="hidden sm:flex items-center gap-3">
                <a 
                  href="https://wa.me/919901874290?text=Hello%20Bhuvan,%20I%20am%20reading%20the%20Bhuvan%20Wellness%20Journal%20and%20would%20like%20to%20join%20the%205:45%20AM%20Morning%20Yoga%20Batch."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-forest-900 hover:bg-forest-800 text-gold-300 hover:text-white px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition shadow-sm hover:shadow-md flex items-center gap-2 border border-gold-500/30"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Join 5:45 AM Batch
                </a>
              </div>

              {/* Mobile Menu Toggle */}
              <div className="md:hidden flex items-center">
                <button 
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 text-forest-900 focus:outline-none"
                  aria-label="Toggle navigation menu"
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

            {/* Mobile Dropdown Menu */}
            {mobileMenuOpen && (
              <div className="md:hidden bg-cream-50 border-b border-[#EFEAE0] px-6 py-4 space-y-3">
                <a href="/" className="block text-sm font-semibold text-forest-900 hover:text-gold-600">Main Website (Home)</a>
                <a href="/#classes" className="block text-sm font-semibold text-forest-900 hover:text-gold-600">Live Zoom Classes</a>
                <a href="/#lms" className="block text-sm font-semibold text-forest-900 hover:text-gold-600">LMS Video Vault</a>
                <a href="/#about" className="block text-sm font-semibold text-forest-900 hover:text-gold-600">About Instructor</a>
                <a 
                  href="#/" 
                  onClick={() => { navigateToArchive('all'); setMobileMenuOpen(false); }}
                  className="block text-sm font-semibold text-gold-600"
                >
                  Journal Archive (12 Categories)
                </a>
                <div className="pt-2">
                  <a 
                    href="https://wa.me/919901874290" 
                    className="block text-center bg-forest-900 text-gold-300 py-2.5 rounded-full text-xs font-semibold"
                  >
                    Join Morning Zoom Batch
                  </a>
                </div>
              </div>
            )}
          </header>

          {/* Toast Notification */}
          {copiedToast && (
            <div className="fixed bottom-6 right-6 z-50 bg-forest-900 text-gold-300 px-5 py-3 rounded-full text-xs font-semibold shadow-xl border border-gold-500/40 flex items-center gap-2">
              <Icons.Check /> Link copied to clipboard!
            </div>
          )}

          {/* MAIN VIEW CONTROLLER */}
          <main className="flex-1">
            {currentRoute.view === 'article' && activeArticle ? (
              <ArticleReaderView 
                article={activeArticle}
                allArticles={articles}
                onNavigate={navigateToArticle}
                onBack={() => navigateToArchive(selectedCategory)}
                onShare={handleShare}
                onSelectCategory={(cat) => navigateToArchive(cat)}
              />
            ) : (
              <ArchiveCatalogView 
                articles={filteredArticles}
                allArticles={articles}
                categories={CATEGORIES}
                selectedCategory={selectedCategory}
                onSelectCategory={(cat) => { setSelectedCategory(cat); navigateToArchive(cat); }}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                featuredArticle={featuredArticle}
                onNavigateArticle={navigateToArticle}
              />
            )}
          </main>

          {/* FOOTER */}
          <footer className="bg-forest-950 text-cream-200 border-t border-forest-900 py-16 mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
                
                {/* Brand Column */}
                <div className="md:col-span-2 space-y-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src="../images/logo_badge.png" 
                      alt="Bhuvan Maps Wellness Logo" 
                      className="w-10 h-10 object-contain drop-shadow" 
                      onError={(e) => { e.target.src = '/images/logo_badge.png'; }}
                    />
                    <span className="font-serif text-xl font-bold tracking-wider text-white">
                      BHUVAN <span className="text-gold-500">MAPS</span> WELLNESS
                    </span>
                  </div>
                  <p className="text-xs text-cream-400 max-w-md leading-relaxed">
                    Bhuvan Maps Wellness is dedicated to authentic classical Mysore yoga, physiological alignment, conscious pranayama breathwork, and nervous system restoration. Founded by Bhuvan H L, Certified 500-hr YTTC Instructor from Yoga with Srinatha Mysuru.
                  </p>
                  <div className="text-[11px] text-gold-400 font-medium">
                    ✦ Live Morning Zoom Classes: 5:45 AM – 6:45 AM IST (Monday to Friday)
                  </div>
                </div>

                {/* Quick Links */}
                <div>
                  <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold-400 mb-4">
                    Explore Journal
                  </h4>
                  <ul className="space-y-2 text-xs text-cream-400">
                    <li><a href="#/category/hatha-yoga-asana-alignment" onClick={() => navigateToArchive('hatha-yoga-asana-alignment')} className="hover:text-gold-300 transition">Hatha Yoga Alignment</a></li>
                    <li><a href="#/category/pranayama-breathwork-mastery" onClick={() => navigateToArchive('pranayama-breathwork-mastery')} className="hover:text-gold-300 transition">Breathwork &amp; Kumbhaka</a></li>
                    <li><a href="#/category/meditation-mindfulness" onClick={() => navigateToArchive('meditation-mindfulness')} className="hover:text-gold-300 transition">Meditation &amp; Dharana</a></li>
                    <li><a href="#/category/therapeutic-yoga-injury-recovery" onClick={() => navigateToArchive('therapeutic-yoga-injury-recovery')} className="hover:text-gold-300 transition">Therapeutic Spine Health</a></li>
                    <li><a href="#/category/yogic-anatomy-physiology" onClick={() => navigateToArchive('yogic-anatomy-physiology')} className="hover:text-gold-300 transition">Fascia &amp; Nadis</a></li>
                  </ul>
                </div>

                {/* Main Website Links */}
                <div>
                  <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold-400 mb-4">
                    Mysore Academy
                  </h4>
                  <ul className="space-y-2 text-xs text-cream-400">
                    <li><a href="/" className="hover:text-gold-300 transition">Main Portal</a></li>
                    <li><a href="/#classes" className="hover:text-gold-300 transition">Morning Batch Schedule</a></li>
                    <li><a href="/#lms" className="hover:text-gold-300 transition">LMS Video Vault</a></li>
                    <li><a href="/#about" className="hover:text-gold-300 transition">Instructor Bio</a></li>
                    <li>
                      <a 
                        href="https://wa.me/919901874290" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="hover:text-gold-300 transition flex items-center gap-1.5 text-emerald-400"
                      >
                        WhatsApp Consultation →
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="pt-8 border-t border-forest-900 flex flex-col sm:flex-row items-center justify-between text-[11px] text-cream-500 gap-4">
                <p>© 2026 Bhuvan Maps Wellness. All rights reserved. Mysuru, Karnataka, India.</p>
                <p className="text-center sm:text-right">
                  Science-Backed • Authentic Mysore Tradition • Certified 500-hr YTTC
                </p>
              </div>
            </div>
          </footer>
        </div>
      );
    }

    // --- COMPONENT: ARCHIVE CATALOG VIEW ---
    function ArchiveCatalogView({ 
      articles, 
      allArticles,
      categories, 
      selectedCategory, 
      onSelectCategory, 
      searchQuery, 
      onSearchChange, 
      featuredArticle, 
      onNavigateArticle 
    }) {
      
      // Calculate category counts
      const counts = useMemo(() => {
        const map = { all: allArticles.length };
        allArticles.forEach(a => {
          map[a.categorySlug] = (map[a.categorySlug] || 0) + 1;
        });
        return map;
      }, [allArticles]);

      return (
        <div>
          
          {/* HERO SECTION */}
          <section className="relative bg-gradient-to-b from-cream-200 via-cream-100 to-cream-100 py-16 md:py-24 border-b border-[#EFEAE0] overflow-hidden">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
              
              {/* Golden Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-100/80 border border-gold-400/40 text-forest-900 text-xs font-semibold tracking-widest uppercase mb-6 shadow-2xs">
                <Icons.Sparkles />
                <span>Bhuvan Wellness Journal</span>
                <span className="text-gold-600">•</span>
                <span>Mysore Tradition</span>
              </div>

              {/* Main Headline */}
              <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold text-forest-900 tracking-tight leading-[1.15] mb-6">
                Science, Tradition &amp; <br className="hidden sm:inline" />
                <span className="italic font-normal gold-gradient-text">Yogic Living</span>
              </h1>

              {/* Subtitle */}
              <p className="max-w-2xl mx-auto text-charcoal-700 text-sm sm:text-base leading-relaxed mb-8">
                Explore in-depth clinical guides, biomechanical alignment principles, breath retention mastery, and ancient Mysore philosophy codified for modern human vitality.
              </p>

              {/* Instant Search Bar */}
              <div className="max-w-xl mx-auto relative shadow-ivory rounded-full bg-white border border-[#EFEAE0] focus-within:border-gold-500 focus-within:ring-2 focus-within:ring-gold-200 transition-all">
                <div className="flex items-center px-4 py-2.5">
                  <Icons.Search />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search precision alignment, vagus nerve, lumbar spine..." 
                    className="w-full bg-transparent px-3 text-sm text-charcoal-900 placeholder-charcoal-700/60 focus:outline-none"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => onSearchChange('')}
                      className="text-charcoal-700 hover:text-forest-900 p-1"
                      title="Clear search"
                    >
                      <Icons.X />
                    </button>
                  )}
                </div>
              </div>

              {/* Trust Indicators */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-[11px] font-semibold text-charcoal-700 tracking-wider uppercase">
                <span>✦ 12 Comprehensive Guides</span>
                <span>•</span>
                <span>Evidence-Based Biomechanics</span>
                <span>•</span>
                <span>Certified 500-hr YTTC Lineage</span>
              </div>
            </div>
          </section>

          {/* CATEGORY NAVIGATION PILLS (All 12 Categories + All Articles) */}
          <section className="sticky top-20 z-30 bg-cream-100/95 backdrop-blur-md border-b border-[#EFEAE0] py-4 shadow-2xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {categories.map(cat => {
                  const isActive = selectedCategory === cat.id;
                  const count = counts[cat.id] || 0;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => onSelectCategory(cat.id)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 flex items-center gap-2 border ${
                        isActive 
                          ? 'bg-forest-900 text-gold-300 border-gold-500 shadow-sm ring-1 ring-gold-400' 
                          : 'bg-white text-charcoal-800 border-[#EFEAE0] hover:border-gold-400 hover:text-forest-900'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        isActive ? 'bg-gold-500/20 text-gold-300' : 'bg-cream-200 text-charcoal-700'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* MAIN ARTICLES CATALOG */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
            
            {/* FEATURED / SPOTLIGHT ARTICLE BANNER */}
            {selectedCategory === 'all' && !searchQuery && featuredArticle && (
              <section className="bg-white rounded-3xl border border-[#EFEAE0] shadow-ivory hover:shadow-ivory-hover transition overflow-hidden p-6 sm:p-8 lg:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  {/* Spotlight Image */}
                  <div className="lg:col-span-7 relative group cursor-pointer overflow-hidden rounded-2xl" onClick={() => onNavigateArticle(featuredArticle.slug)}>
                    <img 
                      src={featuredArticle.image} 
                      alt={featuredArticle.title} 
                      className="w-full h-72 sm:h-96 object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                      onError={(e) => { e.target.src = '/images/class_hatha.jpg'; }}
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3.5 py-1.5 rounded-full bg-forest-900/90 text-gold-300 border border-gold-400/50 text-[11px] font-bold tracking-wider uppercase backdrop-blur-xs flex items-center gap-1.5 shadow-md">
                        <Icons.Sparkles /> SPOTLIGHT GUIDE
                      </span>
                    </div>
                  </div>

                  {/* Spotlight Content */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center gap-3 text-xs text-charcoal-700">
                      <span className="font-semibold text-gold-700 uppercase tracking-wider">
                        {featuredArticle.category}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Icons.Clock /> {featuredArticle.readTime}
                      </span>
                    </div>

                    <h2 
                      onClick={() => onNavigateArticle(featuredArticle.slug)}
                      className="font-serif text-2xl sm:text-3xl font-bold text-forest-900 hover:text-gold-600 transition cursor-pointer leading-snug"
                    >
                      {featuredArticle.title}
                    </h2>

                    <p className="text-sm text-charcoal-700 leading-relaxed">
                      {featuredArticle.summary}
                    </p>

                    {/* Author & Read Link */}
                    <div className="pt-4 border-t border-[#EFEAE0] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img 
                          src="../images/hero_bhuvan_meditation.jpg" 
                          alt="Bhuvan H L" 
                          className="w-9 h-9 rounded-full object-cover ring-2 ring-gold-400/60"
                          onError={(e) => { e.target.src = '/images/hero_bhuvan_meditation.jpg'; }}
                        />
                        <div>
                          <div className="text-xs font-bold text-forest-900">{featuredArticle.author}</div>
                          <div className="text-[10px] text-charcoal-700">500-hr YTTC Mysuru</div>
                        </div>
                      </div>

                      <button 
                        onClick={() => onNavigateArticle(featuredArticle.slug)}
                        className="bg-forest-900 hover:bg-forest-800 text-gold-300 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition flex items-center gap-1.5 shadow-sm group"
                      >
                        <span>Read Guide</span>
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                      </button>
                    </div>

                  </div>
                </div>
              </section>
            )}

            {/* ARTICLES GRID */}
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#EFEAE0] pb-4">
                <div>
                  <h3 className="font-serif text-2xl font-bold text-forest-900">
                    {selectedCategory === 'all' ? 'All Published Guides' : CATEGORIES.find(c => c.id === selectedCategory)?.name}
                  </h3>
                  <p className="text-xs text-charcoal-700 mt-0.5">
                    Showing {articles.length} {articles.length === 1 ? 'article' : 'articles'}
                    {searchQuery && ` matching "${searchQuery}"`}
                  </p>
                </div>

                {(selectedCategory !== 'all' || searchQuery) && (
                  <button 
                    onClick={() => { onSelectCategory('all'); onSearchChange(''); }}
                    className="text-xs font-semibold text-gold-700 hover:text-forest-900 flex items-center gap-1"
                  >
                    <span>Reset filters</span>
                    <Icons.X />
                  </button>
                )}
              </div>

              {/* Grid Cards */}
              {articles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {articles.map(article => (
                    <article 
                      key={article.id}
                      onClick={() => onNavigateArticle(article.slug)}
                      className="ivory-card rounded-2xl overflow-hidden shadow-ivory hover:shadow-ivory-hover flex flex-col cursor-pointer group"
                    >
                      {/* Thumbnail Container */}
                      <div className="relative h-52 overflow-hidden bg-cream-200">
                        <img 
                          src={article.image} 
                          alt={article.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                          loading="lazy"
                          onError={(e) => { e.target.src = '/images/class_hatha.jpg'; }}
                        />
                        <div className="absolute top-3 left-3">
                          <span className="px-2.5 py-1 rounded-full bg-forest-900/90 text-gold-300 text-[10px] font-bold tracking-wider uppercase backdrop-blur-xs shadow-sm">
                            {article.category}
                          </span>
                        </div>
                        <div className="absolute bottom-3 right-3">
                          <span className="px-2 py-0.5 rounded-md bg-white/90 text-charcoal-900 text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs shadow-2xs">
                            <Icons.Clock /> {article.readTime}
                          </span>
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="text-[11px] text-charcoal-700 flex items-center gap-1.5 font-medium">
                            <Icons.Calendar /> {article.publishedDate}
                          </div>

                          <h4 className="font-serif text-lg font-bold text-forest-900 group-hover:text-gold-700 transition leading-snug line-clamp-2">
                            {article.title}
                          </h4>

                          <p className="text-xs text-charcoal-700 leading-relaxed line-clamp-3">
                            {article.summary}
                          </p>
                        </div>

                        {/* Card Footer */}
                        <div className="pt-4 border-t border-[#EFEAE0] flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <img 
                              src="../images/hero_bhuvan_meditation.jpg" 
                              alt="Bhuvan H L" 
                              className="w-6 h-6 rounded-full object-cover ring-1 ring-gold-500" 
                              onError={(e) => { e.target.src = '/images/hero_bhuvan_meditation.jpg'; }}
                            />
                            <span className="font-semibold text-charcoal-800 text-[11px]">Bhuvan H L</span>
                          </div>

                          <span className="text-gold-700 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                            Read Article →
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-[#DECDB5] p-8 space-y-4">
                  <div className="w-12 h-12 mx-auto rounded-full bg-cream-200 flex items-center justify-center text-forest-900">
                    <Icons.Search />
                  </div>
                  <h4 className="font-serif text-xl font-bold text-forest-900">No articles match your query</h4>
                  <p className="text-xs text-charcoal-700 max-w-md mx-auto">
                    Try adjusting your search terms or select another category to view Bhuvan's classical yoga guides.
                  </p>
                  <button 
                    onClick={() => { onSelectCategory('all'); onSearchChange(''); }}
                    className="bg-forest-900 text-gold-300 px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider"
                  >
                    View All 12 Articles
                  </button>
                </div>
              )}
            </section>

            {/* NEWSLETTER / SESSIONS DISPATCH BANNER */}
            <section className="forest-gradient-bg rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl border border-gold-500/30">
              <div className="max-w-2xl space-y-4 relative z-10">
                <span className="text-xs font-semibold text-gold-400 uppercase tracking-widest flex items-center gap-2">
                  <Icons.Sparkles /> Mysore Sadhana Dispatch
                </span>
                <h3 className="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight">
                  Awaken at 5:45 AM. <br />
                  <span className="italic font-normal text-gold-300">Transform Your Biology Every Single Dawn.</span>
                </h3>
                <p className="text-xs sm:text-sm text-cream-200 leading-relaxed">
                  Join our live morning interactive Zoom batch (5:45 AM – 6:45 AM IST). Experience real-time posture adjustments, classical Mysore alignment, and complete nervous system resets.
                </p>
                <div className="pt-2 flex flex-wrap gap-4">
                  <a 
                    href="https://wa.me/919901874290?text=Hi%20Bhuvan,%20I%20would%20like%20to%20register%20for%20the%205:45%20AM%20Morning%20Yoga%20Batch."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-gold-500 hover:bg-gold-400 text-forest-950 font-bold px-6 py-3 rounded-full text-xs tracking-wider uppercase transition shadow-md hover:shadow-lg"
                  >
                    Register for Morning Batch →
                  </a>
                  <a 
                    href="/#classes" 
                    className="bg-forest-800/80 hover:bg-forest-700 text-white font-semibold px-6 py-3 rounded-full text-xs tracking-wider uppercase transition border border-white/20"
                  >
                    View Class Syllabus
                  </a>
                </div>
              </div>
            </section>

          </div>
        </div>
      );
    }

    // --- COMPONENT: ARTICLE READER VIEW ---
    function ArticleReaderView({ article, allArticles, onNavigate, onBack, onShare, onSelectCategory }) {
      const [activeHeadingId, setActiveHeadingId] = useState('');
      const [openFaqIndex, setOpenFaqIndex] = useState(0);

      // Related articles: 3 articles from catalog (excluding current article)
      const relatedArticles = useMemo(() => {
        return allArticles
          .filter(a => a.slug !== article.slug)
          .sort((a, b) => (a.categorySlug === article.categorySlug ? -1 : 1))
          .slice(0, 3);
      }, [allArticles, article]);

      // Intersection Observer for Table of Contents spy
      useEffect(() => {
        const headings = document.querySelectorAll('.article-content h2, .article-content h3');
        if (!headings.length) return;

        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              setActiveHeadingId(entry.target.id);
            }
          });
        }, { rootMargin: '-20% 0px -60% 0px' });

        headings.forEach(h => observer.observe(h));
        return () => observer.disconnect();
      }, [article]);

      return (
        <article>
          
          {/* STICKY SUB-BAR (Action Header) */}
          <div className="sticky top-20 z-30 bg-cream-100/95 backdrop-blur-md border-b border-[#EFEAE0] py-3">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
              
              {/* Back to Journal Button */}
              <button 
                onClick={onBack}
                className="inline-flex items-center gap-2 text-xs font-semibold text-forest-900 hover:text-gold-700 transition"
              >
                <Icons.ArrowLeft />
                <span>Back to Journal</span>
              </button>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button 
                  onClick={onShare}
                  className="px-3 py-1.5 rounded-full bg-white border border-[#EFEAE0] text-charcoal-700 hover:text-forest-900 text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs"
                  title="Share Article Link"
                >
                  <Icons.Share />
                  <span className="hidden sm:inline">Share</span>
                </button>
                <a 
                  href="https://wa.me/919901874290"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-forest-900 hover:bg-forest-800 text-gold-300 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition shadow-2xs"
                >
                  Book Session
                </a>
              </div>

            </div>
          </div>

          {/* ARTICLE HERO & HEADER */}
          <header className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8 space-y-6">
            
            {/* Breadcrumb Navigation */}
            <nav className="flex items-center flex-wrap gap-2 text-xs text-charcoal-700" aria-label="Breadcrumb">
              <a href="/" className="hover:text-forest-900 transition">Home</a>
              <span>/</span>
              <a href="#/" onClick={(e) => { e.preventDefault(); onBack(); }} className="hover:text-forest-900 transition">Journal</a>
              <span>/</span>
              <button 
                onClick={() => onSelectCategory(article.categorySlug)}
                className="hover:text-gold-700 font-medium transition text-forest-900"
              >
                {article.category}
              </button>
              <span>/</span>
              <span className="text-charcoal-700 truncate max-w-xs">{article.title}</span>
            </nav>

            {/* Category Badge & Meta */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-forest-900 text-gold-300 text-xs font-bold tracking-wider uppercase shadow-2xs">
                {article.category}
              </span>
              <span className="text-xs text-charcoal-700 flex items-center gap-1 font-medium">
                <Icons.Clock /> {article.readTime}
              </span>
              <span className="text-xs text-charcoal-700">•</span>
              <span className="text-xs text-charcoal-700 flex items-center gap-1 font-medium">
                <Icons.Calendar /> {article.publishedDate}
              </span>
            </div>

            {/* Title & Subtitle */}
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-forest-900 leading-tight">
              {article.title}
            </h1>
            
            <p className="font-serif text-lg sm:text-xl text-charcoal-700 italic leading-relaxed border-l-2 border-gold-500 pl-4">
              {article.subtitle}
            </p>

            {/* Author Attribution Card */}
            <div className="pt-4 border-t border-[#EFEAE0] flex items-center gap-4">
              <img 
                src="../images/hero_bhuvan_meditation.jpg" 
                alt="Bhuvan H L" 
                className="w-12 h-12 rounded-full object-cover ring-2 ring-gold-500/80 shadow-sm"
                onError={(e) => { e.target.src = '/images/hero_bhuvan_meditation.jpg'; }}
              />
              <div>
                <div className="font-serif text-base font-bold text-forest-900">
                  {article.author}
                </div>
                <div className="text-xs text-charcoal-700">
                  {article.authorRole}
                </div>
              </div>
            </div>

            {/* Panoramic Hero Image */}
            <div className="rounded-3xl overflow-hidden shadow-ivory border border-[#EFEAE0] relative mt-6">
              <img 
                src={article.image} 
                alt={article.title} 
                className="w-full h-80 sm:h-[450px] object-cover object-center"
                onError={(e) => { e.target.src = '/images/class_hatha.jpg'; }}
              />
            </div>

          </header>

          {/* TWO COLUMN READER LAYOUT (Content + Sticky Table of Contents) */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              
              {/* MAIN CONTENT COLUMN (8 Columns) */}
              <div className="lg:col-span-8 space-y-12 article-content">

                {/* 1. DIRECT ANSWER & KEY TAKEAWAYS CALLOUT CARD (AEO Optimized) */}
                <section className="bg-white rounded-2xl p-6 sm:p-8 border-2 border-gold-400/80 shadow-ivory space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-gold-700 tracking-wider uppercase">
                    <Icons.Sparkles />
                    <span>AEO Executive Summary • Direct Answer</span>
                  </div>
                  
                  <div className="font-serif text-base sm:text-lg text-forest-900 font-semibold leading-relaxed">
                    {article.aeoSummary.directAnswer}
                  </div>

                  <div className="pt-4 border-t border-[#EFEAE0] space-y-2.5">
                    <div className="text-xs font-bold text-charcoal-700 uppercase tracking-wider">
                      Key Takeaways for Practitioners:
                    </div>
                    <ul className="space-y-2">
                      {article.aeoSummary.keyTakeaways.map((takeaway, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-charcoal-800 leading-relaxed">
                          <Icons.Check />
                          <span>{takeaway}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>

                {/* 2. SCRIPTURE REFERENCE (Ancient Sanskrit Shloka Box) */}
                {article.scriptureReference && (
                  <section className="bg-gold-50/70 rounded-2xl p-6 sm:p-8 border border-gold-300 shadow-2xs space-y-3">
                    <div className="text-[11px] font-bold text-gold-800 uppercase tracking-widest flex items-center gap-1.5">
                      <Icons.BookOpen /> Ancient Scripture Foundation
                    </div>
                    
                    <div className="font-serif text-xl sm:text-2xl font-bold text-forest-900 tracking-wide">
                      {article.scriptureReference.sanskrit}
                    </div>
                    
                    <div className="text-xs font-mono text-gold-800 italic">
                      {article.scriptureReference.transliteration}
                    </div>

                    <p className="text-xs sm:text-sm text-charcoal-800 italic border-l-2 border-gold-500 pl-3 leading-relaxed">
                      "{article.scriptureReference.translation}"
                    </p>

                    <div className="text-[10px] text-charcoal-700 font-semibold tracking-wider uppercase text-right">
                      — {article.scriptureReference.source}
                    </div>
                  </section>
                )}

                {/* 3. ANATOMICAL FOCUS & BIOMECHANICAL CARD */}
                {article.anatomicalFocus && (
                  <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#EFEAE0] shadow-ivory space-y-4">
                    <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-3">
                      <div className="font-serif text-lg font-bold text-forest-900">
                        Anatomical Focus &amp; Fascial Dynamics
                      </div>
                      <span className="text-[10px] uppercase font-bold text-gold-700 bg-gold-100 px-2.5 py-0.5 rounded-full">
                        Clinical Biomechanics
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <span className="font-semibold text-charcoal-700 uppercase tracking-wider block">Target Muscles &amp; Tissues</span>
                        <div className="flex flex-wrap gap-1.5">
                          {article.anatomicalFocus.targetMuscles.map((m, idx) => (
                            <span key={idx} className="bg-cream-200 text-forest-900 px-2.5 py-1 rounded-md text-[11px] font-medium">
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="font-semibold text-charcoal-700 uppercase tracking-wider block">Fascial Meridian</span>
                        <div className="text-forest-900 font-semibold text-xs bg-cream-100 p-2 rounded-md border border-[#EFEAE0]">
                          {article.anatomicalFocus.fasciaLine}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <span className="font-semibold text-charcoal-700 text-xs uppercase tracking-wider block mb-1">Biomechanical Action</span>
                      <p className="text-xs text-charcoal-800 leading-relaxed bg-cream-50 p-3 rounded-lg border border-[#EFEAE0]">
                        {article.anatomicalFocus.biomechanicalAction}
                      </p>
                    </div>
                  </section>
                )}

                {/* 4. MAIN ARTICLE PROSE SECTIONS */}
                <div className="article-body space-y-8">
                  {article.contentSections && article.contentSections.map((section, idx) => (
                    <section key={section.id || idx} id={section.id} className="space-y-4 pt-2">
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-900 pt-2 border-b border-[#EFEAE0] pb-2">
                        {section.heading}
                      </h2>
                      <div 
                        dangerouslySetInnerHTML={{ __html: section.body }} 
                        className="space-y-4 text-charcoal-800 leading-relaxed"
                      />
                    </section>
                  ))}
                </div>

                {/* 5. STEP-BY-STEP PRACTICAL SEQUENCE */}
                {article.steps && article.steps.length > 0 && (
                  <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#EFEAE0] shadow-ivory space-y-6">
                    <div className="border-b border-[#EFEAE0] pb-3">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gold-700 block">Practical Application</span>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-forest-900">
                        Step-by-Step Alignment &amp; Execution Protocol
                      </h3>
                    </div>

                    <div className="space-y-6">
                      {article.steps.map((st, i) => (
                        <div key={i} className="flex items-start gap-4">
                          <div className="w-8 h-8 rounded-full bg-forest-900 text-gold-300 font-serif font-bold text-sm flex items-center justify-center shrink-0 shadow-sm">
                            {st.stepNumber}
                          </div>
                          <div className="space-y-2 flex-1">
                            <h4 className="font-serif text-base font-bold text-forest-900">
                              {st.title}
                            </h4>
                            <p className="text-xs sm:text-sm text-charcoal-800 leading-relaxed">
                              {st.instruction}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                              <div className="bg-gold-50/70 p-2 rounded border border-gold-200 text-charcoal-900">
                                <span className="font-semibold text-gold-800 block uppercase">Breath Cue</span>
                                {st.breathCue}
                              </div>
                              <div className="bg-cream-100 p-2 rounded border border-[#EFEAE0] text-charcoal-900">
                                <span className="font-semibold text-forest-800 block uppercase">Alignment Check</span>
                                {st.alignmentNote}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 6. CLINICAL CAUTIONS & CONTRAINDICATIONS BOX */}
                {article.cautionBox && (
                  <section className="bg-amber-50/70 rounded-2xl p-6 sm:p-8 border border-amber-300/80 shadow-2xs space-y-4">
                    <div className="flex items-center gap-2">
                      <Icons.AlertCircle />
                      <h4 className="font-serif text-lg font-bold text-amber-900">
                        Clinical Contraindications &amp; Joint Safety
                      </h4>
                    </div>

                    <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-medium">
                      {article.cautionBox.warningText}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
                      <div className="space-y-1">
                        <span className="font-bold text-red-900 uppercase tracking-wider block">Contraindications</span>
                        <ul className="space-y-1.5 list-disc list-inside text-charcoal-800">
                          {article.cautionBox.contraindications.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-1">
                        <span className="font-bold text-forest-900 uppercase tracking-wider block">Recommended Modifications</span>
                        <ul className="space-y-1.5 list-disc list-inside text-charcoal-800">
                          {article.cautionBox.modifications.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </section>
                )}

                {/* 7. INTERACTIVE FAQ ACCORDION */}
                {article.faqs && article.faqs.length > 0 && (
                  <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#EFEAE0] shadow-ivory space-y-6">
                    <div className="border-b border-[#EFEAE0] pb-3">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gold-700 block">Expert Inquiry</span>
                      <h3 className="font-serif text-2xl font-bold text-forest-900">
                        Frequently Asked Questions
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {article.faqs.map((faq, idx) => {
                        const isOpen = openFaqIndex === idx;
                        return (
                          <div 
                            key={idx} 
                            className="border border-[#EFEAE0] rounded-xl overflow-hidden transition"
                          >
                            <button
                              onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                              className="w-full text-left px-5 py-4 bg-cream-50 hover:bg-cream-100 flex items-center justify-between gap-4 transition"
                            >
                              <span className="font-serif text-sm sm:text-base font-bold text-forest-900">
                                {faq.question}
                              </span>
                              <span className={`text-gold-600 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                                <Icons.ChevronDown />
                              </span>
                            </button>
                            {isOpen && (
                              <div className="px-5 py-4 text-xs sm:text-sm text-charcoal-800 leading-relaxed bg-white border-t border-[#EFEAE0]">
                                {faq.answer}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* 8. AUTHOR BIO CARD */}
                <section className="bg-cream-200/60 rounded-3xl p-6 sm:p-8 border border-[#EFEAE0] flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  <img 
                    src="../images/hero_bhuvan_meditation.jpg" 
                    alt="Bhuvan H L" 
                    className="w-20 h-20 rounded-full object-cover ring-4 ring-gold-500 shadow-md shrink-0" 
                    onError={(e) => { e.target.src = '/images/hero_bhuvan_meditation.jpg'; }}
                  />
                  <div className="space-y-3 text-center sm:text-left flex-1">
                    <div>
                      <h4 className="font-serif text-xl font-bold text-forest-900">
                        About Bhuvan H L
                      </h4>
                      <p className="text-xs font-semibold text-gold-700">
                        Certified 500-hr YTTC Instructor (Yoga with Srinatha Mysuru)
                      </p>
                    </div>
                    <p className="text-xs text-charcoal-700 leading-relaxed">
                      With over 8 years in fitness, strength conditioning, and yogic science, Bhuvan guides practitioners worldwide through authentic classical Mysore yoga, dynamic vinyasa flow, pranayama breathwork, and deep restorative yoga nidra.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                      <a 
                        href="https://wa.me/919901874290" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="bg-forest-900 text-gold-300 px-4 py-2 rounded-full text-xs font-semibold hover:bg-forest-800 transition"
                      >
                        Learn Directly with Bhuvan →
                      </a>
                      <a 
                        href="https://www.instagram.com/bhuvan_maps_wellness" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-xs text-forest-900 hover:text-gold-700 font-semibold underline"
                      >
                        @bhuvan_maps_wellness
                      </a>
                    </div>
                  </div>
                </section>

                {/* 9. BOOK CONSULTATION CTA BANNER */}
                <section className="forest-gradient-bg rounded-3xl p-8 sm:p-10 text-white space-y-4 border border-gold-500/40 shadow-xl">
                  <div className="inline-flex items-center gap-1.5 text-gold-400 text-xs font-semibold tracking-wider uppercase">
                    <Icons.Sparkles /> Personal Guidance
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                    Book a Free 1-on-1 Yogic Health Consultation
                  </h3>
                  <p className="text-xs sm:text-sm text-cream-300 leading-relaxed max-w-xl">
                    Discuss your spinal health, chronic posture fatigue, stress levels, or get personal alignment recommendations directly from Bhuvan H L.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-4">
                    <a 
                      href="https://wa.me/919901874290?text=Hello%20Bhuvan,%20I%20would%20like%20to%20book%20a%20free%201-on-1%20consultation." 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="bg-gold-500 hover:bg-gold-400 text-forest-950 font-bold px-6 py-3 rounded-full text-xs uppercase tracking-wider transition shadow-md"
                    >
                      Schedule via WhatsApp →
                    </a>
                    <a 
                      href="/" 
                      className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3 rounded-full text-xs uppercase tracking-wider transition border border-white/20"
                    >
                      Return to Main Site
                    </a>
                  </div>
                </section>

              </div>

              {/* RIGHT STICKY SIDEBAR (4 Columns Desktop) */}
              <aside className="lg:col-span-4 space-y-8">
                
                {/* STICKY TABLE OF CONTENTS */}
                <div className="sticky top-32 space-y-8">
                  
                  <div className="bg-white rounded-2xl p-6 border border-[#EFEAE0] shadow-ivory space-y-4">
                    <h4 className="font-serif text-sm font-bold text-forest-900 uppercase tracking-wider flex items-center gap-2 border-b border-[#EFEAE0] pb-2">
                      <Icons.Bookmark /> Table of Contents
                    </h4>

                    <nav className="space-y-1.5 text-xs">
                      {article.tableOfContents && article.tableOfContents.map((toc, idx) => {
                        const isActive = activeHeadingId === toc.id;
                        return (
                          <a
                            key={idx}
                            href={`#${toc.id}`}
                            className={`block py-1.5 transition leading-snug ${
                              toc.level === 3 ? 'pl-4 text-[11px]' : 'font-medium'
                            } ${
                              isActive 
                                ? 'text-gold-700 font-bold border-l-2 border-gold-500 pl-2' 
                                : 'text-charcoal-700 hover:text-forest-900'
                            }`}
                          >
                            {toc.title}
                          </a>
                        );
                      })}
                    </nav>
                  </div>

                  {/* MORNING BATCH MINI CARD */}
                  <div className="bg-forest-900 text-white rounded-2xl p-6 border border-gold-500/40 shadow-md space-y-3">
                    <span className="text-[10px] font-bold text-gold-400 uppercase tracking-widest block">
                      Live Zoom Training
                    </span>
                    <h5 className="font-serif text-lg font-bold text-white">
                      5:45 AM Morning Batch
                    </h5>
                    <p className="text-xs text-cream-300 leading-relaxed">
                      Transform your energy with daily classical Mysore guidance. Real-time feedback via Zoom.
                    </p>
                    <a 
                      href="https://wa.me/919901874290" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="block text-center w-full bg-gold-500 hover:bg-gold-400 text-forest-950 font-bold py-2.5 rounded-full text-xs uppercase tracking-wider transition"
                    >
                      Inquire on WhatsApp
                    </a>
                  </div>

                </div>

              </aside>

            </div>
          </div>

          {/* RELATED ARTICLES SECTION */}
          {relatedArticles.length > 0 && (
            <section className="bg-cream-200/50 border-t border-[#EFEAE0] py-16 mt-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-gold-700 uppercase tracking-widest block">Curated Recommendations</span>
                    <h3 className="font-serif text-2xl font-bold text-forest-900">
                      Related Articles &amp; Studies
                    </h3>
                  </div>
                  <button 
                    onClick={onBack}
                    className="text-xs font-semibold text-forest-900 hover:text-gold-700 flex items-center gap-1"
                  >
                    <span>View all articles</span>
                    <Icons.ArrowRight />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {relatedArticles.map(rel => (
                    <article 
                      key={rel.id}
                      onClick={() => onNavigate(rel.slug)}
                      className="ivory-card rounded-2xl overflow-hidden shadow-ivory hover:shadow-ivory-hover cursor-pointer group flex flex-col justify-between"
                    >
                      <div className="relative h-44 overflow-hidden bg-cream-200">
                        <img 
                          src={rel.image} 
                          alt={rel.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                          onError={(e) => { e.target.src = '/images/class_hatha.jpg'; }}
                        />
                        <div className="absolute top-2.5 left-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-forest-900/90 text-gold-300 text-[10px] font-bold uppercase backdrop-blur-xs">
                            {rel.category}
                          </span>
                        </div>
                      </div>
                      <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] text-charcoal-700 flex items-center gap-1">
                            <Icons.Clock /> {rel.readTime}
                          </span>
                          <h4 className="font-serif text-base font-bold text-forest-900 group-hover:text-gold-700 transition leading-snug mt-1">
                            {rel.title}
                          </h4>
                        </div>
                        <span className="text-xs font-semibold text-gold-700 flex items-center gap-1 group-hover:translate-x-1 transition-transform pt-2 border-t border-[#EFEAE0]">
                          Read Guide →
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}

        </article>
      );
    }

    // Render the React app
    ReactDOM.createRoot(document.getElementById('blog-app')).render(<BlogApp />);
  </script>
</body>
</html>
"""

final_html = html_template.replace("__ARTICLES_DATA_PLACEHOLDER__", articles_json_str)

output_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "blogs", "index.html"))
with open(output_path, "w", encoding="utf-8") as f:
    f.write(final_html)

print(f"Successfully generated {output_path} ({len(final_html)} bytes)")
