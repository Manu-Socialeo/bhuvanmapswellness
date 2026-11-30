const {
  useState,
  useEffect,
  useRef
} = React;
const Icon = ({
  name,
  size = 18,
  className = ""
}) => {
  return /*#__PURE__*/React.createElement("i", {
    "data-lucide": name,
    style: {
      width: size,
      height: size
    },
    className: `inline-block align-middle ${className}`
  });
};

// ========================================================
// High-Performance Smooth Scroll Observer
// ========================================================
function initScrollReveal() {
  if (typeof window === 'undefined') return;
  var elements = document.querySelectorAll('.reveal-on-scroll, .reveal-fade, .reveal-scale');
  if (!elements || elements.length === 0) return;
  if (!('IntersectionObserver' in window)) {
    for (var i = 0; i < elements.length; i++) {
      elements[i].classList.add('is-revealed');
    }
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -40px 0px',
    threshold: 0.08
  });
  for (var j = 0; j < elements.length; j++) {
    var el = elements[j];
    var rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add('is-revealed');
    } else {
      observer.observe(el);
    }
  }
}
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', initScrollReveal);
  window.addEventListener('load', initScrollReveal);
}

// ========================================================
// Running Count-Up Number Component (Smooth Organic Deceleration)
// ========================================================
const CountUpNumber = ({
  end,
  duration = 2000,
  suffix = "",
  prefix = "",
  separator = ""
}) => {
  const [count, setCount] = useState(0);
  const elementRef = useRef(null);
  const hasAnimatedRef = useRef(false);
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(end);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      const [entry] = entries;
      if (entry.isIntersecting && !hasAnimatedRef.current) {
        hasAnimatedRef.current = true;
        const startTime = performance.now();
        const startVal = 0;
        const step = now => {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          // Natural organic ease-out-expo curve
          const easeOutProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
          const currentVal = Math.floor(startVal + (end - startVal) * easeOutProgress);
          setCount(currentVal);
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            setCount(end);
          }
        };
        requestAnimationFrame(step);
        observer.unobserve(entry.target);
      }
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });
    if (elementRef.current) {
      observer.observe(elementRef.current);
    }
    return () => observer.disconnect();
  }, [end, duration]);
  const formattedCount = separator && count >= 1000 ? count.toLocaleString('en-US') : count;
  return /*#__PURE__*/React.createElement("span", {
    ref: elementRef,
    className: "tabular-nums inline-block"
  }, prefix, formattedCount, suffix);
};

// ========================================================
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
    temp: '22Â°C',
    condition: 'Serene & Calm',
    icon: 'ðŸŒ¤ï¸',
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
          let ic = isDay ? 'â˜€ï¸' : 'ðŸŒ™';
          if (code === 0) {
            cond = isDay ? 'Clear Sky' : 'Clear Night';
            ic = isDay ? 'â˜€ï¸' : 'ðŸŒ™';
          } else if (code <= 3) {
            cond = 'Partly Cloudy';
            ic = isDay ? 'ðŸŒ¤ï¸' : 'â˜ï¸';
          } else if (code <= 48) {
            cond = 'Gentle Mist';
            ic = 'ðŸŒ«ï¸';
          } else if (code <= 67) {
            cond = 'Light Rain';
            ic = 'ðŸŒ§ï¸';
          } else if (code <= 82) {
            cond = 'Passing Showers';
            ic = 'ðŸŒ¦ï¸';
          } else if (code >= 95) {
            cond = 'Thunderstorm';
            ic = 'â›ˆï¸';
          }
          setWeather({
            temp: `${t}Â°C`,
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
function App() {
  // Interactive Currency State ('INR' or 'USD')
  const [currency, setCurrency] = useState('INR');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('3-month');
  const [copiedUPI, setCopiedUPI] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedIFSC, setCopiedIFSC] = useState(false);
  const [qrMode, setQrMode] = useState('official'); // 'official' | 'dynamic'
  const [lmsUploadModalOpen, setLmsUploadModalOpen] = useState(false);
  const [activeLmsTab, setActiveLmsTab] = useState('all');
  const [activeVideoModal, setActiveVideoModal] = useState(null);

  // LMS Video Vault Database (Protected, Signed View-Only Stream)
  const [videos, setVideos] = useState([{
    id: "vid_01",
    title: "Morning Sun Salutation & Mysore Breath Awakening",
    category: "daily",
    duration: "45 mins",
    level: "All Levels",
    date: "August 2026 Batch",
    thumbnail: "images/lms_vid_01.jpg",
    videoUrl: "",
    description: "Full morning awakening sequence focusing on breath synchronization, spine mobility, and classical Mysore Surya Namaskar variations."
  }, {
    id: "vid_02",
    title: "Deep Hatha Hip Opening & Posture Alignment",
    category: "hatha",
    duration: "55 mins",
    level: "Beginner / Intermediate",
    date: "August 2026 Batch",
    thumbnail: "images/lms_vid_02.jpg",
    videoUrl: "",
    description: "Comprehensive release for tight hips, lower back compression, and pelvic balance as practiced in Mysore tradition."
  }, {
    id: "vid_03",
    title: "Pranayama Masterclass: Anulom Vilom & Bhastrika",
    category: "pranayama",
    duration: "35 mins",
    level: "Breathwork",
    date: "August 2026 Batch",
    thumbnail: "images/lms_vid_03.jpg?v=3",
    videoUrl: "",
    description: "Master classical yogic breathing techniques to balance the ida and pingala nadis, soothing overthinking and stress."
  }, {
    id: "vid_04",
    title: "Yoga Nidra: Deep Healing Sleep & Nervous System Reset",
    category: "nidra",
    duration: "40 mins",
    level: "Restorative",
    date: "August 2026 Batch",
    thumbnail: "images/lms_vid_04.jpg?v=3",
    videoUrl: "",
    description: "Guided conscious yogic sleep to deeply restore cellular fatigue, reset chronic stress, and heal insomnia."
  }, {
    id: "vid_05",
    title: "Yogic Routine & Dinacharya for Peak Vitality",
    category: "lifestyle",
    duration: "30 mins",
    level: "Masterclass",
    date: "August 2026 Batch",
    thumbnail: "images/lms_vid_05.jpg",
    videoUrl: "",
    description: "Daily habits, water intake protocol, and mind-body alignment for holistic strength and clean glowing skin."
  }]);

  // Registration State with Google Meet Batch Timings
  const [formData, setFormData] = useState({
    fullName: '',
    gmail: 'bhuvanyoga@bhuvanmapswellness.com',
    age: '',
    weight: '',
    gender: 'Male',
    experience: 'Beginner',
    whatsapp: '+91 ',
    goal: '',
    utr: '',
    screenshotFileName: ''
  });
  const [newVideo, setNewVideo] = useState({
    title: '',
    category: 'daily',
    duration: '50 mins',
    level: 'All Levels',
    videoUrl: '',
    thumbnail: '',
    description: ''
  });
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  useEffect(() => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
    if (typeof initScrollReveal === 'function') {
      initScrollReveal();
    }
  });

  // Pricing structure matching 50% discount details
  const pricing = {
    INR: {
      '1-month': {
        price: 'Rs :2000/-',
        original: 'Rs:4000',
        label: '1 MONTH',
        duration: 'August 2026',
        discount: '50% OFF',
        note: '20 classes / month'
      },
      '3-month': {
        price: 'Rs :5000/-',
        original: 'Rs: 12000',
        label: '3 MONTHS',
        duration: 'August - October',
        discount: 'SAVE 58%',
        popular: true,
        note: '60 classes total'
      },
      '6-month': {
        price: 'Rs :8000/-',
        original: 'Rs: 24000',
        label: '6 MONTHS',
        duration: 'August - January',
        discount: 'SAVE 67%',
        bestValue: true,
        note: '120 classes total'
      }
    },
    USD: {
      '1-month': {
        price: '47 USD',
        original: '94 USD',
        label: '1 MONTH',
        duration: 'June 2026 Batch',
        discount: '50% OFF',
        note: '20 classes / month'
      },
      '3-month': {
        price: '110 USD',
        original: '220 USD',
        label: '3 MONTHS',
        duration: 'June - August',
        discount: 'SAVE 50%',
        popular: true,
        note: '60 classes total'
      },
      '6-month': {
        price: '220 USD',
        original: '440 USD',
        label: '6 MONTHS',
        duration: 'June - November',
        discount: 'SAVE 50%',
        bestValue: true,
        note: '120 classes total'
      }
    }
  };
  const legacyCopy = text => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    } catch (err) {
      console.warn('Copy fallback error:', err);
    }
  };
  const copyToClipboard = (text, type) => {
    const markCopied = () => {
      if (type === 'upi') {
        setCopiedUPI(true);
        setTimeout(() => setCopiedUPI(false), 2500);
      } else if (type === 'ifsc') {
        setCopiedIFSC(true);
        setTimeout(() => setCopiedIFSC(false), 2500);
      } else {
        setCopiedBank(true);
        setTimeout(() => setCopiedBank(false), 2500);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(() => {
        legacyCopy(text);
        markCopied();
      });
    } else {
      legacyCopy(text);
      markCopied();
    }
  };
  const handleOpenRegister = (plan = '3-month') => {
    setSelectedPlan(plan);
    setRegistrationModalOpen(true);
  };
  React.useEffect(() => {
    window.openBhuvanRegistration = handleOpenRegister;
    return () => {
      delete window.openBhuvanRegistration;
    };
  }, []);
  const handleFormSubmit = async e => {
    e.preventDefault();
    if (window.confetti) {
      window.confetti({
        particleCount: 120,
        spread: 70,
        origin: {
          y: 0.6
        }
      });
    }

    // Asynchronously post to Cloudflare D1 endpoint
    try {
      fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          planId: selectedPlan,
          planName: pricing[currency][selectedPlan].label,
          amount: pricing[currency][selectedPlan].price,
          currency
        })
      }).catch(() => {});
    } catch (_) {}
    setSubmittedSuccess(true);
  };

  // 1-Tap UPI Launch via YouPI-PG Protocol (0% Platform Gateway Fees, Direct Canara Bank Settlement)
  const handleYouPiPayment = app => {
    const rawAmount = pricing[currency][selectedPlan].price.replace(/[^0-9]/g, '') || '2000';
    const vpa = "bhuvanhl2000-2@okhdfcbank";
    const name = "Bhuvan HL";
    const note = `Yoga Batch ${selectedPlan}`;
    const txn = 'youpi_' + Date.now();
    const baseUpi = `upi://pay?pa=${vpa}&pn=${encodeURIComponent(name)}&am=${rawAmount}&cu=INR&tn=${encodeURIComponent(note)}&aid=uGICAgICNy5jEWw&tr=${txn}`;
    let target = baseUpi;
    if (app === 'gpay') target = baseUpi.replace('upi://pay', 'gpay://upi/pay');else if (app === 'phonepe') target = baseUpi.replace('upi://pay', 'phonepe://pay');else if (app === 'paytm') target = baseUpi.replace('upi://pay', 'paytmmp://pay');
    window.__lastYouPiIntent = target;
    try {
      window.location.href = target;
    } catch (_) {}
  };
  const handleWhatsAppRedirect = () => {
    const message = `*âœ¨ New Yoga Registration - Yoga with Bhuvan*
---------------------------------------
*Name:* ${formData.fullName || 'Practitioner'}
*Email:* ${formData.gmail}
*Selected Plan:* ${pricing[currency][selectedPlan].label} (${pricing[currency][selectedPlan].price})
*Age:* ${formData.age}
*Weight:* ${formData.weight} kg
*Gender:* ${formData.gender}
*Yoga Level:* ${formData.experience}
*WhatsApp:* ${formData.whatsapp}
*Goal behind joining:* ${formData.goal}
*Payment Ref/UTR:* ${formData.utr || 'Screenshot Attached'}
---------------------------------------
Hari Om Bhuvan Ji! I have registered and completed the payment. Please add me to the Google Meet morning batch WhatsApp group. ðŸ™`;
    window.open(`https://wa.me/916364215251?text=${encodeURIComponent(message)}`, '_blank');
  };
  const handleAddVideo = e => {
    e.preventDefault();
    const created = {
      id: 'vid_' + Date.now(),
      title: newVideo.title || "New Mysore Yoga Session",
      category: newVideo.category,
      duration: newVideo.duration || "45 mins",
      level: newVideo.level || "All Levels",
      date: "Live Batch Recording",
      thumbnail: newVideo.thumbnail || "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
      videoUrl: newVideo.videoUrl.includes('watch?v=') ? newVideo.videoUrl.replace('watch?v=', 'embed/') : newVideo.videoUrl || "",
      description: newVideo.description || "Protected Google Meet batch class recording for members."
    };
    setVideos([created, ...videos]);
    setLmsUploadModalOpen(false);
    setNewVideo({
      title: '',
      category: 'daily',
      duration: '50 mins',
      level: 'All Levels',
      videoUrl: '',
      thumbnail: '',
      description: ''
    });
  };
  const filteredVideos = activeLmsTab === 'all' ? videos : videos.filter(v => v.category === activeLmsTab);
  return /*#__PURE__*/React.createElement("div", {
    className: "relative min-h-screen text-[#2C3E35] selection:bg-sage-200"
  }, /*#__PURE__*/React.createElement("header", {
    className: "sticky top-0 z-40 bg-[#F4F7F2]/95 backdrop-blur-md border-b border-sage-200/60 transition-all duration-300"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#",
    className: "flex items-center gap-2.5 sm:gap-3 group flex-shrink-0"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/logo_badge.png?v=3",
    alt: "Bhuvan Maps Wellness Emblem",
    className: "w-9 h-9 sm:w-10 sm:h-10 object-contain rounded-full shadow-xs group-hover:scale-105 transition-transform duration-300"
  }), /*#__PURE__*/React.createElement("span", {
    className: "font-serif text-base sm:text-xl md:text-2xl tracking-[0.12em] uppercase text-forest-900 font-normal whitespace-nowrap"
  }, "BHUVAN ", /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-sage-600"
  }, "MAPS"), " WELLNESS")), /*#__PURE__*/React.createElement("nav", {
    className: "hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] font-medium text-forest-900 tracking-wider"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#about",
    className: "hover:text-sage-600 transition"
  }, "About Us"), /*#__PURE__*/React.createElement("a", {
    href: "/classes/",
    className: "hover:text-sage-600 transition"
  }, "Classes"), /*#__PURE__*/React.createElement("a", {
    href: "/gallery/",
    className: "hover:text-sage-600 transition"
  }, "Gallery"), /*#__PURE__*/React.createElement("a", {
    href: "/blogs/",
    className: "hover:text-sage-600 transition"
  }, "Blogs"), /*#__PURE__*/React.createElement("a", {
    href: "#lms",
    id: "btn-nav-lms",
    role: "button",
    "aria-label": "LMS Video Vault",
    className: "px-3 py-1 rounded-full bg-sage-100 hover:bg-sage-200 text-forest-900 border border-sage-300/80 transition flex items-center gap-1.5 font-semibold text-xs shadow-2xs"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"
  }), /*#__PURE__*/React.createElement("span", null, "LMS")), /*#__PURE__*/React.createElement("a", {
    href: "#testimonials",
    className: "hover:text-sage-600 transition"
  }, "Testimonials"), /*#__PURE__*/React.createElement("a", {
    href: "#contact",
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
  }))), /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "bg-sage-500 hover:bg-forest-900 text-white font-medium text-xs px-5 py-2.5 rounded-full transition-all duration-300 ease-in-out shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5 group whitespace-nowrap"
  }, /*#__PURE__*/React.createElement("span", null, "Join Now"), /*#__PURE__*/React.createElement("span", {
    className: "group-hover:translate-x-1 transition-transform duration-300 ease-in-out"
  }, "\u2192"))), /*#__PURE__*/React.createElement("button", {
    onClick: () => setMobileMenuOpen(!mobileMenuOpen),
    className: "lg:hidden p-2 rounded-lg text-forest-900 hover:bg-sage-100",
    "aria-label": "Toggle Navigation Menu"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: mobileMenuOpen ? "x" : "menu",
    size: 22
  }))), mobileMenuOpen && /*#__PURE__*/React.createElement("div", {
    className: "lg:hidden bg-[#F4F7F2] border-b border-sage-300 px-6 py-5 space-y-3 shadow-md animate-fadeIn"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#about",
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
    className: "block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, "Blogs"), /*#__PURE__*/React.createElement("a", {
    href: "#lms",
    onClick: () => setMobileMenuOpen(false),
    className: "flex items-center gap-2 py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-2 h-2 rounded-full bg-emerald-500 animate-pulse"
  }), /*#__PURE__*/React.createElement("span", null, "LMS Portal")), /*#__PURE__*/React.createElement("a", {
    href: "#testimonials",
    onClick: () => setMobileMenuOpen(false),
    className: "block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, "Testimonials"), /*#__PURE__*/React.createElement("a", {
    href: "#contact",
    onClick: () => setMobileMenuOpen(false),
    className: "block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, "Contact"), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 border-t border-sage-200"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setMobileMenuOpen(false);
      handleOpenRegister('3-month');
    },
    className: "w-full bg-sage-500 hover:bg-forest-900 text-white font-medium text-xs py-3 rounded-full transition-all duration-300 shadow-xs flex items-center justify-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", null, "Join Now"), /*#__PURE__*/React.createElement("span", null, "\u2192"))))), /*#__PURE__*/React.createElement("section", {
    id: "home",
    className: "pt-12 md:pt-16 pb-16 md:pb-24 px-6 max-w-7xl mx-auto"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-7 space-y-6 reveal-on-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#5E8C71] uppercase mb-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-5 h-[1.5px] bg-[#5E8C71] inline-block"
  }), /*#__PURE__*/React.createElement("span", null, "Yoga & Wellness Studio")), /*#__PURE__*/React.createElement("h1", {
    className: "hero-title font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[54px] leading-[1.12] text-[#122A1E] font-medium uppercase tracking-[0.06em]"
  }, "Start Your Journey ", /*#__PURE__*/React.createElement("br", null), "With Bhuvan Maps Wellness"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-sm sm:text-base text-[#5A6D63] max-w-lg font-normal leading-relaxed"
  }, "Discover a path to balance, strength, and inner peace with Bhuvan Maps Wellness. Join certified Mysore yoga teacher Bhuvan H L (500hr YTTC Srinatha Mysuru) for daily live Google Meet practice."), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-3.5 pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "bg-[#6CA382] hover:bg-[#58896B] text-white font-medium text-xs px-7 py-3 rounded-full transition shadow-sm flex items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", null, "Enroll Now"), /*#__PURE__*/React.createElement("span", null, "\u2192")), /*#__PURE__*/React.createElement("a", {
    href: "#classes",
    className: "border border-[#2C4837] text-forest-900 hover:bg-sage-100 font-medium text-xs px-6 py-3 rounded-full transition flex items-center gap-2"
  }, "Explore Our Classes"), /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/916364215251?text=Hari%20Om%20Bhuvan%20Ji!%20I%20would%20like%20to%20know%20more%20about%20the%20Google Meet%20Yoga%20Classes.",
    target: "_blank",
    className: "border border-sage-300 text-sage-800 hover:bg-sage-100 font-medium text-xs px-5 py-3 rounded-full transition flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "phone",
    size: 14
  }), /*#__PURE__*/React.createElement("span", null, "+91 63642 15251"))), /*#__PURE__*/React.createElement("div", {
    className: "pt-4 flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex -space-x-2.5 overflow-hidden"
  }, /*#__PURE__*/React.createElement("img", {
    className: "inline-block h-9 w-9 rounded-full ring-2 ring-[#F4F7F2] object-cover",
    src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80",
    alt: "Yogi"
  }), /*#__PURE__*/React.createElement("img", {
    className: "inline-block h-9 w-9 rounded-full ring-2 ring-[#F4F7F2] object-cover",
    src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80",
    alt: "Yogi"
  }), /*#__PURE__*/React.createElement("img", {
    className: "inline-block h-9 w-9 rounded-full ring-2 ring-[#F4F7F2] object-cover",
    src: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80",
    alt: "Yogi"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "flex text-amber-500 text-xs"
  }, "\u2605\u2605\u2605\u2605\u2605"), /*#__PURE__*/React.createElement("span", {
    className: "text-[11px] text-sage-700 font-medium tracking-wide"
  }, "From 110 Reviews \u2022 Certified Mysuru YTTC")))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-5 flex justify-center lg:justify-end"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-full max-w-[360px] sm:max-w-[400px]"
  }, /*#__PURE__*/React.createElement("div", {
    className: "arch-hero overflow-hidden bg-sage-200 border-4 border-white shadow-xl aspect-[3/4.2] relative"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/hero_bhuvan_temple.jpg?v=5",
    alt: "Yoga with Bhuvan Practitioner",
    loading: "eager",
    className: "w-full h-full object-cover object-center hover:scale-105 transition duration-700"
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 bg-gradient-to-t from-forest-900/30 via-transparent to-transparent"
  })))))), /*#__PURE__*/React.createElement("section", {
    id: "about",
    className: "py-20 px-6 max-w-7xl mx-auto border-t border-sage-200/60 reveal-on-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-5 relative flex justify-center reveal-scale delay-100"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative w-full max-w-[360px]"
  }, /*#__PURE__*/React.createElement("div", {
    className: "arch-hero overflow-hidden w-4/5 aspect-[3/4.2] border-4 border-white shadow-lg bg-sage-200"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/about_bhuvan_kurta.jpg?v=6",
    alt: "Bhuvan Maps Wellness Founder & Instructor",
    loading: "lazy",
    className: "w-full h-full object-cover object-center"
  })), /*#__PURE__*/React.createElement("div", {
    className: "absolute -bottom-6 right-0 w-3/5 aspect-square arch-card-sm overflow-hidden border-4 border-white shadow-xl bg-white"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/about_studio_interior.jpg",
    alt: "Serene Studio",
    loading: "lazy",
    className: "w-full h-full object-cover"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-7 space-y-6 lg:pl-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#5E8C71] uppercase"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-5 h-[1.5px] bg-[#5E8C71] inline-block"
  }), /*#__PURE__*/React.createElement("span", null, "About Us")), /*#__PURE__*/React.createElement("h2", {
    className: "section-heading font-serif text-3xl sm:text-4xl md:text-5xl text-[#122A1E] font-medium uppercase tracking-[0.05em] leading-[1.15]"
  }, "Discover ", /*#__PURE__*/React.createElement("br", null), "The Essence of ", /*#__PURE__*/React.createElement("br", null), "Bhuvan Maps Wellness"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-xs sm:text-sm text-[#5A6D63] font-normal leading-relaxed"
  }, "I am Bhuvan H L, a certified yoga instructor from ", /*#__PURE__*/React.createElement("strong", null, "Mysuru, Karnataka"), ". I completed my ", /*#__PURE__*/React.createElement("strong", null, "500 hours YTTC"), " from the esteemed ", /*#__PURE__*/React.createElement("em", null, "Yoga with Srinatha Mysuru"), ", and have dedicated 2 plus years to the sports and fitness field. Through daily live classes on ", /*#__PURE__*/React.createElement("strong", null, "Google Meet"), ", I share authentic yoga\u2014not just movement, but a path to heal, surrender, and reset."), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-3 gap-2.5 sm:gap-3.5 md:gap-4 pt-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "group bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 md:p-4 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md flex flex-col items-center justify-between aspect-[1/1.12] sm:aspect-[1/1.08] relative border border-[#E2ECE5] overflow-hidden select-none"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-x-2.5 sm:inset-x-3.5 bottom-2.5 sm:bottom-3.5 top-[70px] sm:top-[82px] md:top-[92px] bg-[#EEF3EF] rounded-t-full rounded-b-xl sm:rounded-b-2xl z-0 transition duration-300 group-hover:bg-[#E5EFE8]"
  }), /*#__PURE__*/React.createElement("div", {
    className: "relative z-10 mt-1 sm:mt-1.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-[72px] h-[72px] sm:w-24 sm:h-24 md:w-[104px] md:h-[104px] rounded-full bg-[#C2DDD0] flex items-center justify-center ring-[4px] sm:ring-[5px] ring-white group-hover:scale-105 transition-transform duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-[48px] h-[48px] sm:w-[64px] sm:h-[64px] md:w-[70px] md:h-[70px] text-[#284936]",
    viewBox: "0 0 60 60",
    fill: "none"
  }, /*#__PURE__*/React.createElement("polygon", {
    points: "30,7 31.4,10.6 35.3,10.7 32.1,13 33.3,16.8 30,14.4 26.7,16.8 27.9,13 24.7,10.7 28.6,10.6",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: "19,13 20,15.8 23,15.9 20.6,17.7 21.5,20.6 19,18.8 16.5,20.6 17.4,17.7 15,15.9 18,15.8",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: "41,13 42,15.8 45,15.9 42.6,17.7 43.5,20.6 41,18.8 38.5,20.6 39.4,17.7 37,15.9 40,15.8",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "30",
    cy: "26",
    r: "6",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M24 24 C24 20.5 26.5 18 30 18 C33.5 18 36 20.5 36 24 C34 22 32 22 30 23 C27 24 25 23.5 24 24 Z",
    fill: "#1B3624"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "28.5",
    y: "31.2",
    width: "3",
    height: "3.8",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M17 46 C17 38.5 21 35 30 35 C39 35 43 38.5 43 46 Z",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: "30,36 26,42 28,42.5 30,39 32,42.5 34,42",
    fill: "#C2DDD0"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: "30,39.5 31.2,41 30,42.2 28.8,41",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: "29.4,42.2 30.6,42.2 31.2,46 28.8,46",
    fill: "#284936"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "relative z-10 w-full text-center flex-1 flex flex-col items-center justify-center pt-2 sm:pt-3 pb-2 sm:pb-3 px-0.5 sm:px-1"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "badge-card-title text-[12px] sm:text-[15px] md:text-[17px] lg:text-[18px]"
  }, "Experienced", /*#__PURE__*/React.createElement("br", null), "Instructors"))), /*#__PURE__*/React.createElement("div", {
    className: "group bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 md:p-4 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md flex flex-col items-center justify-between aspect-[1/1.12] sm:aspect-[1/1.08] relative border border-[#E2ECE5] overflow-hidden select-none"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-x-2.5 sm:inset-x-3.5 bottom-2.5 sm:bottom-3.5 top-[70px] sm:top-[82px] md:top-[92px] bg-[#EEF4F0] rounded-t-full rounded-b-xl sm:rounded-b-2xl z-0 transition duration-300 group-hover:bg-[#E5EFE8]"
  }), /*#__PURE__*/React.createElement("div", {
    className: "relative z-10 mt-1 sm:mt-1.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-[72px] h-[72px] sm:w-24 sm:h-24 md:w-[104px] md:h-[104px] rounded-full bg-[#C2DDD0] flex items-center justify-center ring-[4px] sm:ring-[5px] ring-white group-hover:scale-105 transition-transform duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-[48px] h-[48px] sm:w-[64px] sm:h-[64px] md:w-[70px] md:h-[70px] text-[#284936]",
    viewBox: "0 0 60 60",
    fill: "none"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M 14 26 A 19 19 0 0 1 45 16",
    stroke: "#284936",
    strokeWidth: "2.2",
    strokeLinecap: "round"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: "43.5,12 49,17.5 42,19.5",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M 46 34 A 19 19 0 0 1 15 44",
    stroke: "#284936",
    strokeWidth: "2.2",
    strokeLinecap: "round"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: "16.5,48 11,42.5 18,40.5",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "24",
    cy: "20.5",
    r: "3.4",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M19 28.5 C19 25.5 21 24 24 24 C27 24 29 25.5 29 28.5 Z",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "36",
    cy: "20.5",
    r: "3.4",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M31 28.5 C31 25.5 33 24 36 24 C39 24 41 25.5 41 28.5 Z",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "24",
    cy: "30.5",
    r: "3.7",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M18 41.5 C18 36.5 20.5 34.5 24 34.5 C27.5 34.5 30 36.5 30 41.5 Z",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "36",
    cy: "30.5",
    r: "3.7",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M30 41.5 C30 36.5 32.5 34.5 36 34.5 C39.5 34.5 42 36.5 42 41.5 Z",
    fill: "#284936"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "relative z-10 w-full text-center flex-1 flex flex-col items-center justify-center pt-2 sm:pt-3 pb-2 sm:pb-3 px-0.5 sm:px-1"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "badge-card-title text-[12px] sm:text-[15px] md:text-[17px] lg:text-[18px]"
  }, "Inclusive", /*#__PURE__*/React.createElement("br", null), "Community"))), /*#__PURE__*/React.createElement("div", {
    className: "group bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 md:p-4 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md flex flex-col items-center justify-between aspect-[1/1.12] sm:aspect-[1/1.08] relative border border-[#E2ECE5] overflow-hidden select-none"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-x-2.5 sm:inset-x-3.5 bottom-2.5 sm:bottom-3.5 top-[70px] sm:top-[82px] md:top-[92px] bg-[#EEF3EF] rounded-t-full rounded-b-xl sm:rounded-b-2xl z-0 transition duration-300 group-hover:bg-[#E5EFE8]"
  }), /*#__PURE__*/React.createElement("div", {
    className: "relative z-10 mt-1 sm:mt-1.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-[72px] h-[72px] sm:w-24 sm:h-24 md:w-[104px] md:h-[104px] rounded-full bg-[#C2DDD0] flex items-center justify-center ring-[4px] sm:ring-[5px] ring-white group-hover:scale-105 transition-transform duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-[48px] h-[48px] sm:w-[64px] sm:h-[64px] md:w-[70px] md:h-[70px] text-[#284936]",
    viewBox: "0 0 60 60",
    fill: "none"
  }, /*#__PURE__*/React.createElement("g", {
    transform: "rotate(-2 34 25)"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M 34 11 C 41 17.5 45 24 43 30 C 41.5 33.8 38 36.5 34 36.5 C 30 36.5 26.5 33.8 25 30 C 23 24 27 17.5 34 11 Z",
    stroke: "#284936",
    strokeWidth: "2.4",
    strokeLinejoin: "round"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "39",
    y1: "33",
    x2: "45",
    y2: "39",
    stroke: "#284936",
    strokeWidth: "2.8",
    strokeLinecap: "round"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M34 18 C32.8 21 32.8 24.5 34 26.8 C35.2 24.5 35.2 21 34 18 Z",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M34 26.8 C31.2 25.5 28.8 22.8 29.6 19.8 C31.8 21.2 33.2 23.8 34 26.8 Z",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M34 26.8 C36.8 25.5 39.2 22.8 38.4 19.8 C36.2 21.2 34.8 23.8 34 26.8 Z",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M34 26.8 C29.5 27.2 27 25.5 27.6 23 C29.8 24.2 32.2 25.6 34 26.8 Z",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M34 26.8 C38.5 27.2 41 25.5 40.4 23 C38.2 24.2 35.8 25.6 34 26.8 Z",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "34",
    y1: "26.8",
    x2: "34",
    y2: "36.5",
    stroke: "#284936",
    strokeWidth: "1.8"
  })), /*#__PURE__*/React.createElement("rect", {
    x: "15",
    y: "35",
    width: "4.5",
    height: "10",
    rx: "1.2",
    fill: "#284936"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M21 38.5 C23 38.5 24.5 36.2 28 36.2 C31 36.2 32 37.8 35.5 38.2 C39 38.6 43 38.6 45.5 36.2 C46.5 35.2 48 36.2 47 37.8 C45 41 41.5 44 35.5 44.5 L21 44.5 Z",
    fill: "#284936"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "relative z-10 w-full text-center flex-1 flex flex-col items-center justify-center pt-2 sm:pt-3 pb-2 sm:pb-3 px-0.5 sm:px-1"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "badge-card-title text-[12px] sm:text-[15px] md:text-[17px] lg:text-[18px]"
  }, "Holistic", /*#__PURE__*/React.createElement("br", null), "Approach")))), /*#__PURE__*/React.createElement("div", {
    className: "pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "bg-sage-500 hover:bg-sage-600 text-white font-medium text-xs px-6 py-3 rounded-full transition shadow-sm"
  }, "Start Your Journey \u2192"))))), /*#__PURE__*/React.createElement("section", {
    className: "bg-forest-900 text-white py-14 px-6 reveal-on-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-forest-800"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pt-4 md:pt-0"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-serif text-4xl sm:text-5xl font-light text-[#EAF1E9] block"
  }, /*#__PURE__*/React.createElement(CountUpNumber, {
    end: 10,
    suffix: "+",
    duration: 1800
  })), /*#__PURE__*/React.createElement("span", {
    className: "text-[11px] sm:text-xs text-sage-300 uppercase tracking-widest mt-2 block font-medium"
  }, "Years of Experience")), /*#__PURE__*/React.createElement("div", {
    className: "pt-4 md:pt-0"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-serif text-4xl sm:text-5xl font-light text-[#EAF1E9] block"
  }, /*#__PURE__*/React.createElement(CountUpNumber, {
    end: 500,
    suffix: "+",
    duration: 2000
  })), /*#__PURE__*/React.createElement("span", {
    className: "text-[11px] sm:text-xs text-sage-300 uppercase tracking-widest mt-2 block font-medium"
  }, "Happy Clients")), /*#__PURE__*/React.createElement("div", {
    className: "pt-4 md:pt-0"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-serif text-4xl sm:text-5xl font-light text-[#EAF1E9] block"
  }, /*#__PURE__*/React.createElement(CountUpNumber, {
    end: 100,
    suffix: "+",
    duration: 1800
  })), /*#__PURE__*/React.createElement("span", {
    className: "text-[11px] sm:text-xs text-sage-300 uppercase tracking-widest mt-2 block font-medium"
  }, "Classes Monthly")))), /*#__PURE__*/React.createElement("section", {
    id: "schedule",
    className: "bg-[#EAF1E9]/80 border-y border-sage-200/80 py-8 px-6 reveal-on-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 rounded-full bg-forest-900 text-white flex items-center justify-center flex-shrink-0 shadow-md"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "calendar",
    size: 20
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-sage-600 uppercase"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-3.5 h-[1.5px] bg-sage-500 inline-block"
  }), /*#__PURE__*/React.createElement("span", null, "Daily Schedule")), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-lg sm:text-xl font-normal small-caps tracking-wide text-forest-900 mt-0.5"
  }, "Live Google Meet Batch: 5:45 AM \u2013 6:45 AM IST"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-sage-700 font-light mt-0.5"
  }, "Monday to Friday \u2022 Daily Interactive Mysore Yoga with Bhuvan H L"))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 flex-wrap"
  }, /*#__PURE__*/React.createElement("a", {
    href: "/classes/",
    className: "inline-flex items-center gap-1.5 bg-white hover:bg-forest-900 text-forest-900 hover:text-white border border-forest-900/20 text-xs font-semibold px-5 py-2.5 rounded-full transition shadow-xs whitespace-nowrap"
  }, /*#__PURE__*/React.createElement("span", null, "Explore All Classes \u2192")), /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold px-6 py-2.5 rounded-full transition shadow-sm whitespace-nowrap"
  }, "Book Class \u2192")))), /*#__PURE__*/React.createElement("section", {
    id: "classes",
    className: "py-20 md:py-24 px-6 max-w-7xl mx-auto relative reveal-on-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    id: "courses",
    className: "absolute -top-16"
  }), /*#__PURE__*/React.createElement("div", {
    className: "text-center max-w-2xl mx-auto mb-16 space-y-2.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow flex items-center justify-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#5E8C71] uppercase"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-5 h-[1.5px] bg-[#5E8C71] inline-block"
  }), /*#__PURE__*/React.createElement("span", null, "Courses & Classes")), /*#__PURE__*/React.createElement("h2", {
    className: "section-heading font-serif text-3xl sm:text-4xl md:text-5xl text-[#122A1E] font-medium uppercase tracking-[0.05em] leading-[1.15]"
  }, "Explore Our Yoga ", /*#__PURE__*/React.createElement("br", null), "Courses & Classes For Every Level"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-xs sm:text-sm text-[#5A6D63] font-normal"
  }, "At Bhuvan Maps Wellness, we offer classes for all levels. Whether you're a beginner or advanced, our sessions help you build strength, flexibility, and inner peace.")), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-[#EAF1E9] arch-card p-6 border border-sage-200/90 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "arch-card overflow-hidden aspect-[4/3] bg-sage-200 mb-4 shadow-xs"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/class_beginner.jpg",
    alt: "Beginner Yoga",
    loading: "lazy",
    className: "w-full h-full object-cover group-hover:scale-105 transition duration-500"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "class-title font-serif text-[20px] font-semibold uppercase tracking-[0.06em] leading-[1.2] text-[#122A1E] mb-2 text-center group-hover:text-[#5E8C71] transition"
  }, "Beginner Yoga"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-[13px] text-[#5A6D63] leading-relaxed font-normal text-center mb-5 px-1"
  }, "Perfect for beginners! Focus on fundamental postures and building strength and flexibility.")), /*#__PURE__*/React.createElement("div", {
    className: "text-center pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('1-month'),
    className: "inline-block px-7 py-2 rounded-full border border-forest-900/40 hover:border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-white transition duration-300 text-xs font-medium"
  }, "Join Now"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-[#EAF1E9] arch-card p-6 border border-sage-200/90 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "arch-card overflow-hidden aspect-[4/3] bg-sage-200 mb-4 shadow-xs"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/class_vinyasa.jpg",
    alt: "Vinyasa Flow",
    loading: "lazy",
    className: "w-full h-full object-cover group-hover:scale-105 transition duration-500"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "class-title font-serif text-[20px] font-semibold uppercase tracking-[0.06em] leading-[1.2] text-[#122A1E] mb-2 text-center group-hover:text-[#5E8C71] transition"
  }, "Vinyasa Flow"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-[13px] text-[#5A6D63] leading-relaxed font-normal text-center mb-5 px-1"
  }, "A dynamic style that links breath with movement. Designed to build endurance and flexibility.")), /*#__PURE__*/React.createElement("div", {
    className: "text-center pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "inline-block px-7 py-2 rounded-full border border-forest-900/40 hover:border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-white transition duration-300 text-xs font-medium"
  }, "Join Now"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-[#EAF1E9] arch-card p-6 border border-sage-200/90 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "arch-card overflow-hidden aspect-[4/3] bg-sage-200 mb-4 shadow-xs"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/class_hatha.jpg",
    alt: "Hatha Yoga",
    loading: "lazy",
    className: "w-full h-full object-cover group-hover:scale-105 transition duration-500"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "class-title font-serif text-[20px] font-semibold uppercase tracking-[0.06em] leading-[1.2] text-[#122A1E] mb-2 text-center group-hover:text-[#5E8C71] transition"
  }, "Hatha Yoga"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-[13px] text-[#5A6D63] leading-relaxed font-normal text-center mb-5 px-1"
  }, "A gentle, slow-paced class focusing on static postures, breath control, and relaxation.")), /*#__PURE__*/React.createElement("div", {
    className: "text-center pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "inline-block px-7 py-2 rounded-full border border-forest-900/40 hover:border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-white transition duration-300 text-xs font-medium"
  }, "Join Now"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-[#EAF1E9] arch-card p-6 border border-sage-200/90 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "arch-card overflow-hidden aspect-[4/3] bg-sage-200 mb-4 shadow-xs"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/class_power.jpg",
    alt: "Power Yoga",
    loading: "lazy",
    className: "w-full h-full object-cover group-hover:scale-105 transition duration-500"
  })), /*#__PURE__*/React.createElement("h3", {
    className: "class-title font-serif text-[20px] font-semibold uppercase tracking-[0.06em] leading-[1.2] text-[#122A1E] mb-2 text-center group-hover:text-[#5E8C71] transition"
  }, "Power Yoga"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-[13px] text-[#5A6D63] leading-relaxed font-normal text-center mb-5 px-1"
  }, "An intense, fitness-based approach to Vinyasa-style yoga. Build strength and break a sweat.")), /*#__PURE__*/React.createElement("div", {
    className: "text-center pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('6-month'),
    className: "inline-block px-7 py-2 rounded-full border border-forest-900/40 hover:border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-white transition duration-300 text-xs font-medium"
  }, "Join Now")))), /*#__PURE__*/React.createElement("div", {
    className: "text-center mt-10"
  }, /*#__PURE__*/React.createElement("a", {
    href: "/classes/",
    className: "inline-flex items-center gap-2 bg-sage-500 hover:bg-sage-600 text-white text-xs font-semibold px-8 py-3.5 rounded-full transition shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
  }, "Explore All Classes \u2192"))), /*#__PURE__*/React.createElement("section", {
    id: "benefits",
    className: "py-24 bg-sage-50/70 border-y border-sage-200/60 px-6 reveal-on-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-center max-w-2xl mx-auto mb-16 space-y-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow flex items-center justify-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#5E8C71] uppercase"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-5 h-[1.5px] bg-[#5E8C71] inline-block"
  }), /*#__PURE__*/React.createElement("span", null, "Benefits of Yoga")), /*#__PURE__*/React.createElement("h2", {
    className: "section-heading font-serif text-3xl sm:text-4xl md:text-5xl text-[#122A1E] font-medium uppercase tracking-[0.05em] leading-[1.15]"
  }, "Transform Your ", /*#__PURE__*/React.createElement("br", null), "Life With Yoga"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-xs sm:text-sm text-[#5A6D63] font-normal leading-relaxed"
  }, "Experience Flexibility, Strength, and Inner Peace with Every Practice.")), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-4 flex flex-col justify-between py-2 space-y-7 lg:space-y-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-start gap-4 text-left group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 rounded-2xl bg-[#6CA382] flex-shrink-0 flex items-center justify-center text-white shadow-xs group-hover:scale-105 group-hover:bg-[#162E21] transition duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5 fill-none stroke-current",
    viewBox: "0 0 24 24",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "10"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "4"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "4.93",
    y1: "4.93",
    x2: "9.17",
    y2: "9.17"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "14.83",
    y1: "14.83",
    x2: "19.07",
    y2: "19.07"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "14.83",
    y1: "9.17",
    x2: "19.07",
    y2: "4.93"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "4.93",
    y1: "19.07",
    x2: "9.17",
    y2: "14.83"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "benefit-item-title font-sans text-[15px] font-semibold text-[#122A1E] tracking-[-0.01em] leading-[1.25] mb-1 group-hover:text-[#5E8C71] transition"
  }, "Enhance Flexibility"), /*#__PURE__*/React.createElement("p", {
    className: "benefit-item-desc font-sans text-[13px] font-normal leading-[1.5] text-[#5A6D63] max-w-[260px]"
  }, "Improve your range of motion, align fascia, and release chronic joint stiffness."))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-start gap-4 text-left group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 rounded-2xl bg-[#6CA382] flex-shrink-0 flex items-center justify-center text-white shadow-xs group-hover:scale-105 group-hover:bg-[#162E21] transition duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5 fill-none stroke-current",
    viewBox: "0 0 24 24",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "3"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "benefit-item-title font-sans text-[15px] font-semibold text-[#122A1E] tracking-[-0.01em] leading-[1.25] mb-1 group-hover:text-[#5E8C71] transition"
  }, "Build Strength"), /*#__PURE__*/React.createElement("p", {
    className: "benefit-item-desc font-sans text-[13px] font-normal leading-[1.5] text-[#5A6D63] max-w-[260px]"
  }, "Strengthen deep stabilizer muscles and cultivate resilient postural vitality."))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-start gap-4 text-left group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 rounded-2xl bg-[#6CA382] flex-shrink-0 flex items-center justify-center text-white shadow-xs group-hover:scale-105 group-hover:bg-[#162E21] transition duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5 fill-none stroke-current",
    viewBox: "0 0 24 24",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "benefit-item-title font-sans text-[15px] font-semibold text-[#122A1E] tracking-[-0.01em] leading-[1.25] mb-1 group-hover:text-[#5E8C71] transition"
  }, "Reduce Stress"), /*#__PURE__*/React.createElement("p", {
    className: "benefit-item-desc font-sans text-[13px] font-normal leading-[1.5] text-[#5A6D63] max-w-[260px]"
  }, "Experience deep parasympathetic nervous system relaxation and mental serenity.")))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-4 flex flex-col items-center justify-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "arch-hero overflow-hidden w-full max-w-[280px] aspect-[3/4.4] border-4 border-white shadow-xl bg-sage-200 transition duration-500 hover:shadow-2xl"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/benefits_prayer_pose.jpg?v=5",
    alt: "Bhuvan H L demonstrating Classical Mysore Yoga Posture",
    loading: "eager",
    className: "w-full h-full object-cover object-center"
  })), /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "mt-6 bg-[#6CA382] hover:bg-[#162E21] text-white font-medium text-xs px-6 py-2.5 rounded-full transition duration-300 shadow-xs hover:shadow-md"
  }, "Discover More Benefits \u2192")), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-4 flex flex-col justify-between py-2 space-y-7 lg:space-y-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-start gap-4 text-left group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 rounded-2xl bg-[#6CA382] flex-shrink-0 flex items-center justify-center text-white shadow-xs group-hover:scale-105 group-hover:bg-[#162E21] transition duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5 fill-none stroke-current",
    viewBox: "0 0 24 24",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("polygon", {
    points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "benefit-item-title font-sans text-[15px] font-semibold text-[#122A1E] tracking-[-0.01em] leading-[1.25] mb-1 group-hover:text-[#5E8C71] transition"
  }, "Boost Energy"), /*#__PURE__*/React.createElement("p", {
    className: "benefit-item-desc font-sans text-[13px] font-normal leading-[1.5] text-[#5A6D63] max-w-[260px]"
  }, "Unblock nadis, oxygenate tissues, and sustain steady pranic vitality all day."))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-start gap-4 text-left group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 rounded-2xl bg-[#6CA382] flex-shrink-0 flex items-center justify-center text-white shadow-xs group-hover:scale-105 group-hover:bg-[#162E21] transition duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5 fill-none stroke-current",
    viewBox: "0 0 24 24",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "10"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "6"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "2"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "benefit-item-title font-sans text-[15px] font-semibold text-[#122A1E] tracking-[-0.01em] leading-[1.25] mb-1 group-hover:text-[#5E8C71] transition"
  }, "Improve Focus"), /*#__PURE__*/React.createElement("p", {
    className: "benefit-item-desc font-sans text-[13px] font-normal leading-[1.5] text-[#5A6D63] max-w-[260px]"
  }, "Sharpen dharana (concentration) through synchronized breath awareness."))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-start gap-4 text-left group"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-12 h-12 rounded-2xl bg-[#6CA382] flex-shrink-0 flex items-center justify-center text-white shadow-xs group-hover:scale-105 group-hover:bg-[#162E21] transition duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5 fill-none stroke-current",
    viewBox: "0 0 24 24",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2a10 10 0 0 0-7.55 16.55A10 10 0 0 0 12 22a10 10 0 0 0 7.55-3.45A10 10 0 0 0 12 2z"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M12 6v6l4 2"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "benefit-item-title font-sans text-[15px] font-semibold text-[#122A1E] tracking-[-0.01em] leading-[1.25] mb-1 group-hover:text-[#5E8C71] transition"
  }, "Promote Well-Being"), /*#__PURE__*/React.createElement("p", {
    className: "benefit-item-desc font-sans text-[13px] font-normal leading-[1.5] text-[#5A6D63] max-w-[260px]"
  }, "Achieve a balanced, vibrant, and sustainable holistic lifestyle through yoga."))))))), /*#__PURE__*/React.createElement("section", {
    id: "pricing",
    className: "py-20 md:py-24 px-6 max-w-7xl mx-auto reveal-on-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-center max-w-2xl mx-auto mb-12 space-y-2.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow flex items-center justify-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#5E8C71] uppercase"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-5 h-[1.5px] bg-[#5E8C71] inline-block"
  }), /*#__PURE__*/React.createElement("span", null, "Membership Plans")), /*#__PURE__*/React.createElement("h2", {
    className: "section-heading font-serif text-3xl sm:text-4xl md:text-5xl text-[#122A1E] font-medium uppercase tracking-[0.05em] leading-[1.15]"
  }, "Affordable Yoga ", /*#__PURE__*/React.createElement("br", null), "Memberships"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-xs sm:text-sm text-[#5A6D63] font-normal"
  }, "Choose from a Range of Memberships and Passes Designed to Suit Your Lifestyle and Yoga Goals. Enjoy Flexibility, Value, and Access to Our Full Range of Classes and Benefits."), /*#__PURE__*/React.createElement("div", {
    className: "pt-3 inline-flex items-center p-1 bg-sage-200/80 rounded-full border border-sage-300"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setCurrency('INR'),
    className: `px-5 py-1.5 rounded-full text-xs font-semibold transition ${currency === 'INR' ? 'bg-forest-900 text-white shadow-xs' : 'text-forest-900'}`
  }, "\uD83C\uDDEE\uD83C\uDDF3 India (INR \u20B9)"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setCurrency('USD'),
    className: `px-5 py-1.5 rounded-full text-xs font-semibold transition ${currency === 'USD' ? 'bg-forest-900 text-white shadow-xs' : 'text-forest-900'}`
  }, "\uD83C\uDF10 International (USD $)"))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-[#EAF1E9] arch-card p-6 border border-sage-200 shadow-sm flex flex-col justify-between group"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-center pb-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "plan-title font-sans text-[14px] font-bold uppercase tracking-[0.10em] text-[#122A1E] block mb-1"
  }, "Basic Membership"), /*#__PURE__*/React.createElement("div", {
    className: "flex items-baseline justify-center gap-1.5 my-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "price-amount font-serif text-[38px] font-semibold text-[#122A1E] leading-none"
  }, pricing[currency]['1-month'].price), /*#__PURE__*/React.createElement("span", {
    className: "price-freq font-sans text-[13px] font-normal text-[#5A6D63]"
  }, "/", pricing[currency]['1-month'].duration)), /*#__PURE__*/React.createElement("span", {
    className: "font-sans text-[12px] text-[#5A6D63] font-normal block mt-1"
  }, "(", pricing[currency]['1-month'].label, ") \u2022 ", /*#__PURE__*/React.createElement("span", {
    className: "line-through text-[#9FC4AD]"
  }, pricing[currency]['1-month'].original))), /*#__PURE__*/React.createElement("div", {
    className: "arch-card overflow-hidden aspect-[4/3] bg-sage-200 my-4"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/pricing_basic.jpg",
    alt: "Basic Yoga Membership",
    loading: "lazy",
    className: "w-full h-full object-cover group-hover:scale-105 transition"
  })), /*#__PURE__*/React.createElement("ul", {
    className: "text-xs text-sage-800 space-y-2 py-2"
  }, /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, "5:45 am - 6:45 am IST Morning Batch")), /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, "5 Classes a week (Monday - Friday)")), /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, "20 classes / month live on Google Meet")), /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, "WhatsApp group confirmation in 48hrs")))), /*#__PURE__*/React.createElement("div", {
    className: "pt-6"
  }, /*#__PURE__*/React.createElement("button", {
    id: "btn-choose-plan-1m",
    onClick: () => handleOpenRegister('1-month'),
    className: "w-full py-2.5 rounded-full border border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-white transition text-xs font-semibold"
  }, "Choose Plan"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-[#EAF1E9] arch-card p-6 border-2 border-sage-500 shadow-md flex flex-col justify-between group scale-100 md:-translate-y-2 relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute -top-3 left-1/2 -translate-x-1/2 bg-forest-900 text-white text-[10px] uppercase tracking-widest font-bold py-1 px-3.5 rounded-full"
  }, "\u2605 Most Popular"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-center pb-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "plan-title font-sans text-[14px] font-bold uppercase tracking-[0.10em] text-[#122A1E] block mb-1"
  }, "Premium Membership"), /*#__PURE__*/React.createElement("div", {
    className: "flex items-baseline justify-center gap-1.5 my-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "price-amount font-serif text-[38px] font-semibold text-[#122A1E] leading-none"
  }, pricing[currency]['3-month'].price), /*#__PURE__*/React.createElement("span", {
    className: "price-freq font-sans text-[13px] font-normal text-[#5A6D63]"
  }, "/3 Months")), /*#__PURE__*/React.createElement("span", {
    className: "font-sans text-[12px] text-[#5A6D63] font-normal block mt-1"
  }, "(", pricing[currency]['3-month'].label, " \u2022 Unlimited Access) \u2022 ", /*#__PURE__*/React.createElement("span", {
    className: "line-through text-[#9FC4AD]"
  }, pricing[currency]['3-month'].original))), /*#__PURE__*/React.createElement("div", {
    className: "arch-card overflow-hidden aspect-[4/3] bg-sage-200 my-4"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/pricing_premium.jpg",
    alt: "Premium Yoga Membership",
    loading: "lazy",
    className: "w-full h-full object-cover group-hover:scale-105 transition"
  })), /*#__PURE__*/React.createElement("ul", {
    className: "text-xs text-sage-800 space-y-2 py-2"
  }, /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "60 Live Classes"), " across 3 full months on Google Meet")), /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, "Posture correction & weight guidance")), /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, "Sleep & emotional stiffness healing")), /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, "Full access to on-demand video LMS")))), /*#__PURE__*/React.createElement("div", {
    className: "pt-6"
  }, /*#__PURE__*/React.createElement("button", {
    id: "btn-choose-plan-3m",
    onClick: () => handleOpenRegister('3-month'),
    className: "w-full py-3 rounded-full bg-[#6CA382] hover:bg-[#58896B] text-white transition duration-300 text-xs font-medium shadow-xs"
  }, "Choose Plan \u2192"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-[#EAF1E9] arch-card p-6 border border-sage-200 shadow-sm flex flex-col justify-between group"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-center pb-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "plan-title font-sans text-[14px] font-bold uppercase tracking-[0.10em] text-[#122A1E] block mb-1"
  }, "VIP Membership"), /*#__PURE__*/React.createElement("div", {
    className: "flex items-baseline justify-center gap-1.5 my-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "price-amount font-serif text-[38px] font-semibold text-[#122A1E] leading-none"
  }, pricing[currency]['6-month'].price), /*#__PURE__*/React.createElement("span", {
    className: "price-freq font-sans text-[13px] font-normal text-[#5A6D63]"
  }, "/6 Months")), /*#__PURE__*/React.createElement("span", {
    className: "font-sans text-[12px] text-[#5A6D63] font-normal block mt-1"
  }, "(", pricing[currency]['6-month'].label, " \u2022 Master Community) \u2022 ", /*#__PURE__*/React.createElement("span", {
    className: "line-through text-[#9FC4AD]"
  }, pricing[currency]['6-month'].original))), /*#__PURE__*/React.createElement("div", {
    className: "arch-card overflow-hidden aspect-[4/3] bg-sage-200 my-4"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/pricing_vip.jpg?v=6",
    alt: "Bhuvan Maps Wellness VIP 6 Months Yoga Community",
    loading: "eager",
    className: "w-full h-full object-cover group-hover:scale-105 transition"
  })), /*#__PURE__*/React.createElement("ul", {
    className: "text-xs text-sage-800 space-y-2 py-2"
  }, /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "120 Live Classes"), " (6-Month Mastery) on Google Meet")), /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, "Full Pranayama & Yoga Nidra mastery")), /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, "Personalized yogic lifestyle plan")), /*#__PURE__*/React.createElement("li", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "\u2713"), /*#__PURE__*/React.createElement("span", null, "Priority WhatsApp Q&A with Bhuvan")))), /*#__PURE__*/React.createElement("div", {
    className: "pt-6"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('6-month'),
    className: "w-full py-2.5 rounded-full border border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-white transition text-xs font-semibold"
  }, "Choose Plan")))), /*#__PURE__*/React.createElement("div", {
    className: "text-center mt-10"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "bg-sage-500 hover:bg-sage-600 text-white text-xs font-semibold px-7 py-3 rounded-full transition shadow-sm"
  }, "Choose Your Plan \u2192"))), /*#__PURE__*/React.createElement("section", {
    className: "bg-forest-900 text-white py-20 px-6 relative overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-4xl mx-auto text-center space-y-5 relative z-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow flex items-center justify-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-sage-300 uppercase"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-5 h-[1.5px] bg-sage-400 inline-block"
  }), /*#__PURE__*/React.createElement("span", null, "About Us")), /*#__PURE__*/React.createElement("h2", {
    className: "section-heading font-serif text-3xl sm:text-4xl md:text-5xl text-[#EAF1E9] font-medium uppercase tracking-[0.05em] leading-[1.15]"
  }, "Ready to Begin Your ", /*#__PURE__*/React.createElement("br", null), "Yoga Journey?"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-sage-300 text-xs sm:text-sm font-normal max-w-md mx-auto"
  }, "Find Your Inner Peace and Strength with Bhuvan Maps Wellness"), /*#__PURE__*/React.createElement("div", {
    className: "pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "bg-sage-500 hover:bg-sage-600 text-white font-semibold text-xs px-8 py-3 rounded-full transition shadow-lg inline-flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "Join Today"))))), /*#__PURE__*/React.createElement("section", {
    id: "lms",
    className: "py-20 md:py-24 px-6 max-w-7xl mx-auto relative reveal-on-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    id: "video-vault",
    className: "absolute -top-16"
  }), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#5E8C71] uppercase"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-5 h-[1.5px] bg-[#5E8C71] inline-block"
  }), /*#__PURE__*/React.createElement("span", null, "LMS Video Vault")), /*#__PURE__*/React.createElement("h2", {
    className: "section-heading font-serif text-3xl sm:text-4xl md:text-5xl text-[#122A1E] font-medium uppercase tracking-[0.05em] leading-[1.15] mt-1"
  }, "Video Vault & LMS ", /*#__PURE__*/React.createElement("br", null), "Practice Library"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-xs sm:text-sm text-[#5A6D63] font-normal mt-1 max-w-xl"
  }, "Deepen your daily Mysore yoga practice at your own natural pace. Gain unlimited on-demand access to daily live Google Meet class recordings, guided Pranayama breathwork, and deep restorative Yoga Nidra whenever you step on the mat.")), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => { window.location.href = '/portal/'; },
    className: "bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "lock",
    size: 15
  }), /*#__PURE__*/React.createElement("span", null, "Member Portal Login")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5 bg-sage-200/60 p-1 rounded-full text-xs font-medium"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setActiveLmsTab('all'),
    className: `px-3 py-1.5 rounded-full transition ${activeLmsTab === 'all' ? 'bg-white text-forest-900 shadow-xs' : 'text-sage-700'}`
  }, "All (", videos.length, ")"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setActiveLmsTab('daily'),
    className: `px-3 py-1.5 rounded-full transition ${activeLmsTab === 'daily' ? 'bg-white text-forest-900 shadow-xs' : 'text-sage-700'}`
  }, "Daily Google Meet"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setActiveLmsTab('pranayama'),
    className: `px-3 py-1.5 rounded-full transition ${activeLmsTab === 'pranayama' ? 'bg-white text-forest-900 shadow-xs' : 'text-sage-700'}`
  }, "Pranayama"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setActiveLmsTab('nidra'),
    className: `px-3 py-1.5 rounded-full transition ${activeLmsTab === 'nidra' ? 'bg-white text-forest-900 shadow-xs' : 'text-sage-700'}`
  }, "Yoga Nidra")))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
  }, filteredVideos.map(video => /*#__PURE__*/React.createElement("div", {
    key: video.id,
    className: "bg-white rounded-2xl border border-sage-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    onClick: () => { window.location.href = '/portal/'; },
    className: "relative aspect-video bg-sage-900 cursor-pointer overflow-hidden select-none",
    onContextMenu: e => e.preventDefault()
  }, /*#__PURE__*/React.createElement("img", {
    src: video.thumbnail,
    alt: video.title,
    className: "w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90 pointer-events-none"
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 bg-forest-900/30 flex items-center justify-center group-hover:bg-forest-900/40 transition"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-11 h-11 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-forest-900 group-hover:scale-110 transition shadow-lg"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "play",
    size: 18,
    className: "ml-0.5"
  }))), /*#__PURE__*/React.createElement("span", {
    className: "absolute bottom-2.5 right-2.5 bg-forest-900/80 text-white text-[10px] font-mono px-2 py-0.5 rounded"
  }, video.duration), /*#__PURE__*/React.createElement("span", {
    className: "video-badge-pill absolute top-2.5 left-2.5 bg-[#5E8C71] text-white text-[11px] uppercase font-semibold tracking-[0.05em] px-2.5 py-0.5 rounded-full"
  }, video.category)), /*#__PURE__*/React.createElement("div", {
    className: "p-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between video-card-meta font-sans text-[12px] text-[#5A6D63] mb-1"
  }, /*#__PURE__*/React.createElement("span", null, video.level), /*#__PURE__*/React.createElement("span", null, video.date)), /*#__PURE__*/React.createElement("h3", {
    className: "video-card-title font-sans text-[15px] font-semibold text-[#122A1E] leading-[1.35] group-hover:text-[#5E8C71] transition"
  }, video.title), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-[13px] text-[#5A6D63] mt-1 line-clamp-2 font-normal leading-relaxed"
  }, video.description))), /*#__PURE__*/React.createElement("div", {
    className: "px-4 pb-4"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => { window.location.href = '/portal/'; },
    className: "w-full py-2.5 rounded-xl bg-sage-100 hover:bg-sage-200 text-forest-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "play",
    size: 13,
    className: "text-forest-900"
  }), /*#__PURE__*/React.createElement("span", null, "Watch Class Recording \u2192"))))))), /*#__PURE__*/React.createElement("section", {
    id: "testimonials",
    className: "py-20 px-6 max-w-7xl mx-auto border-t border-sage-200/60 reveal-on-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-5 space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#5E8C71] uppercase"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-5 h-[1.5px] bg-[#5E8C71] inline-block"
  }), /*#__PURE__*/React.createElement("span", null, "Testimonial")), /*#__PURE__*/React.createElement("h2", {
    className: "section-heading font-serif text-3xl sm:text-4xl md:text-5xl text-[#122A1E] font-medium uppercase tracking-[0.05em] leading-[1.15]"
  }, "What Our ", /*#__PURE__*/React.createElement("br", null), "Clients Are Saying"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-xs sm:text-sm text-[#5A6D63] font-normal leading-relaxed max-w-sm"
  }, "Hear How Bhuvan Maps Wellness Has Transformed Lives \u2014 Real Experiences from Our Thriving Community of Yogis."), /*#__PURE__*/React.createElement("div", {
    className: "pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "bg-sage-500 hover:bg-sage-600 text-white font-semibold text-xs px-6 py-2.5 rounded-full transition shadow-sm"
  }, "Explore Our Testimonials"))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-[#EAF1E9] arch-card-sm pt-14 pb-8 px-8 sm:pt-16 sm:pb-9 sm:px-9 border border-sage-200/90 shadow-xs flex flex-col justify-between min-h-[290px] sm:min-h-[310px] transition hover:shadow-md"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1 text-[#6CA382] text-xs mb-3"
  }, "\u2605\u2605\u2605\u2605\u2605"), /*#__PURE__*/React.createElement("p", {
    className: "text-[13px] sm:text-sm text-forest-900 font-serif font-normal leading-relaxed"
  }, "\"Bhuvan Maps Wellness has completely transformed my daily energy! Bhuvan's alignment cues are incredible, and the morning routine is so peaceful.\"")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 pt-5 mt-4 border-t border-sage-200/60"
  }, /*#__PURE__*/React.createElement("img", {
    className: "w-10 h-10 rounded-full object-cover border border-sage-300 shadow-2xs",
    src: "images/avatar_emma.jpg",
    alt: "Emma R.",
    loading: "lazy"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "text-sm font-sans font-semibold tracking-wide text-forest-900"
  }, "Emma R."), /*#__PURE__*/React.createElement("span", {
    className: "text-[11px] text-sage-600 font-normal block"
  }, "Dedicated Yoga Practitioner")))), /*#__PURE__*/React.createElement("div", {
    className: "bg-[#EAF1E9] arch-card-sm pt-14 pb-8 px-8 sm:pt-16 sm:pb-9 sm:px-9 border border-sage-200/90 shadow-xs flex flex-col justify-between min-h-[290px] sm:min-h-[310px] transition hover:shadow-md"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1 text-[#6CA382] text-xs mb-3"
  }, "\u2605\u2605\u2605\u2605\u2605"), /*#__PURE__*/React.createElement("p", {
    className: "text-[13px] sm:text-sm text-forest-900 font-serif font-normal leading-relaxed"
  }, "\"Practicing online from Mysore with Bhuvan has brought genuine strength and back-pain relief. The 5:45 AM Google Meet batch is the highlight of my day.\"")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 pt-5 mt-4 border-t border-sage-200/60"
  }, /*#__PURE__*/React.createElement("img", {
    className: "w-10 h-10 rounded-full object-cover border border-sage-300 shadow-2xs",
    src: "images/avatar_michael.jpg",
    alt: "Michael L.",
    loading: "lazy"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "text-sm font-sans font-semibold tracking-wide text-forest-900"
  }, "Michael L."), /*#__PURE__*/React.createElement("span", {
    className: "text-[11px] text-sage-600 font-normal block"
  }, "Google Meet Morning Batch"))))))), /*#__PURE__*/React.createElement("section", {
    id: "contact",
    className: "bg-forest-900 text-white py-20 px-6 reveal-on-scroll"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-5 flex justify-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-full max-w-[340px] arch-hero overflow-hidden border-4 border-forest-800 shadow-2xl aspect-[3/4.2]"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/contact_lotus_meditation.jpg",
    alt: "Seated Yogi in Meditation",
    loading: "lazy",
    className: "w-full h-full object-cover object-top"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-7 space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-sage-300 uppercase"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-5 h-[1.5px] bg-sage-400 inline-block"
  }), /*#__PURE__*/React.createElement("span", null, "Contact Form")), /*#__PURE__*/React.createElement("h2", {
    className: "section-heading font-serif text-3xl sm:text-4xl md:text-5xl text-[#EAF1E9] font-medium uppercase tracking-[0.05em] leading-[1.15]"
  }, "Get In Touch ", /*#__PURE__*/React.createElement("br", null), "With Us"), /*#__PURE__*/React.createElement("p", {
    className: "font-sans text-sage-300 text-xs sm:text-sm font-normal"
  }, "Have questions or want to book a class? We're here to help! Fill out the form below, and we'll get back to you soon."), /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      const form = e.target;
      const fName = form.elements['firstName'] ? form.elements['firstName'].value.trim() : '';
      const lName = form.elements['lastName'] ? form.elements['lastName'].value.trim() : '';
      const email = form.elements['email'] ? form.elements['email'].value.trim() : '';
      const mobile = form.elements['mobile'] ? form.elements['mobile'].value.trim() : '';
      const msg = form.elements['message'] ? form.elements['message'].value.trim() : '';
      const waText = encodeURIComponent("Hari Om Bhuvan Ji! ðŸ™\n\n*New Inquiry from Website*\n*Name:* " + fName + " " + lName + "\n*Email:* " + email + "\n*Mobile:* " + mobile + "\n*Message:* " + msg);
      window.open("https://wa.me/916364215251?text=" + waText, '_blank');
    },
    className: "space-y-6 pt-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 gap-6"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("input", {
    type: "text",
    name: "firstName",
    placeholder: "First Name",
    required: true,
    className: "w-full bg-transparent border-b border-forest-700 focus:border-sage-300 px-0 py-2.5 text-xs text-white placeholder-sage-400/80 focus:outline-none transition-colors"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("input", {
    type: "text",
    name: "lastName",
    placeholder: "Last Name",
    className: "w-full bg-transparent border-b border-forest-700 focus:border-sage-300 px-0 py-2.5 text-xs text-white placeholder-sage-400/80 focus:outline-none transition-colors"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 gap-6"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("input", {
    type: "email",
    name: "email",
    placeholder: "Your Email",
    required: true,
    className: "w-full bg-transparent border-b border-forest-700 focus:border-sage-300 px-0 py-2.5 text-xs text-white placeholder-sage-400/80 focus:outline-none transition-colors"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("input", {
    type: "tel",
    name: "mobile",
    placeholder: "Your Mobile No.",
    required: true,
    className: "w-full bg-transparent border-b border-forest-700 focus:border-sage-300 px-0 py-2.5 text-xs text-white placeholder-sage-400/80 focus:outline-none transition-colors"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("textarea", {
    name: "message",
    rows: "3",
    placeholder: "Message",
    required: true,
    className: "w-full bg-transparent border-b border-forest-700 focus:border-sage-300 px-0 py-2.5 text-xs text-white placeholder-sage-400/80 focus:outline-none transition-colors resize-none"
  })), /*#__PURE__*/React.createElement("div", {
    className: "pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "bg-sage-500 hover:bg-sage-600 text-white font-medium text-xs px-8 py-3 rounded-full transition shadow-md flex items-center gap-2 group"
  }, /*#__PURE__*/React.createElement("span", null, "Send to WhatsApp"), /*#__PURE__*/React.createElement("span", {
    className: "group-hover:translate-x-0.5 transition-transform"
  }, "\u2192"))))))), /*#__PURE__*/React.createElement("footer", {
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
  }, "Terms of Service")))), registrationModalOpen && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-50 overflow-y-auto bg-forest-950/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-sage-200 max-h-[92vh] overflow-y-auto"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setRegistrationModalOpen(false);
      setSubmittedSuccess(false);
    },
    className: "absolute top-5 right-5 w-8 h-8 rounded-full bg-sage-100 text-forest-900 hover:bg-sage-200 flex items-center justify-center transition"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 18
  })), !submittedSuccess ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "mb-5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] uppercase font-bold tracking-widest text-sage-600 block"
  }, "Hari Om \uD83D\uDD49\uFE0F \u2022 Official Registration"), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-2xl font-semibold text-forest-900 mt-0.5"
  }, "Begin Your Yoga Journey"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-sage-700 mt-1"
  }, "Daily live classes on ", /*#__PURE__*/React.createElement("strong", null, "Google Meet"), ". Morning batch: 5:45 am \u2013 6:45 am IST (Mon-Fri).")), /*#__PURE__*/React.createElement("form", {
    onSubmit: handleFormSubmit,
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-sage-100 rounded-2xl border border-sage-200"
  }, /*#__PURE__*/React.createElement("label", {
    className: "text-xs font-semibold text-forest-900 block mb-1.5"
  }, "Select Membership Duration (50% Off Applied):"), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-3 gap-2"
  }, ['1-month', '3-month', '6-month'].map(planKey => /*#__PURE__*/React.createElement("button", {
    key: planKey,
    id: `plan-btn-${planKey}`,
    type: "button",
    onClick: () => setSelectedPlan(planKey),
    className: `p-2 rounded-xl text-center text-xs transition border ${selectedPlan === planKey ? 'bg-forest-900 text-white border-forest-900 shadow-sm font-bold' : 'bg-white text-forest-800 border-sage-200 hover:bg-sage-50'}`
  }, /*#__PURE__*/React.createElement("div", {
    className: "font-serif"
  }, pricing[currency][planKey].label), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] mt-0.5"
  }, pricing[currency][planKey].price))))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Full Name *"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    required: true,
    id: "input-fullname",
    placeholder: "Enter your name",
    value: formData.fullName,
    onChange: e => setFormData({
      ...formData,
      fullName: e.target.value
    }),
    className: "w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Gmail (for Google Meet invite) *"), /*#__PURE__*/React.createElement("input", {
    type: "email",
    required: true,
    id: "input-gmail",
    value: formData.gmail,
    onChange: e => setFormData({
      ...formData,
      gmail: e.target.value
    }),
    className: "w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-3 gap-3"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Age *"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    required: true,
    id: "input-age",
    min: "12",
    max: "60",
    placeholder: "12-60",
    value: formData.age,
    onChange: e => setFormData({
      ...formData,
      age: e.target.value
    }),
    className: "w-full text-xs px-3 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Weight *"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    required: true,
    id: "input-weight",
    placeholder: "kg",
    value: formData.weight,
    onChange: e => setFormData({
      ...formData,
      weight: e.target.value
    }),
    className: "w-full text-xs px-3 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Gender *"), /*#__PURE__*/React.createElement("select", {
    id: "select-gender",
    value: formData.gender,
    onChange: e => setFormData({
      ...formData,
      gender: e.target.value
    }),
    className: "w-full text-xs px-2.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500 bg-white"
  }, /*#__PURE__*/React.createElement("option", {
    value: "Male"
  }, "Male"), /*#__PURE__*/React.createElement("option", {
    value: "Female"
  }, "Female"), /*#__PURE__*/React.createElement("option", {
    value: "Others"
  }, "Others")))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Yoga experience level *"), /*#__PURE__*/React.createElement("select", {
    id: "select-experience",
    value: formData.experience,
    onChange: e => setFormData({
      ...formData,
      experience: e.target.value
    }),
    className: "w-full text-xs px-3 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500 bg-white"
  }, /*#__PURE__*/React.createElement("option", {
    value: "Beginner"
  }, "Beginner"), /*#__PURE__*/React.createElement("option", {
    value: "Intermediate"
  }, "Intermediate"), /*#__PURE__*/React.createElement("option", {
    value: "Advanced"
  }, "Advanced"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "WhatsApp Number with country code *"), /*#__PURE__*/React.createElement("input", {
    type: "tel",
    required: true,
    id: "input-whatsapp",
    value: formData.whatsapp,
    onChange: e => setFormData({
      ...formData,
      whatsapp: e.target.value
    }),
    placeholder: "+91 9876543210",
    className: "w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Goal behind joining *"), /*#__PURE__*/React.createElement("textarea", {
    rows: "2",
    required: true,
    id: "textarea-goal",
    value: formData.goal,
    onChange: e => setFormData({
      ...formData,
      goal: e.target.value
    }),
    placeholder: "Sleep disturbances, posture correction, obesity/weight, stress, overthinking, skin/hair...",
    className: "w-full text-xs px-3 py-1.5 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  })), /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-[#F8FAF7] rounded-2xl border border-sage-300 space-y-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between text-xs"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900 uppercase tracking-wide flex items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-2 h-2 rounded-full bg-emerald-500 animate-pulse"
  }), "YouPI-PG Direct 0% Fee Gateway"), /*#__PURE__*/React.createElement("span", {
    id: "payment-amount-display",
    className: "font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200"
  }, "Pay: ", pricing[currency][selectedPlan].price)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-sage-600 block mb-1.5 font-medium"
  }, "1-Tap Universal UPI Launch (0% Gateway Fee):"), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 sm:grid-cols-4 gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "btn-pay-gpay",
    onClick: () => handleYouPiPayment('gpay'),
    className: "py-2 px-2 rounded-xl bg-white border border-sage-200 hover:border-emerald-500 hover:shadow-xs flex items-center justify-center gap-1.5 transition text-xs font-semibold"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-emerald-700"
  }, "\u26A1"), /*#__PURE__*/React.createElement("span", null, "Google Pay")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "btn-pay-phonepe",
    onClick: () => handleYouPiPayment('phonepe'),
    className: "py-2 px-2 rounded-xl bg-white border border-sage-200 hover:border-purple-500 hover:shadow-xs flex items-center justify-center gap-1.5 transition text-xs font-semibold"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-purple-700"
  }, "\u26A1"), /*#__PURE__*/React.createElement("span", null, "PhonePe")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "btn-pay-paytm",
    onClick: () => handleYouPiPayment('paytm'),
    className: "py-2 px-2 rounded-xl bg-white border border-sage-200 hover:border-blue-500 hover:shadow-xs flex items-center justify-center gap-1.5 transition text-xs font-semibold"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-blue-700"
  }, "\u26A1"), /*#__PURE__*/React.createElement("span", null, "Paytm")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "btn-pay-upi",
    onClick: () => handleYouPiPayment('upi'),
    className: "py-2 px-2 rounded-xl bg-white border border-sage-200 hover:border-forest-900 hover:shadow-xs flex items-center justify-center gap-1.5 transition text-xs font-semibold"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-forest-800"
  }, "\u26A1"), /*#__PURE__*/React.createElement("span", null, "Universal UPI")))), /*#__PURE__*/React.createElement("div", {
    className: "bg-white p-3.5 rounded-2xl border border-sage-200 flex flex-col sm:flex-row items-center gap-3.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative w-28 h-28 bg-[#F8FAF7] p-1.5 rounded-xl border border-sage-200 shadow-xs flex-shrink-0 flex items-center justify-center"
  }, /*#__PURE__*/React.createElement("img", {
    id: "payment-qr-image",
    src: qrMode === 'official' ? 'images/payment_qr.png?v=3' : `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`upi://pay?pa=bhuvanhl2000-2@okhdfcbank&pn=Bhuvan%20HL&am=${pricing[currency][selectedPlan].price.replace(/[^0-9]/g, '') || '2000'}&cu=INR&tn=${encodeURIComponent('Yoga Batch ' + selectedPlan)}&aid=uGICAgICNy5jEWw&tr=youpi_${Date.now()}`)}`,
    onError: e => {
      e.currentTarget.onerror = null;
      e.currentTarget.src = qrMode === 'official' ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent('upi://pay?pa=bhuvanhl2000-2@okhdfcbank&pn=Bhuvan%20HL&aid=uGICAgICNy5jEWw')}` : 'images/payment_qr.png?v=3';
    },
    alt: "Official Bhuvan HL UPI QR",
    className: "w-full h-full object-contain rounded-lg transition"
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute -bottom-2 px-2 py-0.5 rounded-full bg-forest-900 text-white text-[9px] font-semibold tracking-wider uppercase"
  }, qrMode === 'official' ? 'Verified Merchant' : 'Auto-Amount')), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] text-forest-900 text-center sm:text-left flex-1 space-y-1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-center sm:justify-between gap-2 flex-wrap"
  }, /*#__PURE__*/React.createElement("p", {
    className: "font-bold text-xs text-forest-900"
  }, "Scan & Pay via any UPI App"), /*#__PURE__*/React.createElement("div", {
    className: "inline-flex rounded-lg border border-sage-200 p-0.5 bg-[#F8FAF7] text-[10px]"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "btn-qr-official",
    onClick: () => setQrMode('official'),
    className: `px-2 py-0.5 rounded font-medium transition ${qrMode === 'official' ? 'bg-forest-900 text-white shadow-xs' : 'text-sage-700 hover:text-forest-900'}`
  }, "Official QR"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "btn-qr-dynamic",
    onClick: () => setQrMode('dynamic'),
    className: `px-2 py-0.5 rounded font-medium transition ${qrMode === 'dynamic' ? 'bg-forest-900 text-white shadow-xs' : 'text-sage-700 hover:text-forest-900'}`
  }, "Dynamic Amount"))), /*#__PURE__*/React.createElement("p", {
    className: "text-sage-600"
  }, "Scan using Google Pay, PhonePe, Paytm, CRED or BHIM"), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] font-semibold text-emerald-800"
  }, "Amount: ", /*#__PURE__*/React.createElement("span", {
    className: "underline decoration-emerald-500 font-bold"
  }, pricing[currency][selectedPlan].price), " (", pricing[currency][selectedPlan].label, ")"), /*#__PURE__*/React.createElement("p", {
    className: "text-[10px] text-emerald-700 font-medium"
  }, "\u2713 Direct Settlement to Canara Bank \u2022 0% Charges \u2022 Instant Verification"))), /*#__PURE__*/React.createElement("div", {
    className: "bg-white p-2.5 rounded-xl border border-sage-200 flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-sage-600 block"
  }, "UPI ID (Bhuvan H L):"), /*#__PURE__*/React.createElement("span", {
    id: "upi-vpa-text",
    className: "text-xs font-mono font-bold text-forest-900"
  }, "bhuvanhl2000-2@okhdfcbank")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "btn-copy-upi",
    onClick: () => copyToClipboard('bhuvanhl2000-2@okhdfcbank', 'upi'),
    className: "text-xs bg-sage-100 hover:bg-sage-200 text-forest-900 px-3 py-1 rounded-lg font-medium transition"
  }, copiedUPI ? 'âœ“ Copied' : 'Copy UPI')), /*#__PURE__*/React.createElement("div", {
    className: "bg-white p-2.5 rounded-xl border border-sage-200 flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] text-forest-900 leading-tight"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "Holder:"), " BHUVAN H L \u2022 ", /*#__PURE__*/React.createElement("strong", null, "Bank:"), " Canara Bank"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "A/C:"), " ", /*#__PURE__*/React.createElement("span", {
    id: "bank-ac-text",
    className: "font-mono font-semibold"
  }, "17162010035300"), " \u2022 ", /*#__PURE__*/React.createElement("strong", null, "IFSC:"), " ", /*#__PURE__*/React.createElement("span", {
    id: "bank-ifsc-text",
    className: "font-mono"
  }, "CNRB0011716"))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "btn-copy-bank",
    onClick: () => copyToClipboard('17162010035300', 'bank'),
    className: "text-xs bg-sage-100 hover:bg-sage-200 text-forest-900 px-3 py-1 rounded-lg font-medium transition"
  }, copiedBank ? 'âœ“ Copied' : 'Copy A/C'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "btn-copy-ifsc",
    onClick: () => copyToClipboard('CNRB0011716', 'ifsc'),
    className: "text-xs bg-sage-50 hover:bg-sage-100 text-forest-800 px-2.5 py-1 rounded-lg font-medium border border-sage-200 transition"
  }, copiedIFSC ? 'âœ“ Copied' : 'Copy IFSC'))), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[11px] font-semibold text-forest-900 mb-1"
  }, "Attach UTR number *"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    required: true,
    id: "input-utr",
    placeholder: "12-digit UTR or Txn ID",
    value: formData.utr,
    onChange: e => setFormData({
      ...formData,
      utr: e.target.value
    }),
    className: "w-full text-xs px-3 py-1.5 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-[11px] font-semibold text-forest-900 mb-1"
  }, "Payment screenshot *"), /*#__PURE__*/React.createElement("input", {
    type: "file",
    accept: "image/*,.pdf",
    id: "input-screenshot",
    onChange: e => {
      if (e.target.files && e.target.files[0]) {
        setFormData({
          ...formData,
          screenshotFileName: e.target.files[0].name
        });
      }
    },
    className: "w-full text-[11px] text-sage-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sage-200 file:text-forest-900 cursor-pointer"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "submit",
    id: "btn-submit-registration",
    className: "w-full bg-sage-500 hover:bg-sage-600 text-white font-medium py-3 rounded-full text-xs transition shadow-md flex items-center justify-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", null, "Submit Registration & Confirm"), /*#__PURE__*/React.createElement("span", null, "\u2192")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    id: "btn-whatsapp-drawer-confirm",
    onClick: handleWhatsAppRedirect,
    className: "w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold py-2.5 rounded-full text-xs transition flex items-center justify-center gap-2 shadow-sm"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "message-circle",
    size: 16
  }), /*#__PURE__*/React.createElement("span", null, "Confirm on WhatsApp \u2192"))))) : /*#__PURE__*/React.createElement("div", {
    className: "text-center py-6 space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-xl"
  }, "\u2713"), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-2xl font-semibold text-forest-900"
  }, "Registration Received!"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-sage-700 max-w-md mx-auto"
  }, "Thank you, ", /*#__PURE__*/React.createElement("strong", null, formData.fullName), ". As mentioned, you will be directly added to the Google Meet morning batch WhatsApp group within 48 hours."), /*#__PURE__*/React.createElement("div", {
    className: "p-3.5 bg-sage-100 rounded-2xl max-w-sm mx-auto text-xs text-left space-y-1 border border-sage-200"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "Plan:"), " ", pricing[currency][selectedPlan].label, " (", pricing[currency][selectedPlan].price, ")"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "Batch:"), " 5:45 am - 6:45 am IST (Google Meet Live)"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "WhatsApp:"), " ", formData.whatsapp), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "UTR Ref:"), " ", formData.utr || 'Screenshot Attached')), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 flex flex-col gap-2 max-w-sm mx-auto"
  }, /*#__PURE__*/React.createElement("button", {
    id: "btn-whatsapp-confirm",
    onClick: handleWhatsAppRedirect,
    className: "w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold py-2.5 rounded-full text-xs transition flex items-center justify-center gap-2 shadow-sm"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "message-circle",
    size: 16
  }), /*#__PURE__*/React.createElement("span", null, "Confirm Instant On WhatsApp \u2192")), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setRegistrationModalOpen(false);
      setSubmittedSuccess(false);
    },
    className: "w-full py-2 rounded-full border border-sage-300 text-xs text-forest-900 hover:bg-sage-100 transition"
  }, "Done / Back to Website"))))), lmsUploadModalOpen && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-50 overflow-y-auto bg-forest-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-sage-200"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setLmsUploadModalOpen(false),
    className: "absolute top-5 right-5 w-8 h-8 rounded-full bg-sage-100 text-forest-900 hover:bg-sage-200 flex items-center justify-center transition"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 18
  })), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-xl font-semibold text-forest-900 mb-1"
  }, "Upload Class Recording (Google Meet LMS)"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-sage-600 mb-4"
  }, "Add a recorded Google Meet class, Pranayama tutorial, or Yoga Nidra session. Video is secured against download."), /*#__PURE__*/React.createElement("form", {
    onSubmit: handleAddVideo,
    className: "space-y-3.5"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Class Title *"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    required: true,
    placeholder: "e.g. Hip Mobility & Pranayama Awakening",
    value: newVideo.title,
    onChange: e => setNewVideo({
      ...newVideo,
      title: e.target.value
    }),
    className: "w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-3"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Category *"), /*#__PURE__*/React.createElement("select", {
    value: newVideo.category,
    onChange: e => setNewVideo({
      ...newVideo,
      category: e.target.value
    }),
    className: "w-full text-xs px-3 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500 bg-white"
  }, /*#__PURE__*/React.createElement("option", {
    value: "daily"
  }, "Daily Google Meet Recording"), /*#__PURE__*/React.createElement("option", {
    value: "pranayama"
  }, "Pranayama"), /*#__PURE__*/React.createElement("option", {
    value: "hatha"
  }, "Hatha Alignment"), /*#__PURE__*/React.createElement("option", {
    value: "nidra"
  }, "Yoga Nidra"), /*#__PURE__*/React.createElement("option", {
    value: "lifestyle"
  }, "Lifestyle & Diet"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Duration *"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    required: true,
    placeholder: "e.g. 50 mins",
    value: newVideo.duration,
    onChange: e => setNewVideo({
      ...newVideo,
      duration: e.target.value
    }),
    className: "w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Video Stream URL (Google Meet / Cloudflare R2 / Vimeo) *"), /*#__PURE__*/React.createElement("input", {
    type: "url",
    required: true,
    placeholder: "https://www.youtube.com/watch?v=... or R2 Stream URL",
    value: newVideo.videoUrl,
    onChange: e => setNewVideo({
      ...newVideo,
      videoUrl: e.target.value
    }),
    className: "w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "block text-xs font-semibold text-forest-900 mb-1"
  }, "Description & Asanas"), /*#__PURE__*/React.createElement("textarea", {
    rows: "2",
    placeholder: "Postures covered, breath ratios, tips...",
    value: newVideo.description,
    onChange: e => setNewVideo({
      ...newVideo,
      description: e.target.value
    }),
    className: "w-full text-xs px-3.5 py-1.5 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
  })), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "w-full bg-forest-900 hover:bg-forest-800 text-white font-semibold py-2.5 rounded-full text-xs transition"
  }, "Publish to Members Vault \u2192")))), activeVideoModal && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-50 overflow-y-auto bg-forest-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-sage-300 select-none"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setActiveVideoModal(null),
    className: "absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-forest-900 flex items-center justify-center transition shadow-md"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 18
  })), /*#__PURE__*/React.createElement("div", {
    className: "aspect-video w-full bg-black relative select-none",
    onContextMenu: e => e.preventDefault()
  }, /*#__PURE__*/React.createElement("iframe", {
    src: activeVideoModal.videoUrl,
    title: activeVideoModal.title,
    className: "w-full h-full border-0 pointer-events-auto",
    allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
    allowFullScreen: true
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute top-3 left-4 text-[10px] text-white/50 font-mono tracking-widest pointer-events-none select-none z-20 flex items-center gap-1.5 bg-black/40 px-2 py-0.5 rounded backdrop-blur-xs"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"
  }), /*#__PURE__*/React.createElement("span", null, "BHUVAN MAPS WELLNESS \u2022 PROTECTED STREAM")), /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 pointer-events-none border border-white/5"
  })), /*#__PURE__*/React.createElement("div", {
    className: "p-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between text-xs text-sage-600 mb-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-semibold uppercase text-sage-500"
  }, activeVideoModal.category), /*#__PURE__*/React.createElement("span", {
    className: "flex items-center gap-1 text-emerald-700 font-medium"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "lock",
    size: 12
  }), /*#__PURE__*/React.createElement("span", null, "Encrypted View-Only Stream"))), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-xl font-semibold text-forest-900"
  }, activeVideoModal.title), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-sage-700 mt-1 font-light leading-relaxed"
  }, activeVideoModal.description), /*#__PURE__*/React.createElement("div", {
    className: "mt-4 pt-3 border-t border-sage-100 flex items-center justify-between text-xs text-sage-600"
  }, /*#__PURE__*/React.createElement("span", null, "Certified Instructor: Bhuvan H L (500hr YTTC Mysuru)"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setActiveVideoModal(null),
    className: "px-4 py-1.5 rounded-full bg-sage-100 text-forest-900 hover:bg-sage-200 transition font-medium"
  }, "Close Player"))))), /*#__PURE__*/React.createElement("a", {
    id: "floating-whatsapp-btn",
    href: "https://wa.me/916364215251?text=Hari%20Om%20Bhuvan%20Ji!%20I%20would%20like%20to%20know%20more%20about%20the%20Bhuvan%20Maps%20Wellness%20classes.",
    target: "_blank",
    rel: "noopener noreferrer",
    "aria-label": "Chat with Bhuvan on WhatsApp",
    title: "Chat on WhatsApp: +91 63642 15251",
    className: "fixed bottom-36 lg:bottom-28 right-5 z-40 w-14 h-14 sm:w-14 sm:h-14 flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-300 group drop-shadow-xl hover:drop-shadow-2xl"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/whatsapp_logo.png?v=3",
    alt: "WhatsApp",
    className: "w-full h-full object-contain filter drop-shadow-md select-none transition-transform group-hover:rotate-6"
  }), /*#__PURE__*/React.createElement("span", {
    className: "absolute top-0 right-0 flex h-3.5 w-3.5 pointer-events-none"
  }, /*#__PURE__*/React.createElement("span", {
    className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-sage-400 opacity-75"
  }), /*#__PURE__*/React.createElement("span", {
    className: "relative inline-flex rounded-full h-3.5 w-3.5 bg-forest-800 border-2 border-[#F4F7F2]"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-sage-200 p-3 flex items-center justify-between shadow-lg"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] text-sage-600 uppercase font-semibold block"
  }, "50% Discount Active"), /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-bold text-forest-900 font-serif"
  }, "5:45 AM Google Meet Batch")), /*#__PURE__*/React.createElement("button", {
    onClick: () => handleOpenRegister('3-month'),
    className: "bg-sage-500 hover:bg-sage-600 text-white font-medium text-xs px-6 py-2.5 rounded-full transition shadow"
  }, "Join 2026 Batch \u2192")));
}
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render( /*#__PURE__*/React.createElement(App, null));