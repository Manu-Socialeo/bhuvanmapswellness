// Realtime Mysore Live Time & Weather Widget
// ========================================================
const MysoreLiveWidget = () => {
  const [mysoreTime, setMysoreTime] = useState(() => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(new Date());
    } catch (e) {
      return 'Live IST';
    }
  });
  const [weather, setWeather] = useState({
    temp: '22°C',
    condition: 'Serene & Calm',
    icon: '🌤️',
    humidity: 90
  });
  useEffect(() => {
    // Ticking Clock every second
    const timer = setInterval(() => {
      try {
        setMysoreTime(new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: 'numeric',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        }).format(new Date()));
      } catch (e) {}
    }, 1000);

    // Fetch Mysore Weather (Open-Meteo free API - no key needed)
    const fetchWeather = async () => {
      try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=12.2958&longitude=76.6394&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FKolkata');
        if (!res.ok) return;
        const data = await res.json();
        const curr = data && data.current;
        if (curr && typeof curr.temperature_2m === 'number') {
          const t = Math.round(curr.temperature_2m);
          const isDay = curr.is_day === 1;
          const code = curr.weather_code;
          let cond = 'Serene & Calm';
          let ic = isDay ? '☀️' : '🌙';
          if (code === 0) {
            cond = isDay ? 'Clear Sky' : 'Clear Night';
            ic = isDay ? '☀️' : '🌙';
          } else if (code <= 3) {
            cond = 'Partly Cloudy';
            ic = isDay ? '🌤️' : '☁️';
          } else if (code <= 48) {
            cond = 'Gentle Mist';
            ic = '🌫️';
          } else if (code <= 67) {
            cond = 'Light Rain';
            ic = '🌧️';
          } else if (code <= 82) {
            cond = 'Passing Showers';
            ic = '🌦️';
          } else if (code >= 95) {
            cond = 'Thunderstorm';
            ic = '⛈️';
          }
          setWeather({
            temp: `${t}°C`,
            condition: cond,
            icon: ic,
            humidity: curr.relative_humidity_2m
          });
        }
      } catch (err) {}
    };
    fetchWeather();
    const weatherInterval = setInterval(fetchWeather, 15 * 60 * 1000);
    return () => {
      clearInterval(timer);
      clearInterval(weatherInterval);
    };
  }, []);
  return /*#__PURE__*/React.createElement("div", {
    className: "pt-2.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-[#EAF1E9]/90 border border-sage-200/80 rounded-2xl p-3 max-w-[290px] shadow-2xs space-y-1.5 transition hover:shadow-xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between text-[10px] uppercase tracking-wider text-sage-700 font-semibold"
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-2 h-2 rounded-full bg-emerald-500 animate-pulse"
  }), /*#__PURE__*/React.createElement("span", null, "Mysuru Shala Live")), /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] text-sage-600 bg-white/70 px-1.5 py-0.5 rounded-full border border-sage-200/50"
  }, "IST")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between pt-0.5 text-forest-900"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5 text-xs font-semibold"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-3.5 h-3.5 text-sage-600 flex-shrink-0",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "10",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("polyline", {
    points: "12 6 12 12 16 14",
    strokeWidth: "2"
  })), /*#__PURE__*/React.createElement("span", {
    className: "tabular-nums tracking-tight"
  }, mysoreTime)), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5 text-xs font-bold text-forest-900"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-sm"
  }, weather.icon), /*#__PURE__*/React.createElement("span", null, weather.temp))), /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] text-sage-600 font-light flex items-center justify-between pt-0.5 border-t border-sage-200/40"
  }, /*#__PURE__*/React.createElement("span", null, weather.condition), weather.humidity && /*#__PURE__*/React.createElement("span", null, weather.humidity, "% humidity"))));
};

const {
  useState,
  useEffect,
  useMemo,
  useRef
} = React;

// --- ICON SVGs (Built-in Zero-Latency Vectors) ---
const Icons = {
  ArrowLeft: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M10 19l-7-7m0 0l7-7m-7 7h18"
  })),
  ArrowRight: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M14 5l7 7m0 0l-7 7m7-7H3"
  })),
  Search: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5 text-forest-700",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
  })),
  Clock: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-3.5 h-3.5",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "10",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("polyline", {
    points: "12 6 12 12 16 14",
    strokeWidth: "2"
  })),
  Calendar: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-3.5 h-3.5",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "3",
    y: "4",
    width: "18",
    height: "18",
    rx: "2",
    ry: "2",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "16",
    y1: "2",
    x2: "16",
    y2: "6",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "8",
    y1: "2",
    x2: "8",
    y2: "6",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "3",
    y1: "10",
    x2: "21",
    y2: "10",
    strokeWidth: "2"
  })),
  Sparkles: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-sage-500",
    fill: "currentColor",
    viewBox: "0 0 20 20"
  }, /*#__PURE__*/React.createElement("path", {
    fillRule: "evenodd",
    d: "M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z",
    clipRule: "evenodd"
  })),
  Check: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-sage-600 shrink-0",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2.5",
    d: "M5 13l4 4L19 7"
  })),
  ChevronDown: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M19 9l-7 7-7-7"
  })),
  Share: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "18",
    cy: "5",
    r: "3",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "6",
    cy: "12",
    r: "3",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "18",
    cy: "19",
    r: "3",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "8.59",
    y1: "13.51",
    x2: "15.42",
    y2: "17.49",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "15.41",
    y1: "6.51",
    x2: "8.59",
    y2: "10.49",
    strokeWidth: "2"
  })),
  Bookmark: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
  })),
  AlertCircle: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5 text-sage-600 shrink-0",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "10",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "12",
    y1: "8",
    x2: "12",
    y2: "12",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "12",
    y1: "16",
    x2: "12.01",
    y2: "16",
    strokeWidth: "2"
  })),
  BookOpen: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
  })),
  X: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M6 18L18 6M6 6l12 12"
  }))
};

// Categories List
const CATEGORIES = [{
  id: "all",
  name: "All Articles"
}, {
  id: "hatha-yoga-asana-alignment",
  name: "Hatha Yoga & Asana Alignment"
}, {
  id: "pranayama-breathwork-mastery",
  name: "Pranayama & Breathwork Mastery"
}, {
  id: "meditation-mindfulness",
  name: "Meditation & Mindfulness"
}, {
  id: "sound-healing-vibrational-therapy",
  name: "Sound Healing & Vibrational Therapy"
}, {
  id: "corporate-wellness-ergonomics",
  name: "Corporate Wellness & Ergonomics"
}, {
  id: "therapeutic-yoga-injury-recovery",
  name: "Therapeutic Yoga & Injury Recovery"
}, {
  id: "nutrition-ayurvedic-lifestyle",
  name: "Nutrition & Ayurvedic Lifestyle"
}, {
  id: "yogic-anatomy-physiology",
  name: "Yogic Anatomy & Physiology"
}, {
  id: "stress-management-mental-clarity",
  name: "Stress Management & Mental Clarity"
}, {
  id: "womens-wellness-hormonal-balance",
  name: "Women's Wellness & Hormonal Balance"
}, {
  id: "beginners-guide-daily-yoga",
  name: "Beginners Guide to Daily Yoga"
}, {
  id: "yoga-philosophy-ancient-wisdom",
  name: "Yoga Philosophy & Ancient Wisdom"
}];

// --- MAIN BLOG APP COMPONENT ---
function BlogApp() {
  const [articles, setArticles] = useState(window.__INITIAL_ARTICLES__ || []);
  const [currentRoute, setCurrentRoute] = useState({
    view: 'archive',
    slug: null,
    category: 'all'
  });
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
          }
        }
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
      return {
        view: 'article',
        slug: querySlug,
        category: 'all'
      };
    }
    if (queryCat) {
      return {
        view: 'archive',
        slug: null,
        category: queryCat
      };
    }
    if (!hash || hash === '' || hash === '/') {
      return {
        view: 'archive',
        slug: null,
        category: 'all'
      };
    }
    if (hash.startsWith('category/')) {
      const cat = hash.replace('category/', '');
      return {
        view: 'archive',
        slug: null,
        category: cat
      };
    }
    // Individual article slug
    return {
      view: 'article',
      slug: hash,
      category: 'all'
    };
  };
  useEffect(() => {
    const handleRouting = () => {
      const route = parseHash();
      setCurrentRoute(route);
      if (route.category) {
        setSelectedCategory(route.category);
      }
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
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
        const currentProgress = window.scrollY / totalHeight * 100;
        setReadingProgress(Math.min(100, Math.max(0, currentProgress)));
      }
    };
    window.addEventListener('scroll', handleScroll, {
      passive: true
    });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Navigation helpers
  const navigateToArticle = slug => {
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
      const matchesCategory = selectedCategory === 'all' || art.categorySlug === selectedCategory || art.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch = !searchQuery.trim() || art.title && art.title.toLowerCase().includes(searchQuery.toLowerCase()) || (art.summary || art.excerpt || art.meta_description || '').toLowerCase().includes(searchQuery.toLowerCase()) || art.tags && art.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) || art.keywords && art.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [articles, selectedCategory, searchQuery]);

  // Featured / Spotlight Article
  const featuredArticle = useMemo(() => {
    return articles.find(a => a.featured) || articles[0];
  }, [articles]);
  return /*#__PURE__*/React.createElement("div", {
    className: "flex-1 flex flex-col"
  }, /*#__PURE__*/React.createElement("div", {
    className: "fixed top-0 left-0 h-[3px] bg-gradient-to-r from-sage-500 via-sage-300 to-sage-600 z-50 transition-all duration-150 ease-out",
    style: {
      width: `${readingProgress}%`
    }
  }), /*#__PURE__*/React.createElement("header", {
    className: "sticky top-0 z-40 bg-[#F4F7F2]/95 backdrop-blur-md border-b border-sage-200/60 transition-all duration-300"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("a", {
    href: "/",
    className: "flex items-center gap-2.5 sm:gap-3 group flex-shrink-0"
  }, /*#__PURE__*/React.createElement("img", {
    src: "/images/logo_badge.png?v=3",
    alt: "Bhuvan Maps Wellness Emblem",
    className: "w-9 h-9 sm:w-10 sm:h-10 object-contain rounded-full shadow-xs group-hover:scale-105 transition-transform duration-300",
    onError: e => {
      e.target.src = '/images/logo_badge.png';
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "font-serif text-base sm:text-xl md:text-2xl tracking-[0.12em] uppercase text-forest-900 font-normal whitespace-nowrap"
  }, "BHUVAN ", /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-sage-600"
  }, "MAPS"), " WELLNESS")), /*#__PURE__*/React.createElement("nav", {
    className: "hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] font-medium text-forest-900 tracking-wider"
  }, /*#__PURE__*/React.createElement("a", {
    href: "/#about",
    className: "hover:text-sage-600 transition"
  }, "About Us"), /*#__PURE__*/React.createElement("a", {
    href: "/classes/",
    className: "hover:text-sage-600 transition"
  }, "Classes"), /*#__PURE__*/React.createElement("a", {
    href: "/gallery/",
    className: "hover:text-sage-600 transition"
  }, "Gallery"), /*#__PURE__*/React.createElement("a", {
    href: "/blogs/",
    className: "hover:text-sage-600 transition text-sage-700 font-semibold"
  }, "Blogs"), /*#__PURE__*/React.createElement("a", {
    href: "/#lms",
    id: "btn-nav-lms",
    role: "button",
    "aria-label": "LMS Video Vault",
    className: "px-3 py-1 rounded-full bg-sage-100 hover:bg-sage-200 text-forest-900 border border-sage-300/80 transition flex items-center gap-1.5 font-semibold text-xs shadow-2xs"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"
  }), /*#__PURE__*/React.createElement("span", null, "LMS")), /*#__PURE__*/React.createElement("a", {
    href: "/#testimonials",
    className: "hover:text-sage-600 transition"
  }, "Testimonials"), /*#__PURE__*/React.createElement("a", {
    href: "/#contact",
    className: "hover:text-sage-600 transition"
  }, "Contact")), /*#__PURE__*/React.createElement("div", {
    className: "hidden sm:flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://www.instagram.com/bhuvan_maps_wellness",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "p-2 rounded-full border border-sage-300 text-forest-900 hover:bg-sage-100 transition flex items-center justify-center",
    title: "Instagram: Yoga with Bhuvan"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-3.5 h-3.5 fill-current",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"
  }))), /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/916364215251?text=Hari%20Om%20Bhuvan%20Ji!%20I%20want%20to%20join%20the%202026%20batch.",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "bg-sage-500 hover:bg-forest-900 text-white font-medium text-xs px-5 py-2.5 rounded-full transition-all duration-300 ease-in-out shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5 group whitespace-nowrap"
  }, /*#__PURE__*/React.createElement("span", null, "Join Now"), /*#__PURE__*/React.createElement("span", {
    className: "group-hover:translate-x-1 transition-transform duration-300 ease-in-out"
  }, "\u2192"))), /*#__PURE__*/React.createElement("button", {
    onClick: () => setMobileMenuOpen(!mobileMenuOpen),
    className: "lg:hidden p-2 rounded-lg text-forest-900 hover:bg-sage-100",
    "aria-label": "Toggle Navigation Menu"
  }, mobileMenuOpen ? /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("line", {
    x1: "18",
    x2: "6",
    y1: "6",
    y2: "18"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "6",
    x2: "18",
    y1: "6",
    y2: "18"
  })) : /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("line", {
    x1: "4",
    x2: "20",
    y1: "12",
    y2: "12"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "4",
    x2: "20",
    y1: "6",
    y2: "6"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "4",
    x2: "20",
    y1: "18",
    y2: "18"
  })))), mobileMenuOpen && /*#__PURE__*/React.createElement("div", {
    className: "lg:hidden bg-[#F4F7F2] border-b border-sage-300 px-6 py-5 space-y-3 shadow-md animate-fadeIn"
  }, /*#__PURE__*/React.createElement("a", {
    href: "/#about",
    onClick: () => setMobileMenuOpen(false),
    className: "block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, "About Us"), /*#__PURE__*/React.createElement("a", {
    href: "/classes/",
    onClick: () => setMobileMenuOpen(false),
    className: "block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, "Classes"), /*#__PURE__*/React.createElement("a", {
    href: "/gallery/",
    onClick: () => setMobileMenuOpen(false),
    className: "block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, "Gallery"), /*#__PURE__*/React.createElement("a", {
    href: "/blogs/",
    onClick: () => setMobileMenuOpen(false),
    className: "block py-1 text-sm font-medium text-sage-700 font-semibold transition"
  }, "Blogs"), /*#__PURE__*/React.createElement("a", {
    href: "/#lms",
    onClick: () => setMobileMenuOpen(false),
    className: "flex items-center gap-2 py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-2 h-2 rounded-full bg-emerald-500 animate-pulse"
  }), /*#__PURE__*/React.createElement("span", null, "LMS Portal")), /*#__PURE__*/React.createElement("a", {
    href: "/#testimonials",
    onClick: () => setMobileMenuOpen(false),
    className: "block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, "Testimonials"), /*#__PURE__*/React.createElement("a", {
    href: "/#contact",
    onClick: () => setMobileMenuOpen(false),
    className: "block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, "Contact"), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 border-t border-sage-200"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/916364215251?text=Hari%20Om%20Bhuvan%20Ji!%20I%20want%20to%20join%20the%202026%20batch.",
    target: "_blank",
    className: "w-full bg-sage-500 hover:bg-forest-900 text-white font-medium text-xs py-3 rounded-full transition-all duration-300 shadow-xs flex items-center justify-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", null, "Join Now"), /*#__PURE__*/React.createElement("span", null, "\u2192"))))), copiedToast && /*#__PURE__*/React.createElement("div", {
    className: "fixed bottom-6 right-6 z-50 bg-forest-900 text-sage-300 px-5 py-3 rounded-full text-xs font-semibold shadow-xl border border-sage-400/40 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(Icons.Check, null), " Link copied to clipboard!"), /*#__PURE__*/React.createElement("main", {
    className: "flex-1"
  }, currentRoute.view === 'article' && activeArticle ? /*#__PURE__*/React.createElement(ArticleReaderView, {
    article: activeArticle,
    allArticles: articles,
    onNavigate: navigateToArticle,
    onBack: () => navigateToArchive(selectedCategory),
    onShare: handleShare,
    onSelectCategory: cat => navigateToArchive(cat)
  }) : /*#__PURE__*/React.createElement(ArchiveCatalogView, {
    articles: filteredArticles,
    allArticles: articles,
    categories: CATEGORIES,
    selectedCategory: selectedCategory,
    onSelectCategory: cat => {
      setSelectedCategory(cat);
      navigateToArchive(cat);
    },
    searchQuery: searchQuery,
    onSearchChange: setSearchQuery,
    featuredArticle: featuredArticle,
    onNavigateArticle: navigateToArticle
  })), /*#__PURE__*/React.createElement("footer", {
    id: "footer",
    className: "bg-white border-t border-sage-200/80 pt-10 pb-4 px-6 sm:px-10 text-xs font-sans"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-4 space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("img", {
    src: "/images/logo_badge.png?v=3",
    alt: "Bhuvan Maps Wellness Logo",
    className: "w-9 h-9 object-contain rounded-full shadow-2xs flex-shrink-0"
  }), /*#__PURE__*/React.createElement("span", {
    className: "font-serif text-2xl font-normal text-[#6CA382] tracking-[0.05em] small-caps block"
  }, "Bhuvan Maps Wellness")), /*#__PURE__*/React.createElement("p", {
    className: "text-[#5A6B60] font-light leading-relaxed text-xs sm:text-[13px]"
  }, "Mysuru, Karnataka, India"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2 pt-1 text-[#4A4A4A] text-xs sm:text-[13px]"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2.5"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-[#6CA382] flex-shrink-0",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
  })), /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/916364215251",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "hover:text-forest-900 transition"
  }, "+91 63642 15251")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2.5"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-[#6CA382] flex-shrink-0",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
  })), /*#__PURE__*/React.createElement("a", {
    href: "mailto:bhuvanyoga@bhuvanmapswellness.com",
    className: "hover:text-forest-900 transition"
  }, "bhuvanyoga@bhuvanmapswellness.com"))), /*#__PURE__*/React.createElement(MysoreLiveWidget, null)), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-3 space-y-3.5"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-xl font-normal text-[#2C3E35] tracking-wide small-caps"
  }, "Opening Hours"), /*#__PURE__*/React.createElement("div", {
    className: "text-[#5A6B60] space-y-1.5 font-light text-xs sm:text-[13px] leading-relaxed"
  }, /*#__PURE__*/React.createElement("p", null, "Monday to Saturday: 9:30 AM \u2013 6:30 PM IST"), /*#__PURE__*/React.createElement("p", null, "Sunday: Closed (Self Sadhana)"), /*#__PURE__*/React.createElement("p", {
    className: "text-[12px] text-[#4A4A4A] pt-1 font-normal"
  }, /*#__PURE__*/React.createElement("strong", null, "Morning Batch:"), " 5:45 AM \u2013 6:45 AM IST")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2.5 pt-2"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/916364215251",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs",
    title: "WhatsApp"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-3.5 h-3.5 fill-current",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.698.073-1.127-.065-.262-.084-.602-.2-1.031-.387-1.815-.794-3.003-2.628-3.094-2.75-.091-.122-.74-1.002-.74-1.912 0-.91.463-1.358.629-1.543.166-.185.362-.231.483-.231.121 0 .242.001.347.006.111.005.26-.042.406.31.151.365.518 1.261.563 1.353.045.092.076.2.015.322-.06.122-.091.198-.182.304-.091.106-.192.237-.274.318-.092.091-.188.19-.081.373.107.183.475.783 1.02 1.268.702.625 1.294.819 1.477.91.183.091.29.076.398-.046.108-.122.463-.538.587-.723.124-.185.248-.154.416-.092.169.062 1.077.508 1.262.6.185.092.309.138.354.215.045.077.045.45-.099.855z"
  }))), /*#__PURE__*/React.createElement("a", {
    href: "https://www.instagram.com/bhuvan_maps_wellness",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs",
    title: "Instagram"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-3.5 h-3.5 fill-current",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"
  }))), /*#__PURE__*/React.createElement("a", {
    href: "https://www.youtube.com",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs",
    title: "YouTube"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-3.5 h-3.5 fill-current",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
  }))), /*#__PURE__*/React.createElement("a", {
    href: "mailto:bhuvanyoga@bhuvanmapswellness.com",
    className: "w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs",
    title: "Email Us"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-3.5 h-3.5 fill-current",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"
  }))))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-2 space-y-3.5"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-xl font-normal text-[#2C3E35] tracking-wide small-caps"
  }, "Links"), /*#__PURE__*/React.createElement("ul", {
    className: "text-[#5A6B60] space-y-2 font-light text-xs sm:text-[13px]"
  }, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "/",
    className: "hover:text-forest-900 transition"
  }, "Home")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "/#about",
    className: "hover:text-forest-900 transition"
  }, "About Us")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "/classes/",
    className: "hover:text-forest-900 transition"
  }, "Classes")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "/#pricing",
    className: "hover:text-forest-900 transition"
  }, "Pricing")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "/gallery/",
    className: "hover:text-forest-900 transition"
  }, "Gallery")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "/blogs/",
    className: "hover:text-forest-900 transition"
  }, "Yoga Articles & Blog")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "/#testimonials",
    className: "hover:text-forest-900 transition"
  }, "Testimonials")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "/#contact",
    className: "hover:text-forest-900 transition"
  }, "Contact")))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-3 space-y-3.5"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-xl font-normal text-[#2C3E35] tracking-wide small-caps"
  }, "Newsletter"), /*#__PURE__*/React.createElement("p", {
    className: "text-[#5A6B60] font-light text-xs sm:text-[13px] leading-relaxed"
  }, "Join our newsletter for the latest updates, exclusive offers, and wellness tips!"), /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      alert("Hari Om! Subscribed.");
    },
    className: "space-y-3 pt-1"
  }, /*#__PURE__*/React.createElement("input", {
    type: "email",
    placeholder: "Email Address",
    required: true,
    className: "w-full text-xs sm:text-[13px] px-3.5 py-2.5 rounded-sm border border-gray-300 focus:outline-none focus:border-[#6CA382] bg-white text-charcoal-800 transition"
  }), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "px-6 py-2.5 rounded-full bg-[#6CA382] hover:bg-[#162E21] text-white text-xs font-semibold tracking-wide transition shadow-2xs inline-block"
  }, "Join Now")))), /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto pt-3 mt-5 border-t border-gray-200/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#7A8B80] gap-4"
  }, /*#__PURE__*/React.createElement("p", null, "\xA9 2026 ", /*#__PURE__*/React.createElement("a", {
    href: "/admin/",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "hover:text-forest-900 transition",
    title: "Admin Portal"
  }, "Bhuvan Maps Wellness"), ". All rights reserved."), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5 text-sage-600 font-medium"
  }, /*#__PURE__*/React.createElement("span", null, "Designed by"), /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/919901874290?text=Hi%20team%20socialeo%20i%20want%20to%20get%20my%20website%20built",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900 text-white font-semibold text-[11px] hover:bg-forest-800 transition shadow-xs hover:scale-105 active:scale-95",
    title: "Contact Website Builder (Socialeo)"
  }, /*#__PURE__*/React.createElement("span", null, "Socialeo"), /*#__PURE__*/React.createElement("svg", {
    className: "w-2.5 h-2.5 fill-emerald-400",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-4"
  }, /*#__PURE__*/React.createElement("a", {
    href: "/privacy/",
    className: "hover:underline"
  }, "Privacy Policy"), /*#__PURE__*/React.createElement("a", {
    href: "/terms/",
    className: "hover:underline"
  }, "Terms of Service")))));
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
    const map = {
      all: allArticles.length
    };
    allArticles.forEach(a => {
      map[a.categorySlug] = (map[a.categorySlug] || 0) + 1;
    });
    return map;
  }, [allArticles]);
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("section", {
    className: "relative bg-gradient-to-b from-cream-200 via-cream-100 to-cream-100 py-16 md:py-24 border-b border-[#EFEAE0] overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sage-100/80 border border-sage-300/40 text-forest-900 text-xs font-semibold tracking-widest uppercase mb-6 shadow-2xs"
  }, /*#__PURE__*/React.createElement(Icons.Sparkles, null), /*#__PURE__*/React.createElement("span", null, "Bhuvan Wellness Journal"), /*#__PURE__*/React.createElement("span", {
    className: "text-sage-600"
  }, "\u2022"), /*#__PURE__*/React.createElement("span", null, "Mysore Tradition")), /*#__PURE__*/React.createElement("h1", {
    className: "font-serif text-3xl sm:text-5xl md:text-6xl font-normal text-forest-900 tracking-tight leading-[1.15] mb-6"
  }, "Science, Tradition & ", /*#__PURE__*/React.createElement("br", {
    className: "hidden sm:inline"
  }), /*#__PURE__*/React.createElement("span", {
    className: "font-normal sage-gradient-text"
  }, "Yogic Living")), /*#__PURE__*/React.createElement("p", {
    className: "max-w-2xl mx-auto text-charcoal-700 text-sm sm:text-base leading-relaxed mb-8"
  }, "Explore in-depth clinical guides, biomechanical alignment principles, breath retention mastery, and ancient Mysore philosophy codified for modern human vitality."), /*#__PURE__*/React.createElement("div", {
    className: "max-w-xl mx-auto relative shadow-ivory rounded-full bg-white border border-[#EFEAE0] focus-within:border-sage-400 focus-within:ring-2 focus-within:ring-sage-200 transition-all"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center px-4 py-2.5"
  }, /*#__PURE__*/React.createElement(Icons.Search, null), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: searchQuery,
    onChange: e => onSearchChange(e.target.value),
    placeholder: "Search precision alignment, vagus nerve, lumbar spine...",
    className: "w-full bg-transparent px-3 text-sm text-charcoal-900 placeholder-charcoal-700/60 focus:outline-none"
  }), searchQuery && /*#__PURE__*/React.createElement("button", {
    onClick: () => onSearchChange(''),
    className: "text-charcoal-700 hover:text-forest-900 p-1",
    title: "Clear search"
  }, /*#__PURE__*/React.createElement(Icons.X, null)))), /*#__PURE__*/React.createElement("div", {
    className: "mt-6 flex flex-wrap items-center justify-center gap-4 text-[11px] font-semibold text-charcoal-700 tracking-wider uppercase"
  }, /*#__PURE__*/React.createElement("span", null, "\u2726 12 Comprehensive Guides"), /*#__PURE__*/React.createElement("span", null, "\u2022"), /*#__PURE__*/React.createElement("span", null, "Evidence-Based Biomechanics"), /*#__PURE__*/React.createElement("span", null, "\u2022"), /*#__PURE__*/React.createElement("span", null, "Certified 500-hr YTTC Lineage")))), /*#__PURE__*/React.createElement("section", {
    className: "sticky top-20 z-30 bg-cream-100/95 backdrop-blur-md border-b border-[#EFEAE0] py-4 shadow-2xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
  }, categories.map(cat => {
    const isActive = selectedCategory === cat.id;
    const count = counts[cat.id] || 0;
    return /*#__PURE__*/React.createElement("button", {
      key: cat.id,
      onClick: () => onSelectCategory(cat.id),
      className: `px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 flex items-center gap-2 border ${isActive ? 'bg-forest-900 text-sage-300 border-sage-400 shadow-sm ring-1 ring-sage-400' : 'bg-white text-charcoal-800 border-[#EFEAE0] hover:border-sage-300 hover:text-forest-900'}`
    }, /*#__PURE__*/React.createElement("span", null, cat.name), /*#__PURE__*/React.createElement("span", {
      className: `text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-sage-500/20 text-sage-300' : 'bg-cream-200 text-charcoal-700'}`
    }, count));
  })))), /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16"
  }, selectedCategory === 'all' && !searchQuery && featuredArticle && /*#__PURE__*/React.createElement("section", {
    className: "bg-white rounded-3xl border border-[#EFEAE0] shadow-ivory hover:shadow-ivory-hover transition overflow-hidden p-6 sm:p-8 lg:p-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-7 relative group cursor-pointer overflow-hidden rounded-2xl",
    onClick: () => onNavigateArticle(featuredArticle.slug)
  }, /*#__PURE__*/React.createElement("img", {
    src: featuredArticle.image,
    alt: featuredArticle.title,
    className: "w-full h-72 sm:h-96 object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out",
    onError: e => {
      e.target.src = '/images/class_hatha.jpg';
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute top-4 left-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-3.5 py-1.5 rounded-full bg-forest-900/90 text-sage-300 border border-sage-300/50 text-[11px] font-bold tracking-wider uppercase backdrop-blur-xs flex items-center gap-1.5 shadow-md"
  }, /*#__PURE__*/React.createElement(Icons.Sparkles, null), " SPOTLIGHT GUIDE"))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-5 space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 text-xs text-charcoal-700"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-forest-900 uppercase tracking-wider"
  }, featuredArticle.category), /*#__PURE__*/React.createElement("span", null, "\u2022"), /*#__PURE__*/React.createElement("span", {
    className: "flex items-center gap-1"
  }, /*#__PURE__*/React.createElement(Icons.Clock, null), " ", featuredArticle.readTime)), /*#__PURE__*/React.createElement("h2", {
    className: "font-serif text-2xl sm:text-3xl font-semibold text-forest-900 hover:text-sage-600 transition cursor-pointer leading-snug",
    onClick: () => onNavigateArticle(featuredArticle.slug)
  }, featuredArticle.title), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-charcoal-700 leading-relaxed"
  }, featuredArticle.summary), /*#__PURE__*/React.createElement("div", {
    className: "pt-4 border-t border-[#EFEAE0] flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("img", {
    src: "../images/hero_bhuvan_meditation.jpg",
    alt: "Bhuvan H L",
    className: "w-9 h-9 rounded-full object-cover ring-2 ring-sage-400/60",
    onError: e => {
      e.target.src = '/images/hero_bhuvan_meditation.jpg';
    }
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-bold text-forest-900"
  }, featuredArticle.author), /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] text-charcoal-700"
  }, "500-hr YTTC Mysuru"))), /*#__PURE__*/React.createElement("button", {
    onClick: () => onNavigateArticle(featuredArticle.slug),
    className: "bg-forest-900 hover:bg-forest-800 text-sage-300 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition flex items-center gap-1.5 shadow-sm group"
  }, /*#__PURE__*/React.createElement("span", null, "Read Guide"), /*#__PURE__*/React.createElement("span", {
    className: "group-hover:translate-x-1 transition-transform"
  }, "\u2192")))))), /*#__PURE__*/React.createElement("section", {
    className: "space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#EFEAE0] pb-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-2xl font-semibold text-forest-900"
  }, selectedCategory === 'all' ? 'All Published Guides' : CATEGORIES.find(c => c.id === selectedCategory)?.name), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-charcoal-700 mt-0.5"
  }, "Showing ", articles.length, " ", articles.length === 1 ? 'article' : 'articles', searchQuery && ` matching "${searchQuery}"`)), (selectedCategory !== 'all' || searchQuery) && /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      onSelectCategory('all');
      onSearchChange('');
    },
    className: "text-xs font-semibold text-forest-900 hover:text-forest-900 flex items-center gap-1"
  }, /*#__PURE__*/React.createElement("span", null, "Reset filters"), /*#__PURE__*/React.createElement(Icons.X, null))), articles.length > 0 ? /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
  }, articles.map(article => /*#__PURE__*/React.createElement("article", {
    key: article.id,
    onClick: () => onNavigateArticle(article.slug),
    className: "ivory-card rounded-2xl overflow-hidden shadow-ivory hover:shadow-ivory-hover flex flex-col cursor-pointer group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative h-52 overflow-hidden bg-cream-200"
  }, /*#__PURE__*/React.createElement("img", {
    src: article.image,
    alt: article.title,
    className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out",
    loading: "lazy",
    onError: e => {
      e.target.src = '/images/class_hatha.jpg';
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute top-3 left-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-2.5 py-1 rounded-full bg-forest-900/90 text-sage-300 text-[10px] font-bold tracking-wider uppercase backdrop-blur-xs shadow-sm"
  }, article.category)), /*#__PURE__*/React.createElement("div", {
    className: "absolute bottom-3 right-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-2 py-0.5 rounded-md bg-white/90 text-charcoal-900 text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs shadow-2xs"
  }, /*#__PURE__*/React.createElement(Icons.Clock, null), " ", article.readTime))), /*#__PURE__*/React.createElement("div", {
    className: "p-6 flex-1 flex flex-col justify-between space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "space-y-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] text-charcoal-700 flex items-center gap-1.5 font-medium"
  }, /*#__PURE__*/React.createElement(Icons.Calendar, null), " ", article.publishedDate), /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-lg font-bold text-forest-900 group-hover:text-forest-900 transition leading-snug line-clamp-2"
  }, article.title), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-charcoal-700 leading-relaxed line-clamp-3"
  }, article.summary)), /*#__PURE__*/React.createElement("div", {
    className: "pt-4 border-t border-[#EFEAE0] flex items-center justify-between text-xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("img", {
    src: "../images/hero_bhuvan_meditation.jpg",
    alt: "Bhuvan H L",
    className: "w-6 h-6 rounded-full object-cover ring-1 ring-sage-500",
    onError: e => {
      e.target.src = '/images/hero_bhuvan_meditation.jpg';
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-charcoal-800 text-[11px]"
  }, "Bhuvan H L")), /*#__PURE__*/React.createElement("span", {
    className: "text-forest-900 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform"
  }, "Read Article \u2192")))))) : /*#__PURE__*/React.createElement("div", {
    className: "text-center py-20 bg-white rounded-2xl border border-dashed border-[#DECDB5] p-8 space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 mx-auto rounded-full bg-cream-200 flex items-center justify-center text-forest-900"
  }, /*#__PURE__*/React.createElement(Icons.Search, null)), /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-xl font-bold text-forest-900"
  }, "No articles match your query"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-charcoal-700 max-w-md mx-auto"
  }, "Try adjusting your search terms or select another category to view Bhuvan's classical yoga guides."), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      onSelectCategory('all');
      onSearchChange('');
    },
    className: "bg-forest-900 text-sage-300 px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider"
  }, "View All 12 Articles"))), /*#__PURE__*/React.createElement("section", {
    className: "forest-gradient-bg rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl border border-sage-400/30"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-2xl space-y-4 relative z-10"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-semibold text-sage-400 uppercase tracking-widest flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(Icons.Sparkles, null), " Mysore Sadhana Dispatch"), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-2xl sm:text-4xl font-semibold text-white leading-tight"
  }, "Awaken at 5:45 AM. ", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    className: "font-normal text-sage-300"
  }, "Transform Your Biology Every Single Dawn.")), /*#__PURE__*/React.createElement("p", {
    className: "text-xs sm:text-sm text-cream-200 leading-relaxed"
  }, "Join our live morning interactive Zoom batch (5:45 AM \u2013 6:45 AM IST). Experience real-time posture adjustments, classical Mysore alignment, and complete nervous system resets."), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 flex flex-wrap gap-4"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/919901874290?text=Hi%20Bhuvan,%20I%20would%20like%20to%20register%20for%20the%205:45%20AM%20Morning%20Yoga%20Batch.",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "bg-sage-500 hover:bg-sage-400 text-forest-950 font-bold px-6 py-3 rounded-full text-xs tracking-wider uppercase transition shadow-md hover:shadow-lg"
  }, "Register for Morning Batch \u2192"), /*#__PURE__*/React.createElement("a", {
    href: "/#classes",
    className: "bg-forest-800/80 hover:bg-forest-700 text-white font-semibold px-6 py-3 rounded-full text-xs tracking-wider uppercase transition border border-white/20"
  }, "View Class Syllabus"))))));
}

// --- COMPONENT: ARTICLE READER VIEW ---
function ArticleReaderView({
  article,
  allArticles,
  onNavigate,
  onBack,
  onShare,
  onSelectCategory
}) {
  const [activeHeadingId, setActiveHeadingId] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Related articles: 3 articles from catalog (excluding current article)
  const relatedArticles = useMemo(() => {
    return allArticles.filter(a => a.slug !== article.slug).sort((a, b) => a.categorySlug === article.categorySlug ? -1 : 1).slice(0, 3);
  }, [allArticles, article]);

  // Intersection Observer for Table of Contents spy
  useEffect(() => {
    const headings = document.querySelectorAll('.article-content h2, .article-content h3');
    if (!headings.length) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveHeadingId(entry.target.id);
        }
      });
    }, {
      rootMargin: '-20% 0px -60% 0px'
    });
    headings.forEach(h => observer.observe(h));
    return () => observer.disconnect();
  }, [article]);
  return /*#__PURE__*/React.createElement("article", null, /*#__PURE__*/React.createElement("div", {
    className: "sticky top-20 z-30 bg-cream-100/95 backdrop-blur-md border-b border-[#EFEAE0] py-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    className: "inline-flex items-center gap-2 text-xs font-semibold text-forest-900 hover:text-forest-900 transition"
  }, /*#__PURE__*/React.createElement(Icons.ArrowLeft, null), /*#__PURE__*/React.createElement("span", null, "Back to Journal")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onShare,
    className: "px-3 py-1.5 rounded-full bg-white border border-[#EFEAE0] text-charcoal-700 hover:text-forest-900 text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs",
    title: "Share Article Link"
  }, /*#__PURE__*/React.createElement(Icons.Share, null), /*#__PURE__*/React.createElement("span", {
    className: "hidden sm:inline"
  }, "Share")), /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/919901874290",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "bg-forest-900 hover:bg-forest-800 text-sage-300 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition shadow-2xs"
  }, "Book Session")))), /*#__PURE__*/React.createElement("header", {
    className: "max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8 space-y-6"
  }, /*#__PURE__*/React.createElement("nav", {
    className: "flex items-center flex-wrap gap-2 text-xs text-charcoal-700",
    "aria-label": "Breadcrumb"
  }, /*#__PURE__*/React.createElement("span", null, "/"), /*#__PURE__*/React.createElement("a", {
    href: "#/",
    onClick: e => {
      e.preventDefault();
      onBack();
    },
    className: "hover:text-forest-900 transition"
  }, "Journal"), /*#__PURE__*/React.createElement("span", null, "/"), /*#__PURE__*/React.createElement("button", {
    onClick: () => onSelectCategory(article.categorySlug),
    className: "hover:text-forest-900 font-medium transition text-forest-900"
  }, article.category), /*#__PURE__*/React.createElement("span", null, "/"), /*#__PURE__*/React.createElement("span", {
    className: "text-charcoal-700 truncate max-w-xs"
  }, article.title)), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-3 py-1 rounded-full bg-forest-900 text-sage-300 text-xs font-bold tracking-wider uppercase shadow-2xs"
  }, article.category), /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-charcoal-700 flex items-center gap-1 font-medium"
  }, /*#__PURE__*/React.createElement(Icons.Clock, null), " ", article.readTime), /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-charcoal-700"
  }, "\u2022"), /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-charcoal-700 flex items-center gap-1 font-medium"
  }, /*#__PURE__*/React.createElement(Icons.Calendar, null), " ", article.publishedDate)), /*#__PURE__*/React.createElement("h1", {
    className: "font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-forest-900 leading-tight tracking-tight"
  }, article.title), /*#__PURE__*/React.createElement("p", {
    className: "font-serif text-lg sm:text-xl text-charcoal-700 leading-relaxed font-light border-l-2 border-sage-400 pl-4"
  }, article.subtitle), /*#__PURE__*/React.createElement("div", {
    className: "pt-4 border-t border-[#EFEAE0] flex items-center gap-4"
  }, /*#__PURE__*/React.createElement("img", {
    src: "../images/hero_bhuvan_meditation.jpg",
    alt: "Bhuvan H L",
    className: "w-12 h-12 rounded-full object-cover ring-2 ring-sage-500/80 shadow-sm",
    onError: e => {
      e.target.src = '/images/hero_bhuvan_meditation.jpg';
    }
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "font-serif text-base font-bold text-forest-900"
  }, article.author), /*#__PURE__*/React.createElement("div", {
    className: "text-xs text-charcoal-700"
  }, article.authorRole))), /*#__PURE__*/React.createElement("div", {
    className: "rounded-3xl overflow-hidden shadow-ivory border border-[#EFEAE0] relative mt-6"
  }, /*#__PURE__*/React.createElement("img", {
    src: article.image,
    alt: article.title,
    className: "w-full h-80 sm:h-[450px] object-cover object-center",
    onError: e => {
      e.target.src = '/images/class_hatha.jpg';
    }
  }))), /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 lg:grid-cols-12 gap-12"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-8 space-y-12 article-content"
  }, (article.aeoSummary && article.aeoSummary.directAnswer) ? /*#__PURE__*/React.createElement("section", {
    className: "bg-white rounded-2xl p-6 sm:p-8 border-2 border-sage-300/80 shadow-ivory space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 text-xs font-bold text-forest-900 tracking-wider uppercase"
  }, /*#__PURE__*/React.createElement(Icons.Sparkles, null), /*#__PURE__*/React.createElement("span", null, "AEO Executive Summary \u2022 Direct Answer")), /*#__PURE__*/React.createElement("div", {
    className: "font-serif text-base sm:text-lg text-forest-900 font-semibold leading-relaxed"
  }, article.aeoSummary.directAnswer), article.aeoSummary.keyTakeaways && /*#__PURE__*/React.createElement("div", {
    className: "pt-4 border-t border-[#EFEAE0] space-y-2.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-bold text-charcoal-700 uppercase tracking-wider"
  }, "Key Takeaways for Practitioners:"), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-2"
  }, article.aeoSummary.keyTakeaways.map((takeaway, i) => /*#__PURE__*/React.createElement("li", {
    key: i,
    className: "flex items-start gap-2.5 text-xs sm:text-sm text-charcoal-800 leading-relaxed"
  }, /*#__PURE__*/React.createElement(Icons.Check, null), /*#__PURE__*/React.createElement("span", null, takeaway)))))) : (article.direct_answer ? /*#__PURE__*/React.createElement("section", {
    className: "bg-white rounded-2xl p-6 sm:p-8 border-2 border-sage-300/80 shadow-ivory space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 text-xs font-bold text-forest-900 tracking-wider uppercase"
  }, /*#__PURE__*/React.createElement(Icons.Sparkles, null), /*#__PURE__*/React.createElement("span", null, "Direct Answer")), /*#__PURE__*/React.createElement("div", {
    className: "font-serif text-base sm:text-lg text-forest-900 font-semibold leading-relaxed"
  }, article.direct_answer)) : null), article.scriptureReference && /*#__PURE__*/React.createElement("section", {
    className: "bg-sage-50/70 rounded-2xl p-6 sm:p-8 border border-sage-300 shadow-2xs space-y-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] font-bold text-forest-800 uppercase tracking-widest flex items-center gap-1.5"
  }, /*#__PURE__*/React.createElement(Icons.BookOpen, null), " Ancient Scripture Foundation"), /*#__PURE__*/React.createElement("div", {
    className: "font-serif text-xl sm:text-2xl font-bold text-forest-900 tracking-wide"
  }, article.scriptureReference.sanskrit), /*#__PURE__*/React.createElement("div", {
    className: "text-xs font-mono text-forest-800 font-normal"
  }, article.scriptureReference.transliteration), /*#__PURE__*/React.createElement("p", {
    className: "text-xs sm:text-sm text-charcoal-800 font-normal border-l-2 border-sage-400 pl-3 leading-relaxed"
  }, "\"", article.scriptureReference.translation, "\""), /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] text-charcoal-700 font-semibold tracking-wider uppercase text-right"
  }, "\u2014 ", article.scriptureReference.source)), article.anatomicalFocus && /*#__PURE__*/React.createElement("section", {
    className: "bg-white rounded-2xl p-6 sm:p-8 border border-[#EFEAE0] shadow-ivory space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between border-b border-[#EFEAE0] pb-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "font-serif text-lg font-bold text-forest-900"
  }, "Anatomical Focus & Fascial Dynamics"), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] uppercase font-bold text-forest-900 bg-sage-100 px-2.5 py-0.5 rounded-full"
  }, "Clinical Biomechanics")), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "space-y-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-charcoal-700 uppercase tracking-wider block"
  }, "Target Muscles & Tissues"), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-1.5"
  }, article.anatomicalFocus.targetMuscles.map((m, idx) => /*#__PURE__*/React.createElement("span", {
    key: idx,
    className: "bg-cream-200 text-forest-900 px-2.5 py-1 rounded-md text-[11px] font-medium"
  }, m)))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-charcoal-700 uppercase tracking-wider block"
  }, "Fascial Meridian"), /*#__PURE__*/React.createElement("div", {
    className: "text-forest-900 font-semibold text-xs bg-cream-100 p-2 rounded-md border border-[#EFEAE0]"
  }, article.anatomicalFocus.fasciaLine))), /*#__PURE__*/React.createElement("div", {
    className: "pt-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-charcoal-700 text-xs uppercase tracking-wider block mb-1"
  }, "Biomechanical Action"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-charcoal-800 leading-relaxed bg-cream-50 p-3 rounded-lg border border-[#EFEAE0]"
  }, article.anatomicalFocus.biomechanicalAction))), /*#__PURE__*/React.createElement("div", {
    className: "article-body space-y-8"
  }, article.contentSections && article.contentSections.map((section, idx) => /*#__PURE__*/React.createElement("section", {
    key: section.id || idx,
    id: section.id,
    className: "space-y-4 pt-2"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "font-serif text-2xl sm:text-3xl font-semibold text-forest-900 pt-2 border-b border-[#EFEAE0] pb-2"
  }, section.heading), /*#__PURE__*/React.createElement("div", {
    dangerouslySetInnerHTML: {
      __html: section.body
    },
    className: "space-y-4 text-charcoal-800 leading-relaxed"
  })))), article.steps && article.steps.length > 0 && /*#__PURE__*/React.createElement("section", {
    className: "bg-white rounded-2xl p-6 sm:p-8 border border-[#EFEAE0] shadow-ivory space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "border-b border-[#EFEAE0] pb-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-bold uppercase tracking-widest text-forest-900 block"
  }, "Practical Application"), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-xl sm:text-2xl font-semibold text-forest-900"
  }, "Step-by-Step Alignment & Execution Protocol")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-6"
  }, article.steps.map((st, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "flex items-start gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-8 h-8 rounded-full bg-forest-900 text-sage-300 font-serif font-bold text-sm flex items-center justify-center shrink-0 shadow-sm"
  }, st.stepNumber), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2 flex-1"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-base font-bold text-forest-900"
  }, st.title), /*#__PURE__*/React.createElement("p", {
    className: "text-xs sm:text-sm text-charcoal-800 leading-relaxed"
  }, st.instruction), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-sage-50/70 p-2 rounded border border-sage-200 text-charcoal-900"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-forest-800 block uppercase"
  }, "Breath Cue"), st.breathCue), /*#__PURE__*/React.createElement("div", {
    className: "bg-cream-100 p-2 rounded border border-[#EFEAE0] text-charcoal-900"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-forest-800 block uppercase"
  }, "Alignment Check"), st.alignmentNote))))))), article.cautionBox && /*#__PURE__*/React.createElement("section", {
    className: "bg-[#EAF1E9] rounded-2xl p-6 sm:p-8 border border-sage-200/80 shadow-2xs space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(Icons.AlertCircle, null), /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-lg font-semibold text-forest-900"
  }, "Clinical Contraindications & Joint Safety")), /*#__PURE__*/React.createElement("p", {
    className: "text-xs sm:text-sm text-forest-800 leading-relaxed font-normal"
  }, article.cautionBox.warningText), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "space-y-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900 uppercase tracking-wider block"
  }, "Contraindications"), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-1.5 list-disc list-inside text-forest-800"
  }, article.cautionBox.contraindications.map((c, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, c)))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900 uppercase tracking-wider block"
  }, "Recommended Modifications"), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-1.5 list-disc list-inside text-forest-800"
  }, article.cautionBox.modifications.map((m, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, m)))))), article.faqs && article.faqs.length > 0 && /*#__PURE__*/React.createElement("section", {
    className: "bg-white rounded-2xl p-6 sm:p-8 border border-[#EFEAE0] shadow-ivory space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "border-b border-[#EFEAE0] pb-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-bold uppercase tracking-widest text-forest-900 block"
  }, "Expert Inquiry"), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-2xl font-semibold text-forest-900"
  }, "Frequently Asked Questions")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-3"
  }, article.faqs.map((faq, idx) => {
    const isOpen = openFaqIndex === idx;
    return /*#__PURE__*/React.createElement("div", {
      key: idx,
      className: "border border-[#EFEAE0] rounded-xl overflow-hidden transition"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: () => setOpenFaqIndex(isOpen ? -1 : idx),
      className: "w-full text-left px-5 py-4 bg-cream-50 hover:bg-cream-100 flex items-center justify-between gap-4 transition"
    }, /*#__PURE__*/React.createElement("span", {
      className: "font-serif text-sm sm:text-base font-bold text-forest-900"
    }, faq.question), /*#__PURE__*/React.createElement("span", {
      className: `text-sage-600 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`
    }, /*#__PURE__*/React.createElement(Icons.ChevronDown, null))), isOpen && /*#__PURE__*/React.createElement("div", {
      className: "px-5 py-4 text-xs sm:text-sm text-charcoal-800 leading-relaxed bg-white border-t border-[#EFEAE0]"
    }, faq.answer));
  }))), /*#__PURE__*/React.createElement("section", {
    className: "bg-cream-200/60 rounded-3xl p-6 sm:p-8 border border-[#EFEAE0] flex flex-col sm:flex-row items-center sm:items-start gap-6"
  }, /*#__PURE__*/React.createElement("img", {
    src: "../images/hero_bhuvan_meditation.jpg",
    alt: "Bhuvan H L",
    className: "w-20 h-20 rounded-full object-cover ring-4 ring-sage-500 shadow-md shrink-0",
    onError: e => {
      e.target.src = '/images/hero_bhuvan_meditation.jpg';
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "space-y-3 text-center sm:text-left flex-1"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-xl font-bold text-forest-900"
  }, "About Bhuvan H L"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-semibold text-forest-900"
  }, "Certified 500-hr YTTC Instructor (Yoga with Srinatha Mysuru)")), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-charcoal-700 leading-relaxed"
  }, "With 2 plus years in fitness, strength conditioning, and yogic science, Bhuvan guides practitioners worldwide through authentic classical Mysore yoga, dynamic vinyasa flow, pranayama breathwork, and deep restorative yoga nidra."), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/919901874290",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "bg-forest-900 text-sage-300 px-4 py-2 rounded-full text-xs font-semibold hover:bg-forest-800 transition"
  }, "Learn Directly with Bhuvan \u2192"), /*#__PURE__*/React.createElement("a", {
    href: "https://www.instagram.com/bhuvan_maps_wellness",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "text-xs text-forest-900 hover:text-forest-900 font-semibold underline"
  }, "@bhuvan_maps_wellness")))), /*#__PURE__*/React.createElement("section", {
    className: "forest-gradient-bg rounded-3xl p-8 sm:p-10 text-white space-y-4 border border-sage-400/40 shadow-xl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "inline-flex items-center gap-1.5 text-sage-400 text-xs font-semibold tracking-wider uppercase"
  }, /*#__PURE__*/React.createElement(Icons.Sparkles, null), " Personal Guidance"), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-2xl sm:text-3xl font-semibold text-white"
  }, "Book a Free 1-on-1 Yogic Health Consultation"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs sm:text-sm text-cream-300 leading-relaxed max-w-xl"
  }, "Discuss your spinal health, chronic posture fatigue, stress levels, or get personal alignment recommendations directly from Bhuvan H L."), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 flex flex-wrap gap-4"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/919901874290?text=Hello%20Bhuvan,%20I%20would%20like%20to%20book%20a%20free%201-on-1%20consultation.",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "bg-sage-500 hover:bg-sage-400 text-forest-950 font-bold px-6 py-3 rounded-full text-xs uppercase tracking-wider transition shadow-md"
  }, "Schedule via WhatsApp \u2192"), /*#__PURE__*/React.createElement("a", {
    href: "/",
    className: "bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3 rounded-full text-xs uppercase tracking-wider transition border border-white/20"
  }, "Return to Main Site")))), /*#__PURE__*/React.createElement("aside", {
    className: "lg:col-span-4 space-y-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sticky top-32 space-y-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-white rounded-2xl p-6 border border-[#EFEAE0] shadow-ivory space-y-4"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-sm font-bold text-forest-900 uppercase tracking-wider flex items-center gap-2 border-b border-[#EFEAE0] pb-2"
  }, /*#__PURE__*/React.createElement(Icons.Bookmark, null), " Table of Contents"), /*#__PURE__*/React.createElement("nav", {
    className: "space-y-1.5 text-xs"
  }, article.tableOfContents && article.tableOfContents.map((toc, idx) => {
    const isActive = activeHeadingId === toc.id;
    return /*#__PURE__*/React.createElement("a", {
      key: idx,
      href: `#${toc.id}`,
      className: `block py-1.5 transition leading-snug ${toc.level === 3 ? 'pl-4 text-[11px]' : 'font-medium'} ${isActive ? 'text-forest-900 font-bold border-l-2 border-sage-400 pl-2' : 'text-charcoal-700 hover:text-forest-900'}`
    }, toc.title);
  }))), /*#__PURE__*/React.createElement("div", {
    className: "bg-forest-900 text-white rounded-2xl p-6 border border-sage-400/40 shadow-md space-y-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-bold text-sage-400 uppercase tracking-widest block"
  }, "Live Zoom Training"), /*#__PURE__*/React.createElement("h5", {
    className: "font-serif text-lg font-bold text-white"
  }, "5:45 AM Morning Batch"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-cream-300 leading-relaxed"
  }, "Transform your energy with daily classical Mysore guidance. Real-time feedback via Zoom."), /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/919901874290",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "block text-center w-full bg-sage-500 hover:bg-sage-400 text-forest-950 font-bold py-2.5 rounded-full text-xs uppercase tracking-wider transition"
  }, "Inquire on WhatsApp")))))), relatedArticles.length > 0 && /*#__PURE__*/React.createElement("section", {
    className: "bg-cream-200/50 border-t border-[#EFEAE0] py-16 mt-16"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-forest-900 uppercase tracking-widest block"
  }, "Curated Recommendations"), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-2xl font-semibold text-forest-900"
  }, "Related Articles & Studies")), /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    className: "text-xs font-semibold text-forest-900 hover:text-forest-900 flex items-center gap-1"
  }, /*#__PURE__*/React.createElement("span", null, "View all articles"), /*#__PURE__*/React.createElement(Icons.ArrowRight, null))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-3 gap-8"
  }, relatedArticles.map(rel => /*#__PURE__*/React.createElement("article", {
    key: rel.id,
    onClick: () => onNavigate(rel.slug),
    className: "ivory-card rounded-2xl overflow-hidden shadow-ivory hover:shadow-ivory-hover cursor-pointer group flex flex-col justify-between"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative h-44 overflow-hidden bg-cream-200"
  }, /*#__PURE__*/React.createElement("img", {
    src: rel.image,
    alt: rel.title,
    className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out",
    onError: e => {
      e.target.src = '/images/class_hatha.jpg';
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute top-2.5 left-2.5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-2 py-0.5 rounded-full bg-forest-900/90 text-sage-300 text-[10px] font-bold uppercase backdrop-blur-xs"
  }, rel.category))), /*#__PURE__*/React.createElement("div", {
    className: "p-5 space-y-2 flex-1 flex flex-col justify-between"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-charcoal-700 flex items-center gap-1"
  }, /*#__PURE__*/React.createElement(Icons.Clock, null), " ", rel.readTime), /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-base font-bold text-forest-900 group-hover:text-forest-900 transition leading-snug mt-1"
  }, rel.title)), /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-semibold text-forest-900 flex items-center gap-1 group-hover:translate-x-1 transition-transform pt-2 border-t border-[#EFEAE0]"
  }, "Read Guide \u2192"))))))));
}

// Render the React app
ReactDOM.createRoot(document.getElementById('blog-app')).render( /*#__PURE__*/React.createElement(BlogApp, null));