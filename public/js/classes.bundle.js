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

// --- ZERO-LATENCY VECTOR ICONS ---
const Icons = {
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
  CheckBadge: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-emerald-600 shrink-0",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
  })),
  Clock: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-forest-700 shrink-0",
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
    className: "w-4 h-4 text-forest-700 shrink-0",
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
  Video: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-emerald-600 shrink-0",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("polygon", {
    points: "23 7 16 12 23 17 23 7",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "1",
    y: "5",
    width: "15",
    height: "14",
    rx: "2",
    ry: "2",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  })),
  Sparkles: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-sage-500 shrink-0",
    fill: "currentColor",
    viewBox: "0 0 20 20"
  }, /*#__PURE__*/React.createElement("path", {
    fillRule: "evenodd",
    d: "M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z",
    clipRule: "evenodd"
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
  ChevronDown: ({
    open
  }) => /*#__PURE__*/React.createElement("svg", {
    className: `w-4 h-4 transition-transform duration-300 ${open ? 'rotate-180 text-forest-900' : 'text-charcoal-700'}`,
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M19 9l-7 7-7-7"
  })),
  Search: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-forest-800",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
  })),
  X: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-5 h-5",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M6 18L18 6M6 6l12 12"
  })),
  Menu: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-6 h-6",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M4 6h16M4 12h16M4 18h16"
  })),
  Shield: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-forest-700",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: "2",
    d: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
  })),
  WhatsApp: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 fill-current",
    viewBox: "0 0 24 24"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.043.072.043.419-.101.824zM12 2C6.477 2 2 6.477 2 12c0 1.891.524 3.66 1.434 5.176L2 22l4.982-1.309A9.957 9.957 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.2c-1.636 0-3.158-.485-4.436-1.319l-.318-.207-2.964.778.791-2.89-.228-.363A8.165 8.165 0 013.8 12c0-4.521 3.679-8.2 8.2-8.2s8.2 3.679 8.2 8.2c0 4.522-3.679 8.2-8.2 8.2z"
  })),
  Info: () => /*#__PURE__*/React.createElement("svg", {
    className: "w-4 h-4 text-forest-700 shrink-0",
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
    y1: "16",
    x2: "12",
    y2: "12",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "12",
    y1: "8",
    x2: "12.01",
    y2: "8",
    strokeWidth: "2"
  }))
};

// --- 6 CORE CLASS DATA DEFINITIONS ---
const CLASSES = [{
  id: "beginner-yoga",
  title: "Beginner Yoga",
  subtitle: "Arambha Yoga • Foundations of Alignment & Breath",
  tag: "FOUNDATIONAL • GENTLE ALIGNMENT",
  badgeColor: "bg-sage-100 text-forest-900 border-sage-300",
  filterCategories: ["foundational"],
  level: "Beginner Friendly",
  duration: "60 Mins • Mon to Fri",
  schedule: "Morning 5:45 AM - 6:45 AM IST",
  image: "../images/class_beginner.jpg",
  description: "Fundamental postures, gentle breath awareness, posture corrections, and progressive joint mobilization. Designed safely for complete beginners or anyone returning to yoga with zero intimidation.",
  highlights: ["Step-by-step joint mobilization (Sukshma Vyayama)", "Safe foundational alignment principles to protect wrists, knees & spine", "Gentle introduction to classical Pranayama (Dirgha & Nadi Shodhana)", "Live verbal cues & camera adjustments tailored to your current flexibility"],
  syllabus: [{
    phase: "Week 1",
    title: "Joint Loosening & Spinal Articulation",
    details: "Gentle warm-ups, cat-cow, seated side bends, and breath synchronization."
  }, {
    phase: "Week 2",
    title: "Foundational Standing Balance & Foot Rooting",
    details: "Tadasana, Vrksasana (tree pose), gentle warrior poses with block support."
  }, {
    phase: "Week 3",
    title: "Pelvic Opening & Gentle Lumbar Decompression",
    details: "Baddha Konasana, supported bridge, and restorative hip openers."
  }, {
    phase: "Week 4",
    title: "Rhythmic Flow Integration & Guided Yoga Nidra",
    details: "Linking 5 foundational postures with smooth breath and deep relaxation."
  }],
  propsNeeded: "Non-slip yoga mat, 2 yoga blocks (or thick books), cotton yoga strap/belt",
  whatsappMessage: "Hi Bhuvan, I would like to enroll in the Beginner Yoga batch on Google Meet. Please guide me with registration."
}, {
  id: "vinyasa-flow",
  title: "Vinyasa Flow",
  subtitle: "Vinyasa Krama • Breath-Synchronized Dynamic Sequences",
  tag: "DYNAMIC FLOW • BREATH-LINKED",
  badgeColor: "bg-sage-100 text-forest-900 border-sage-300",
  filterCategories: ["dynamic-flow"],
  level: "All Levels & Enthusiasts",
  duration: "60 Mins • Mon to Fri",
  schedule: "Morning 5:45 AM - 6:45 AM IST",
  image: "../images/class_vinyasa.jpg",
  description: "Dynamic, breath-linked sequences inspired by classical Mysore transitions. Synchronize continuous inhales and exhales with rhythmic asana waves to build cardiovascular endurance, core activation, athletic stamina, and fluid mobility.",
  highlights: ["Rhythmic Surya Namaskar A & B waves with seamless breath links", "Deep core stabilization, pelvic floor engagement, and shoulder mobility", "Fluid transitions that dissolve mental rigidity and elevate prana", "Culminates with cooling floor postures and nervous system recalibration"],
  syllabus: [{
    phase: "Phase 1",
    title: "The Ujjayi Breath-Motion Bridge",
    details: "Continuous oceanic breathing matched with sun salutation variations."
  }, {
    phase: "Phase 2",
    title: "Standing Balance Waves & Lateral Chains",
    details: "Dynamic Warrior II, Extended Side Angle, and Half Moon transitions."
  }, {
    phase: "Phase 3",
    title: "Core Power & Arm Integration",
    details: "Plank to Chaturanga biomechanics, boat pose holds, and flow stamina."
  }, {
    phase: "Phase 4",
    title: "Fluid Apex Asanas & Restorative Descent",
    details: "Graceful hip openers, gentle backbends, and full Savasana surrender."
  }],
  propsNeeded: "Yoga mat, water bottle, small sweat towel, 2 blocks optional",
  whatsappMessage: "Hi Bhuvan, I want to join the Vinyasa Flow batch at Bhuvan Maps Wellness. Please share the Google Meet onboarding."
}, {
  id: "classical-hatha",
  title: "Classical Hatha Yoga",
  subtitle: "Sthira Sukham • Authentic Mysore Static Holds & Nadi Harmony",
  tag: "AUTHENTIC MYSORE • THERAPEUTIC",
  badgeColor: "bg-sage-100 text-forest-900 border-sage-300",
  filterCategories: ["foundational", "therapeutic"],
  level: "Beginner to Intermediate",
  duration: "60 Mins • Mon to Fri",
  schedule: "Morning 5:45 AM - 6:45 AM IST",
  image: "../images/class_hatha.jpg",
  description: "Authentic Mysore-rooted practice focusing on classical static holds, chakra alignment, deep alignment principles, and restorative relaxation. Balances solar (Ha) and lunar (Tha) energies within the body for unshakeable mental steadiness.",
  highlights: ["Patanjali's Sthira Sukham holds (45 to 90 seconds per posture)", "Spinal axial decompression and corrective posture biomechanics", "Classical Nadi purification through Anulom Vilom and Bhramari", "Deep restorative Yoga Nidra integration at the end of each practice"],
  syllabus: [{
    phase: "Module 1",
    title: "Grounding (Prithvi) & Structural Stacking",
    details: "Joint-by-joint alignment from soles to cervical spine."
  }, {
    phase: "Module 2",
    title: "Equilibrium (Sthiti) & Pelvic Neutrality",
    details: "Trikonasana, Parsvakonasana, and classical standing asanas."
  }, {
    phase: "Module 3",
    title: "Inward Absorption (Pratyahara)",
    details: "Paschimottanasana, Janu Sirsasana, and posterior chain release."
  }, {
    phase: "Module 4",
    title: "Pranayama & Chakral Centering",
    details: "Systematic breath retentions (Kumbhaka) and guided Yoga Nidra."
  }],
  propsNeeded: "Yoga mat, 1 yoga blanket or bolster, 2 blocks",
  whatsappMessage: "Hi Bhuvan, I am interested in the Classical Hatha Yoga batch. Please share details on timings and enrollment."
}, {
  id: "power-yoga",
  title: "Power Yoga",
  subtitle: "Agni Yoga • High-Intensity Yogic Conditioning & Stamina",
  tag: "HIGH INTENSITY • STRENGTH & CORE",
  badgeColor: "bg-sage-100 text-forest-900 border-sage-300",
  filterCategories: ["dynamic-flow"],
  level: "Intermediate to Advanced",
  duration: "60 Mins • Mon to Fri",
  schedule: "Morning 5:45 AM - 6:45 AM IST",
  image: "../images/class_power.jpg",
  description: "High-intensity yogic strength conditioning that stokes the internal metabolic fire (Agni). Focuses on full-body functional strength, upper-body stability, arm balances, core endurance, and controlled calisthenic postures.",
  highlights: ["Calisthenic arm balances (Bakasana, Koundinyasana) & inversion prep", "High-cadence metabolic conditioning without joint impact", "Isometric muscular endurance holds targeting deep stabilizing muscles", "Mental resilience, grit, and cardiovascular stamina conditioning"],
  syllabus: [{
    phase: "Week 1",
    title: "Core Cylinder & Scapular Push Strength",
    details: "High-plank variations, chaturanga drills, and navasana ladders."
  }, {
    phase: "Week 2",
    title: "Leg Power & Dynamic Standing Sequences",
    details: "Deep yogic squats (Malasana), lunges, and warrior stamina holds."
  }, {
    phase: "Week 3",
    title: "Arm Balances & Weight Transfer Mechanics",
    details: "Crow pose (Bakasana) foundation, wrists prehab, and center of gravity."
  }, {
    phase: "Week 4",
    title: "Agni Intensity & High-Burn Flow Cycles",
    details: "Full power sequence blending breath mastery with sustained muscular load."
  }],
  propsNeeded: "Yoga mat, 2 dense cork or foam blocks, sweat towel, water",
  whatsappMessage: "Hi Bhuvan, I want to enroll in the Power Yoga strength batch. Please provide batch enrollment links."
}, {
  id: "alternative-days",
  title: "Alternative Days",
  subtitle: "3-Day Flexible Google Meet Track for Busy Professionals",
  tag: "NEW • FLEXIBLE SCHEDULE • PROFESSIONALS",
  badgeColor: "bg-sage-100 text-forest-900 border-sage-300 font-bold",
  filterCategories: ["flexible-schedules"],
  level: "Working Professionals & Entrepreneurs",
  duration: "60 Mins • 3 Days/Week (Mon/Wed/Fri or Tue/Thu/Sat)",
  schedule: "Morning 5:45 AM - 6:45 AM IST or Evening 6:00 PM - 7:00 PM IST",
  image: "../images/about_studio_interior.jpg",
  description: "Flexible 3-day weekly live Google Meet schedule designed specifically for busy working professionals, executives, and entrepreneurs seeking consistent discipline without daily fatigue. Includes full Google Meet live room access, posture corrections, and class recordings.",
  highlights: ["Choose your track: Mon/Wed/Fri OR Tue/Thu/Sat", "Dual slots available: Morning (5:45 AM IST) or Evening (6:00 PM IST)", "100% live Google Meet interactive room with camera posture corrections", "Full access to 24/7 LMS Video Vault to replay any missed classes"],
  syllabus: [{
    phase: "Session 1 (Day 1)",
    title: "Postural Reset & De-Stressing the Tech Neck",
    details: "Reversing upper crossed syndrome, thoracic mobility, and deep diaphragm opening."
  }, {
    phase: "Session 2 (Day 2)",
    title: "Spine & Hip Mobility for Desk Workers",
    details: "Decompressing lumbar discs, releasing tight hip flexors and psoas muscles."
  }, {
    phase: "Session 3 (Day 3)",
    title: "Strength, Balance & Restorative Nervous System Reset",
    details: "Full-body tone, gentle balancing postures, and 15 mins of guided Yoga Nidra."
  }],
  propsNeeded: "Yoga mat, 2 blocks (optional for desk stiffness), comfortable clothes",
  whatsappMessage: "Hi Bhuvan, I am interested in the Alternative Days 3-day flexible batch for working professionals. Please share slot availability."
}, {
  id: "custom-transformation",
  title: "Custom (Transformation)",
  subtitle: "Bespoke 1-on-1 Holistic Coaching with Master Bhuvan H L",
  tag: "VIP • BESPOKE 1-ON-1 • PRIVATE COACHING",
  badgeColor: "bg-sage-100 text-forest-900 border-sage-300 font-semibold",
  filterCategories: ["therapeutic", "private-1-on-1"],
  level: "Tailored to Individual Biomechanics",
  duration: "Personalized Schedule & 1-on-1 Sessions",
  schedule: "Flexible Bespoke Google Meet Slots Coordinated Directly",
  image: "../images/pricing_vip.jpg",
  description: "Bespoke 1-on-1 private holistic coaching with Bhuvan H L. Includes individualized anatomical posture assessment, custom daily asana prescriptions, targeted breathwork protocol, personalized Ayurvedic nutrition guidelines, and weekly progress check-ins.",
  highlights: ["In-depth 1-on-1 anatomical posture assessment & kinetic chain mapping", "Personalized daily asana prescription tailored to injuries or lifestyle goals", "Targeted therapeutic breathwork & nervous system regulation protocols", "Holistic Ayurvedic nutrition & yogic Dinacharya daily habits schedule", "Direct WhatsApp VIP communication line & weekly progress recalibration"],
  syllabus: [{
    phase: "Phase 1: Assessment",
    title: "Comprehensive Biomechanical Diagnostic",
    details: "Posture screening, spinal range of motion test, stress markers evaluation, and goal setting."
  }, {
    phase: "Phase 2: Custom Blueprint",
    title: "Prescription of Personalized Asanas & Breathwork",
    details: "Curated sequence addressing your specific imbalances (e.g. sciatica, insomnia, anxiety)."
  }, {
    phase: "Phase 3: Integration",
    title: "Ayurvedic Dinacharya & Nutrition Synchronization",
    details: "Meal timing, circadian alignment, hydration protocol, and sleep optimization."
  }, {
    phase: "Phase 4: Transformation",
    title: "Weekly 1-on-1 Optimization & Progress Tracking",
    details: "Iterative adjustments, mastering advanced postures safely, and lifelong vitality habits."
  }],
  propsNeeded: "Yoga mat, blocks, strap, bolster (custom equipment recommended post-diagnostic)",
  whatsappMessage: "Hi Bhuvan, I would like to consult for the Custom 1-on-1 Holistic Transformation program. Please let me know your availability for an initial diagnostic."
}];

// --- FREQUENTLY ASKED QUESTIONS ---
const FAQS = [{
  q: "What props or equipment do I need for the online classes?",
  a: "All you need to get started is a non-slip yoga mat, comfortable stretchable clothing, and a water bottle. We also suggest keeping two yoga blocks (or thick hardcover books) and a yoga strap or cotton towel nearby. For restorative and Hatha sessions, a firm cushion or blanket is wonderful for elevating the hips."
}, {
  q: "Do I need to keep my camera on during Google Meet sessions?",
  a: "Yes, keeping your camera turned on is strongly recommended! Bhuvan H L views all practitioners on a large studio monitor to provide real-time verbal alignment cues, micro-adjustments, and safety corrections. We recommend placing your camera at waist height about 6 to 8 feet away showing your side profile."
}, {
  q: "What happens if I miss a live Google Meet class?",
  a: "Never worry about missed sessions. Every registered student receives full access to our protected 24/7 LMS Video Vault. You can replay full recorded batch sessions, targeted Pranayama masterclasses, and guided Yoga Nidra recordings whenever your schedule permits."
}, {
  q: "How does the Alternative Days 3-day schedule work?",
  a: "The Alternative Days track was created specifically for tech professionals, doctors, and entrepreneurs who find 5 consecutive days challenging. You can select either Track A (Mon/Wed/Fri) or Track B (Tue/Thu/Sat). You get full interactive Google Meet access with camera corrections, plus full access to recordings on off-days."
}, {
  q: "What is included in the Custom 1-on-1 Transformation Program?",
  a: "Custom Transformation is our highest tier of holistic coaching directly with Bhuvan H L. It begins with an individualized anatomical posture assessment, followed by a personalized daily asana protocol, targeted Pranayama breathing ratios, Ayurvedic nutrition and routine habits, and weekly 1-on-1 check-ins with VIP WhatsApp access."
}, {
  q: "Can complete beginners join, even if they cannot touch their toes?",
  a: "Absolutely! Flexibility is a byproduct of yoga, never a prerequisite. Bhuvan designs every class with progressive adaptations, gentle warm-ups, and prop modifications so that beginners, elders, and experienced yogis can practice side-by-side with complete safety."
}, {
  q: "How do I make payment and receive my Google Meet room link?",
  a: "We accept seamless, zero-fee direct UPI via Google Pay, PhonePe, Paytm, or BHIM directly into Bhuvan H L's verified Canara Bank account (bhuvanhl2000-2@okhdfcbank). Upon completing your registration, you will be invited directly to the private WhatsApp batch group within 24-48 hours where all live Google Meet links are shared."
}];

// --- MAIN REACT APPLICATION COMPONENT ---
function ClassesApp() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedClass, setSelectedClass] = useState(null);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [scheduleTab, setScheduleTab] = useState("morning");
  const [toastMessage, setToastMessage] = useState(null);

  // Trigger temporary toast feedback
  const triggerToast = msg => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filter classes based on category, search text, and level
  const filteredClasses = useMemo(() => {
    return CLASSES.filter(cls => {
      const matchesCategory = activeCategory === "all" || cls.filterCategories.includes(activeCategory);
      const matchesSearch = searchQuery.trim() === "" || cls.title.toLowerCase().includes(searchQuery.toLowerCase()) || cls.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) || cls.description.toLowerCase().includes(searchQuery.toLowerCase()) || cls.highlights.some(h => h.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesLevel = selectedLevel === "all" || selectedLevel === "beginner" && cls.level.toLowerCase().includes("beginner") || selectedLevel === "intermediate" && (cls.level.toLowerCase().includes("intermediate") || cls.level.toLowerCase().includes("all levels")) || selectedLevel === "advanced" && cls.level.toLowerCase().includes("advanced") || selectedLevel === "flexible" && cls.filterCategories.includes("flexible-schedules") || selectedLevel === "custom" && cls.filterCategories.includes("private-1-on-1");
      return matchesCategory && matchesSearch && matchesLevel;
    });
  }, [activeCategory, searchQuery, selectedLevel]);

  // Category filter metadata with live counts
  const categories = [{
    id: "all",
    label: "All Classes",
    count: CLASSES.length
  }, {
    id: "foundational",
    label: "Foundational",
    count: CLASSES.filter(c => c.filterCategories.includes("foundational")).length
  }, {
    id: "dynamic-flow",
    label: "Dynamic Flow",
    count: CLASSES.filter(c => c.filterCategories.includes("dynamic-flow")).length
  }, {
    id: "therapeutic",
    label: "Therapeutic",
    count: CLASSES.filter(c => c.filterCategories.includes("therapeutic")).length
  }, {
    id: "flexible-schedules",
    label: "Flexible Schedules",
    count: CLASSES.filter(c => c.filterCategories.includes("flexible-schedules")).length
  }, {
    id: "private-1-on-1",
    label: "Private 1-on-1",
    count: CLASSES.filter(c => c.filterCategories.includes("private-1-on-1")).length
  }];
  return /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col min-h-screen"
  }, toastMessage && /*#__PURE__*/React.createElement("div", {
    className: "fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-forest-900 text-cream-100 px-6 py-3 rounded-full shadow-2xl border border-sage-400/50 flex items-center gap-3 text-xs md:text-sm tracking-wide modal-animate"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-2 h-2 rounded-full bg-sage-400 animate-ping"
  }), /*#__PURE__*/React.createElement("span", null, toastMessage)), /*#__PURE__*/React.createElement("div", {
    className: "bg-forest-950 text-cream-200 text-[11px] sm:text-xs py-2 px-4 border-b border-sage-400/20 text-center font-medium tracking-wide"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap"
  }, /*#__PURE__*/React.createElement("span", {
    className: "inline-block text-sage-400"
  }, "\u2728"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "2026 Batch Admissions Open"), " \u2014 Live Morning & Evening Google Meet Batches with Bhuvan H L (500hr YTTC Mysuru)"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setScheduleModalOpen(true),
    className: "underline text-sage-400 hover:text-sage-300 ml-1 font-semibold transition"
  }, "View Batch Timings \u2192"))), /*#__PURE__*/React.createElement("header", {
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
    className: "text-sage-600 font-semibold border-b-2 border-sage-500 pb-0.5 transition"
  }, "Classes"), /*#__PURE__*/React.createElement("a", {
    href: "/gallery/",
    className: "hover:text-sage-600 transition"
  }, "Gallery"), /*#__PURE__*/React.createElement("a", {
    href: "/blogs/",
    className: "hover:text-sage-600 transition"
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
    className: "block py-1 text-sm font-semibold text-sage-600"
  }, "Classes"), /*#__PURE__*/React.createElement("a", {
    href: "/gallery/",
    onClick: () => setMobileMenuOpen(false),
    className: "block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
  }, "Gallery"), /*#__PURE__*/React.createElement("a", {
    href: "/blogs/",
    onClick: () => setMobileMenuOpen(false),
    className: "block py-1 text-sm font-medium text-forest-900 hover:text-sage-600 transition"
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
  }, /*#__PURE__*/React.createElement("span", null, "Join Now"), /*#__PURE__*/React.createElement("span", null, "\u2192"))))), /*#__PURE__*/React.createElement("section", {
    className: "relative overflow-hidden bg-gradient-to-b from-[#F4F7F2] to-[#F4F7F2] py-16 md:py-24 px-6 border-b border-sage-200/80"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 rounded-full border border-sage-300/30 pointer-events-none"
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute top-1/2 left-0 -ml-32 w-80 h-80 rounded-full border border-sage-300/40 pointer-events-none"
  }), /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto relative z-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 text-xs font-medium text-sage-600 mb-6 uppercase tracking-wider"
  }, /*#__PURE__*/React.createElement("span", null, "/"), /*#__PURE__*/React.createElement("span", {
    className: "text-forest-900 font-semibold"
  }, "Classes Catalog")), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-8 space-y-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sage-100 border border-sage-300 text-forest-900 text-xs font-semibold tracking-wider uppercase"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-2 h-2 rounded-full bg-sage-500 inline-block animate-pulse"
  }), /*#__PURE__*/React.createElement("span", null, "Authentic Mysore Lineage \u2022 Live on Google Meet")), /*#__PURE__*/React.createElement("h1", {
    className: "font-serif text-3xl sm:text-5xl md:text-6xl text-forest-900 tracking-tight leading-[1.15]"
  }, "Curated Yogic Disciplines ", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    className: "font-normal text-forest-900"
  }, "For Every Journey & Lifestyle")), /*#__PURE__*/React.createElement("p", {
    className: "text-base sm:text-lg text-charcoal-700 font-light max-w-2xl leading-relaxed"
  }, "Under the direct guidance of ", /*#__PURE__*/React.createElement("strong", null, "Bhuvan H L"), " (Certified 500-hour YTTC instructor from ", /*#__PURE__*/React.createElement("strong", null, "Yoga with Srinatha Mysuru"), "), discover 6 specialized pathways spanning foundational alignment, dynamic breath transitions, classical static holds, high-intensity strength, flexible working professional schedules, and bespoke 1-on-1 holistic coaching."), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-3xl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-white rounded-xl border border-sage-200/90 shadow-2xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-lg font-bold text-forest-900"
  }, "500hr YTTC"), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] text-sage-600 font-medium"
  }, "Mysuru Certified")), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-white rounded-xl border border-sage-200/90 shadow-2xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-lg font-bold text-forest-900"
  }, "100% Live"), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] text-sage-600 font-medium"
  }, "Camera Corrections")), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-white rounded-xl border border-sage-200/90 shadow-2xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-lg font-bold text-forest-900"
  }, "5:45 AM IST"), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] text-sage-600 font-medium"
  }, "& Evening Batches")), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-white rounded-xl border border-sage-200/90 shadow-2xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-lg font-bold text-forest-900"
  }, "24/7 LMS"), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] text-sage-600 font-medium"
  }, "Video Vault Included"))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-4 pt-4"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setScheduleModalOpen(true),
    className: "px-6 py-3.5 rounded-full bg-forest-900 hover:bg-forest-800 text-cream-100 font-medium text-xs sm:text-sm tracking-wider uppercase transition shadow-md hover:shadow-lg flex items-center gap-2 border border-sage-400/50"
  }, /*#__PURE__*/React.createElement(Icons.Calendar, null), /*#__PURE__*/React.createElement("span", null, "View Batch Schedules & Timings"), /*#__PURE__*/React.createElement("span", null, "\u2192")), /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/916364215251?text=Hi%20Bhuvan%2C%20I%20have%20questions%20about%20your%20yoga%20classes%20and%20want%20to%20know%20which%20batch%20suits%20me%20best.",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "px-6 py-3.5 rounded-full bg-white hover:bg-sage-50 text-forest-900 font-semibold text-xs sm:text-sm border border-sage-300 transition shadow-2xs flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-emerald-600"
  }, /*#__PURE__*/React.createElement(Icons.WhatsApp, null)), /*#__PURE__*/React.createElement("span", null, "Ask Bhuvan on WhatsApp")))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-white rounded-3xl p-6 border border-sage-200 shadow-md relative overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-0 right-0 bg-sage-500 text-forest-950 font-bold text-[10px] tracking-wider uppercase px-4 py-1 rounded-bl-xl shadow-xs"
  }, "Lead Master"), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-4 mb-4"
  }, /*#__PURE__*/React.createElement("img", {
    src: "../images/hero_bhuvan_meditation.jpg",
    alt: "Bhuvan H L Meditation",
    className: "w-16 h-16 rounded-full object-cover border-2 border-sage-400 shadow-sm",
    onError: e => {
      e.target.src = '/images/hero_bhuvan_meditation.jpg';
    }
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "font-serif text-lg font-semibold text-forest-900"
  }, "Bhuvan H L"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-forest-900 font-medium"
  }, "Founder & Yoga Master"), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] text-charcoal-700 font-light"
  }, "Certified 500-hr YTTC Mysuru"))), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-charcoal-700 font-light leading-relaxed mb-4"
  }, "\"Yoga is not about touching your toes; it is about what you discover on your way down. In our live Google Meet room, I guide your spine, breath, and focus vertebra by vertebra.\""), /*#__PURE__*/React.createElement("div", {
    className: "pt-3 border-t border-sage-100 flex items-center justify-between text-xs"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-sage-600 font-medium"
  }, "Experience"), /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900"
  }, "2 Plus Years Athletics & Yoga"))))))), /*#__PURE__*/React.createElement("section", {
    className: "sticky top-[69px] z-30 bg-[#F4F7F2]/95 backdrop-blur-md py-4 px-6 border-b border-sage-200 shadow-2xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none"
  }, categories.map(cat => /*#__PURE__*/React.createElement("button", {
    key: cat.id,
    onClick: () => setActiveCategory(cat.id),
    className: `px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 ${activeCategory === cat.id ? 'bg-forest-900 text-cream-100 shadow-sm border border-sage-400/50' : 'bg-white text-forest-900 border border-sage-200 hover:bg-sage-100'}`
  }, /*#__PURE__*/React.createElement("span", null, cat.label), /*#__PURE__*/React.createElement("span", {
    className: `text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeCategory === cat.id ? 'bg-sage-500 text-forest-950' : 'bg-sage-200 text-forest-900'}`
  }, cat.count)))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-3 w-full md:w-auto"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative flex-1 md:w-56"
  }, /*#__PURE__*/React.createElement("span", {
    className: "absolute inset-y-0 left-3 flex items-center pointer-events-none"
  }, /*#__PURE__*/React.createElement(Icons.Search, null)), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: searchQuery,
    onChange: e => setSearchQuery(e.target.value),
    placeholder: "Search postures, goals...",
    className: "w-full pl-9 pr-3 py-1.5 text-xs rounded-full bg-white border border-sage-300 focus:outline-none focus:border-sage-400 text-forest-900 placeholder-charcoal-700"
  }), searchQuery && /*#__PURE__*/React.createElement("button", {
    onClick: () => setSearchQuery(""),
    className: "absolute inset-y-0 right-3 flex items-center text-charcoal-700 hover:text-forest-900 text-xs"
  }, "\xD7")), /*#__PURE__*/React.createElement("select", {
    value: selectedLevel,
    onChange: e => setSelectedLevel(e.target.value),
    className: "px-3 py-1.5 text-xs rounded-full bg-white border border-sage-300 text-forest-900 font-medium focus:outline-none focus:border-sage-400"
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, "All Difficulty Levels"), /*#__PURE__*/React.createElement("option", {
    value: "beginner"
  }, "Beginner Friendly"), /*#__PURE__*/React.createElement("option", {
    value: "intermediate"
  }, "Intermediate Flow"), /*#__PURE__*/React.createElement("option", {
    value: "advanced"
  }, "Advanced Intensity"), /*#__PURE__*/React.createElement("option", {
    value: "flexible"
  }, "Flexible Tracks"), /*#__PURE__*/React.createElement("option", {
    value: "custom"
  }, "Bespoke 1-on-1"))))), /*#__PURE__*/React.createElement("main", {
    className: "py-16 px-6 max-w-7xl mx-auto flex-1 w-full"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between mb-8 pb-4 border-b border-sage-200"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "font-serif text-2xl sm:text-3xl text-forest-900 font-semibold tracking-tight"
  }, "Available Yoga Disciplines"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs sm:text-sm text-sage-700 font-light"
  }, "Showing ", /*#__PURE__*/React.createElement("strong", null, filteredClasses.length), " of ", /*#__PURE__*/React.createElement("strong", null, CLASSES.length), " verified offerings")), activeCategory !== "all" && /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setActiveCategory("all");
      setSearchQuery("");
      setSelectedLevel("all");
    },
    className: "text-xs text-forest-900 hover:underline font-semibold"
  }, "Clear Filters \xD7")), filteredClasses.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "text-center py-20 bg-white rounded-3xl border border-sage-200 p-8"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-4xl block mb-3"
  }, "\uD83E\uDDD8\u200D\u2642\uFE0F"), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-xl font-semibold text-forest-900 mb-2"
  }, "No matching disciplines found"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-charcoal-700 max-w-md mx-auto mb-6"
  }, "We could not find any class matching your current search or filter criteria. Try clearing your filters or exploring all classes."), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setActiveCategory("all");
      setSearchQuery("");
      setSelectedLevel("all");
    },
    className: "px-5 py-2.5 rounded-full bg-forest-900 text-cream-100 text-xs font-semibold"
  }, "Reset All Filters")), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
  }, filteredClasses.map(item => /*#__PURE__*/React.createElement("div", {
    key: item.id,
    className: "bg-[#EAF1E9] arch-card p-5 border border-sage-200/80 shadow-xs flex flex-col justify-between group hover:shadow-md transition duration-300"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "arch-card overflow-hidden aspect-[4/4.5] bg-sage-200 mb-4 relative"
  }, /*#__PURE__*/React.createElement("img", {
    src: item.image,
    alt: item.title,
    className: "w-full h-full object-cover group-hover:scale-105 transition duration-500",
    onError: e => {
      if (item.image.startsWith('../')) {
        e.target.src = item.image.replace('../', '/');
      }
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-forest-900 text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full border border-sage-300/80 shadow-2xs"
  }, item.tag), /*#__PURE__*/React.createElement("div", {
    className: "absolute bottom-3 right-3 bg-forest-900/80 backdrop-blur-xs text-white text-[10px] font-medium px-2.5 py-1 rounded-full border border-sage-400/30"
  }, item.level)), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-center gap-1.5 text-[11px] font-semibold text-sage-700 mb-1.5"
  }, /*#__PURE__*/React.createElement(Icons.Clock, null), /*#__PURE__*/React.createElement("span", null, item.duration)), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-xl sm:text-2xl font-semibold text-forest-900 mb-1 text-center group-hover:text-forest-700 transition"
  }, item.title), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-sage-700 font-medium text-center mb-2.5"
  }, item.subtitle), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-charcoal-700 leading-relaxed font-light text-center mb-4 line-clamp-3"
  }, item.description), /*#__PURE__*/React.createElement("div", {
    className: "space-y-1.5 pt-3 border-t border-sage-200/70 mb-4"
  }, item.highlights.slice(0, 3).map((hl, idx) => /*#__PURE__*/React.createElement("div", {
    key: idx,
    className: "flex items-start gap-2 text-[11px] text-charcoal-800"
  }, /*#__PURE__*/React.createElement(Icons.Check, null), /*#__PURE__*/React.createElement("span", {
    className: "leading-snug"
  }, hl)))), /*#__PURE__*/React.createElement("div", {
    className: "p-2.5 bg-white/90 rounded-xl border border-sage-200/70 flex items-center justify-between text-[11px] mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1.5 text-forest-900 font-medium"
  }, /*#__PURE__*/React.createElement(Icons.Video, null), /*#__PURE__*/React.createElement("span", null, item.schedule)), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] bg-sage-100 text-forest-900 font-semibold px-2 py-0.5 rounded-full border border-sage-200"
  }, "Live Meet"))), /*#__PURE__*/React.createElement("div", {
    className: "pt-2 grid grid-cols-2 gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setSelectedClass(item),
    className: "w-full py-2.5 rounded-full border border-forest-900/30 bg-white hover:bg-forest-900 hover:text-white text-forest-900 text-xs font-semibold transition duration-300 flex items-center justify-center gap-1 shadow-2xs"
  }, /*#__PURE__*/React.createElement("span", null, "Syllabus"), /*#__PURE__*/React.createElement("span", null, "\u2192")), /*#__PURE__*/React.createElement("a", {
    href: `https://wa.me/916364215251?text=${encodeURIComponent(item.whatsappMessage)}`,
    target: "_blank",
    rel: "noopener noreferrer",
    className: "w-full py-2.5 rounded-full bg-sage-500 hover:bg-forest-900 text-white text-xs font-semibold transition duration-300 flex items-center justify-center gap-1.5 shadow-2xs"
  }, /*#__PURE__*/React.createElement(Icons.WhatsApp, null), /*#__PURE__*/React.createElement("span", null, "Enroll"))))))), /*#__PURE__*/React.createElement("section", {
    className: "py-16 bg-white border-y border-sage-200 px-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-7xl mx-auto"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-center max-w-2xl mx-auto mb-12"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold tracking-[0.2em] uppercase text-forest-900"
  }, "Quick Comparison"), /*#__PURE__*/React.createElement("h2", {
    className: "font-serif text-3xl sm:text-4xl text-forest-900 font-semibold mt-1"
  }, "Which Discipline Fits You Best?"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs sm:text-sm text-charcoal-700 font-light mt-2"
  }, "Compare our 6 offerings across intensity, commitment, and focus to choose your optimal path.")), /*#__PURE__*/React.createElement("div", {
    className: "overflow-x-auto rounded-3xl border border-sage-200 shadow-sm"
  }, /*#__PURE__*/React.createElement("table", {
    className: "w-full text-left border-collapse text-xs"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", {
    className: "bg-forest-900 text-cream-100 uppercase tracking-wider text-[11px]"
  }, /*#__PURE__*/React.createElement("th", {
    className: "py-4 px-5 font-semibold"
  }, "Discipline"), /*#__PURE__*/React.createElement("th", {
    className: "py-4 px-4 font-semibold"
  }, "Intensity"), /*#__PURE__*/React.createElement("th", {
    className: "py-4 px-4 font-semibold"
  }, "Schedule Days"), /*#__PURE__*/React.createElement("th", {
    className: "py-4 px-4 font-semibold"
  }, "Live Camera Feedback"), /*#__PURE__*/React.createElement("th", {
    className: "py-4 px-4 font-semibold"
  }, "LMS Recordings"), /*#__PURE__*/React.createElement("th", {
    className: "py-4 px-5 font-semibold text-right"
  }, "Quick Action"))), /*#__PURE__*/React.createElement("tbody", {
    className: "divide-y divide-sage-100 font-light text-charcoal-800"
  }, /*#__PURE__*/React.createElement("tr", {
    className: "hover:bg-sage-50 transition"
  }, /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 font-bold text-forest-900"
  }, "Beginner Yoga"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium"
  }, "Gentle (Level 1)")), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, "Mon - Fri (5 days/wk)"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4 text-emerald-700 font-medium"
  }, "\u2713 Real-time Alignment"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, "\u2713 24/7 Access"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 text-right"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setSelectedClass(CLASSES[0]),
    className: "text-forest-900 font-bold hover:underline"
  }, "Details \u2192"))), /*#__PURE__*/React.createElement("tr", {
    className: "hover:bg-sage-50 transition"
  }, /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 font-bold text-forest-900"
  }, "Vinyasa Flow"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-2 py-0.5 rounded bg-sage-100 text-forest-900 border border-sage-200/80 font-medium"
  }, "Moderate (Level 2)")), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, "Mon - Fri (5 days/wk)"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4 text-emerald-700 font-medium"
  }, "\u2713 Flow Monitoring"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, "\u2713 24/7 Access"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 text-right"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setSelectedClass(CLASSES[1]),
    className: "text-forest-900 font-bold hover:underline"
  }, "Details \u2192"))), /*#__PURE__*/React.createElement("tr", {
    className: "hover:bg-sage-50 transition"
  }, /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 font-bold text-forest-900"
  }, "Classical Hatha"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-2 py-0.5 rounded bg-forest-100 text-forest-900 font-medium"
  }, "Steady (Level 1-2)")), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, "Mon - Fri (5 days/wk)"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4 text-emerald-700 font-medium"
  }, "\u2713 Precision Cues"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, "\u2713 24/7 Access"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 text-right"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setSelectedClass(CLASSES[2]),
    className: "text-forest-900 font-bold hover:underline"
  }, "Details \u2192"))), /*#__PURE__*/React.createElement("tr", {
    className: "hover:bg-sage-50 transition"
  }, /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 font-bold text-forest-900"
  }, "Power Yoga"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-2 py-0.5 rounded bg-rose-100 text-rose-900 font-medium"
  }, "High (Level 3)")), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, "Mon - Fri (5 days/wk)"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4 text-emerald-700 font-medium"
  }, "\u2713 Form & Joint Safety"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, "\u2713 24/7 Access"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 text-right"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setSelectedClass(CLASSES[3]),
    className: "text-forest-900 font-bold hover:underline"
  }, "Details \u2192"))), /*#__PURE__*/React.createElement("tr", {
    className: "hover:bg-sage-50 transition bg-sage-50/40"
  }, /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 font-bold text-forest-900 flex items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", null, "Alternative Days"), /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] bg-sage-400 text-forest-950 font-bold px-1.5 py-0.2 rounded"
  }, "NEW")), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-2 py-0.5 rounded bg-blue-100 text-blue-900 font-medium"
  }, "Balanced (Level 1-2)")), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4 font-semibold text-forest-900"
  }, "Flexible 3 Days/Wk"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4 text-emerald-700 font-medium"
  }, "\u2713 Full Live Room"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, "\u2713 24/7 Access"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 text-right"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setSelectedClass(CLASSES[4]),
    className: "text-forest-900 font-bold hover:underline"
  }, "Details \u2192"))), /*#__PURE__*/React.createElement("tr", {
    className: "hover:bg-sage-50 transition bg-purple-50/40"
  }, /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 font-bold text-forest-900 flex items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", null, "Custom 1-on-1"), /*#__PURE__*/React.createElement("span", {
    className: "text-[9px] bg-purple-200 text-purple-900 font-bold px-1.5 py-0.2 rounded"
  }, "VIP")), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "px-2 py-0.5 rounded bg-purple-100 text-purple-900 font-medium"
  }, "Individualized")), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4 font-semibold text-forest-900"
  }, "Bespoke Schedule"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4 text-purple-800 font-bold"
  }, "\u2713 1-on-1 Private Dedicated"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-4"
  }, "\u2713 Custom Vault"), /*#__PURE__*/React.createElement("td", {
    className: "py-4 px-5 text-right"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setSelectedClass(CLASSES[5]),
    className: "text-forest-900 font-bold hover:underline"
  }, "Details \u2192")))))))), /*#__PURE__*/React.createElement("section", {
    className: "py-16 md:py-24 px-6 max-w-4xl mx-auto w-full"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-center mb-12"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold tracking-[0.2em] uppercase text-forest-900"
  }, "Practitioner Queries"), /*#__PURE__*/React.createElement("h2", {
    className: "font-serif text-3xl sm:text-4xl text-forest-900 font-semibold mt-1"
  }, "Frequently Asked Questions"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs sm:text-sm text-charcoal-700 font-light mt-2"
  }, "Everything you need to know about Google Meet sessions, props, scheduling, and guidance.")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, FAQS.map((faq, idx) => {
    const isOpen = openFaqIndex === idx;
    return /*#__PURE__*/React.createElement("div", {
      key: idx,
      className: "border border-sage-200 rounded-2xl bg-white overflow-hidden transition-all duration-200 shadow-2xs"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: () => setOpenFaqIndex(isOpen ? -1 : idx),
      className: "w-full text-left p-5 flex items-center justify-between gap-4 font-serif text-base sm:text-lg font-bold text-forest-900 hover:text-forest-900 transition",
      "aria-expanded": isOpen
    }, /*#__PURE__*/React.createElement("span", null, faq.q), /*#__PURE__*/React.createElement(Icons.ChevronDown, {
      open: isOpen
    })), isOpen && /*#__PURE__*/React.createElement("div", {
      className: "px-5 pb-5 pt-1 text-xs sm:text-sm text-charcoal-700 font-light leading-relaxed border-t border-sage-100"
    }, faq.a));
  })), /*#__PURE__*/React.createElement("div", {
    className: "text-center mt-10 p-6 bg-sage-50 rounded-3xl border border-sage-200"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs sm:text-sm text-charcoal-800 mb-3"
  }, "Have a unique health condition, injury, or schedule conflict?"), /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/916364215251?text=Hi%20Bhuvan%2C%20I%20have%20a%20personal%20health%20question%20before%20joining%20a%20yoga%20class.",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs transition shadow-2xs"
  }, /*#__PURE__*/React.createElement(Icons.WhatsApp, null), /*#__PURE__*/React.createElement("span", null, "Chat Directly with Bhuvan H L")))), /*#__PURE__*/React.createElement("section", {
    className: "forest-gradient-bg text-cream-100 py-16 px-6 relative overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute top-0 right-0 w-80 h-80 rounded-full border border-sage-300/20 pointer-events-none -mr-20 -mt-20"
  }), /*#__PURE__*/React.createElement("div", {
    className: "max-w-5xl mx-auto text-center space-y-6 relative z-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-800/80 border border-sage-400/40 text-sage-400 text-xs font-semibold uppercase tracking-wider"
  }, /*#__PURE__*/React.createElement(Icons.Sparkles, null), /*#__PURE__*/React.createElement("span", null, "Limited Spots per Google Meet Room")), /*#__PURE__*/React.createElement("h2", {
    className: "font-serif text-3xl sm:text-5xl font-semibold tracking-tight"
  }, "Awaken Your Morning With ", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    className: "font-normal text-sage-400"
  }, "Authentic Mysore Classical Yoga")), /*#__PURE__*/React.createElement("p", {
    className: "text-xs sm:text-base text-cream-200 font-light max-w-2xl mx-auto leading-relaxed"
  }, "Experience real-time verbal alignment, deeper breath awareness, and life-changing bodily vitality. Join today and enjoy our active 50% privilege for 2026."), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center justify-center gap-4 pt-2"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setScheduleModalOpen(true),
    className: "px-8 py-3.5 rounded-full bg-sage-500 hover:bg-sage-400 text-forest-950 font-bold text-xs sm:text-sm tracking-wider uppercase transition shadow-lg flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", null, "Enroll in Live Batch"), /*#__PURE__*/React.createElement("span", null, "\u2192")), /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/916364215251?text=Hi%20Bhuvan%2C%20I%20am%20ready%20to%20enroll%20in%20the%20Google%20Meet%20batch.%20Please%20guide%20me.",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "px-8 py-3.5 rounded-full bg-forest-800/90 hover:bg-forest-700 text-cream-100 font-semibold text-xs sm:text-sm border border-sage-300/40 transition flex items-center gap-2"
  }, /*#__PURE__*/React.createElement(Icons.WhatsApp, null), /*#__PURE__*/React.createElement("span", null, "Instant WhatsApp Booking"))))), /*#__PURE__*/React.createElement("footer", {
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
  }, "Terms of Service")))), selectedClass && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/70 backdrop-blur-sm overflow-y-auto"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-white rounded-3xl max-w-2xl w-full border border-sage-300 shadow-2xl overflow-hidden modal-animate my-8 max-h-[90vh] flex flex-col"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative aspect-[16/8] overflow-hidden bg-forest-950"
  }, /*#__PURE__*/React.createElement("img", {
    src: selectedClass.image,
    alt: selectedClass.title,
    className: "w-full h-full object-cover opacity-80",
    onError: e => {
      if (selectedClass.image.startsWith('../')) {
        e.target.src = selectedClass.image.replace('../', '/');
      }
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/40 to-transparent"
  }), /*#__PURE__*/React.createElement("button", {
    onClick: () => setSelectedClass(null),
    className: "absolute top-4 right-4 w-8 h-8 rounded-full bg-forest-900/80 text-cream-100 flex items-center justify-center hover:bg-forest-800 transition"
  }, /*#__PURE__*/React.createElement(Icons.X, null)), /*#__PURE__*/React.createElement("div", {
    className: "absolute bottom-4 left-6 right-6"
  }, /*#__PURE__*/React.createElement("span", {
    className: `text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full border mb-2 inline-block ${selectedClass.badgeColor}`
  }, selectedClass.tag), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-2xl sm:text-3xl font-semibold text-cream-100"
  }, selectedClass.title), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-sage-300 font-medium"
  }, selectedClass.subtitle))), /*#__PURE__*/React.createElement("div", {
    className: "p-6 overflow-y-auto space-y-6 flex-1 text-xs"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 sm:grid-cols-3 gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-sage-50 rounded-2xl border border-sage-200"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-sage-600 block text-[10px] uppercase font-bold"
  }, "Difficulty"), /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900"
  }, selectedClass.level)), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-sage-50 rounded-2xl border border-sage-200"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-sage-600 block text-[10px] uppercase font-bold"
  }, "Duration"), /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900"
  }, selectedClass.duration)), /*#__PURE__*/React.createElement("div", {
    className: "p-3 bg-sage-50 rounded-2xl border border-sage-200 col-span-2 sm:col-span-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-sage-600 block text-[10px] uppercase font-bold"
  }, "Batch Time"), /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900"
  }, selectedClass.schedule))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-base font-bold text-forest-900 uppercase tracking-wide mb-1"
  }, "Course Philosophy & Overview"), /*#__PURE__*/React.createElement("p", {
    className: "text-charcoal-700 leading-relaxed font-light"
  }, selectedClass.description)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-base font-bold text-forest-900 uppercase tracking-wide mb-2"
  }, "Key Highlights & Benefits"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2"
  }, selectedClass.highlights.map((hl, idx) => /*#__PURE__*/React.createElement("div", {
    key: idx,
    className: "flex items-start gap-2.5 text-charcoal-800"
  }, /*#__PURE__*/React.createElement(Icons.Check, null), /*#__PURE__*/React.createElement("span", {
    className: "leading-snug"
  }, hl))))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-base font-bold text-forest-900 uppercase tracking-wide mb-2"
  }, "Curriculum & Weekly Progression"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2.5"
  }, selectedClass.syllabus.map((syl, idx) => /*#__PURE__*/React.createElement("div", {
    key: idx,
    className: "p-3 rounded-2xl bg-cream-100 border border-sage-200"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between mb-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900"
  }, syl.phase, ": ", syl.title)), /*#__PURE__*/React.createElement("p", {
    className: "text-charcoal-700 font-light text-[11px] leading-relaxed"
  }, syl.details))))), /*#__PURE__*/React.createElement("div", {
    className: "p-3.5 bg-sage-50/60 rounded-2xl border border-sage-300/80 flex items-start gap-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-forest-900 text-lg"
  }, "\uD83E\uDDD8"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900 block mb-0.5"
  }, "Required Props & Setup:"), /*#__PURE__*/React.createElement("p", {
    className: "text-charcoal-700 font-light text-[11px]"
  }, selectedClass.propsNeeded, ". We recommend side-angled camera placement for maximum correction fidelity.")))), /*#__PURE__*/React.createElement("div", {
    className: "p-5 bg-sage-50 border-t border-sage-200 flex flex-col sm:flex-row items-center justify-between gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] text-sage-700"
  }, "Questions? Chat with Bhuvan directly for custom batch guidance."), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 w-full sm:w-auto"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      setSelectedClass(null);
      setScheduleModalOpen(true);
    },
    className: "px-4 py-2.5 rounded-full border border-forest-900 text-xs font-semibold text-forest-900 hover:bg-forest-900 hover:text-cream-100 transition"
  }, "View Timings"), /*#__PURE__*/React.createElement("a", {
    href: `https://wa.me/916364215251?text=${encodeURIComponent(selectedClass.whatsappMessage)}`,
    target: "_blank",
    rel: "noopener noreferrer",
    className: "flex-1 sm:flex-none px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs transition flex items-center justify-center gap-2 shadow-2xs"
  }, /*#__PURE__*/React.createElement(Icons.WhatsApp, null), /*#__PURE__*/React.createElement("span", null, "Book on WhatsApp")))))), scheduleModalOpen && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/70 backdrop-blur-sm overflow-y-auto"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-white rounded-3xl max-w-2xl w-full border border-sage-300 shadow-2xl overflow-hidden modal-animate my-8 max-h-[90vh] flex flex-col"
  }, /*#__PURE__*/React.createElement("div", {
    className: "forest-gradient-bg text-cream-100 p-6 relative"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setScheduleModalOpen(false),
    className: "absolute top-4 right-4 w-8 h-8 rounded-full bg-forest-800 text-cream-100 flex items-center justify-center hover:bg-forest-700 transition"
  }, /*#__PURE__*/React.createElement(Icons.X, null)), /*#__PURE__*/React.createElement("span", {
    className: "text-[10px] font-bold uppercase tracking-widest text-sage-400 block mb-1"
  }, "Live Google Meet Batches \u2022 2026 Season"), /*#__PURE__*/React.createElement("h3", {
    className: "font-serif text-2xl sm:text-3xl font-semibold text-cream-100"
  }, "Schedule & Batch Timings"), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-cream-200 font-light mt-1"
  }, "Conducted live from Mysuru with interactive camera feedback & 24/7 video recordings."), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 mt-4"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setScheduleTab("morning"),
    className: `px-4 py-1.5 rounded-full text-xs font-semibold transition ${scheduleTab === "morning" ? "bg-sage-500 text-forest-950" : "bg-forest-800/80 text-cream-200 hover:bg-forest-700"}`
  }, "\uD83C\uDF05 Morning Batch (5:45 AM IST)"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setScheduleTab("evening"),
    className: `px-4 py-1.5 rounded-full text-xs font-semibold transition ${scheduleTab === "evening" ? "bg-sage-500 text-forest-950" : "bg-forest-800/80 text-cream-200 hover:bg-forest-700"}`
  }, "\uD83C\uDF07 Evening Batch (6:00 PM IST)"))), /*#__PURE__*/React.createElement("div", {
    className: "p-6 overflow-y-auto space-y-5 flex-1 text-xs"
  }, scheduleTab === "morning" && /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-cream-100 rounded-2xl border border-sage-300/80"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between mb-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-serif text-lg font-bold text-forest-900"
  }, "Daily Morning Awakening Batch"), /*#__PURE__*/React.createElement("span", {
    className: "px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]"
  }, "Most Popular")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-1.5 text-charcoal-700 font-light"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "\u23F0 Timing:"), " 5:45 AM \u2013 6:45 AM IST (Indian Standard Time)"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "\uD83D\uDDD3\uFE0F Frequency:"), " Monday through Friday (5 Days a Week, 20 Classes/Month)"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "\uD83E\uDDD8 Covered Disciplines:"), " Beginner Yoga, Classical Hatha, Vinyasa Flow & Power Yoga"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "\uD83D\uDCF9 Platform:"), " High-Definition Google Meet with Live Verbal Adjustments"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3.5 bg-sage-50 rounded-2xl border border-sage-200"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900 block mb-1 text-[11px] uppercase tracking-wider"
  }, "\uD83C\uDF10 International Timezone Equivalents (Morning Batch):"), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-charcoal-700 font-light"
  }, /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDFA\uD83C\uDDF8 US East: ", /*#__PURE__*/React.createElement("strong", null, "7:15 PM"), " (Prev Night)"), /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDFA\uD83C\uDDF8 US West: ", /*#__PURE__*/React.createElement("strong", null, "4:15 PM"), " (Prev Night)"), /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDEC\uD83C\uDDE7 UK (GMT): ", /*#__PURE__*/React.createElement("strong", null, "12:15 AM")), /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDE6\uD83C\uDDEA Dubai: ", /*#__PURE__*/React.createElement("strong", null, "4:15 AM")), /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDF8\uD83C\uDDEC Singapore: ", /*#__PURE__*/React.createElement("strong", null, "8:15 AM")), /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDE6\uD83C\uDDFA Sydney: ", /*#__PURE__*/React.createElement("strong", null, "11:15 AM"))))), scheduleTab === "evening" && /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-cream-100 rounded-2xl border border-sage-300/80"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-between mb-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-serif text-lg font-bold text-forest-900"
  }, "Evening Restorative & Alternative Batch"), /*#__PURE__*/React.createElement("span", {
    className: "px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 font-bold text-[10px]"
  }, "Ideal for Working Pros")), /*#__PURE__*/React.createElement("div", {
    className: "space-y-1.5 text-charcoal-700 font-light"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "\u23F0 Timing:"), " 6:00 PM \u2013 7:00 PM IST"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "\uD83D\uDDD3\uFE0F Frequency:"), " Mon / Wed / Fri OR Tue / Thu / Sat (Alternative 3-Day Track)"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "\uD83E\uDDD8 Covered Disciplines:"), " Desk Posture Antidote, Spine Decompression & Guided Yoga Nidra"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "\uD83D\uDCF9 Platform:"), " Google Meet with complete class recording backup"))), /*#__PURE__*/React.createElement("div", {
    className: "p-3.5 bg-sage-50 rounded-2xl border border-sage-200"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-bold text-forest-900 block mb-1 text-[11px] uppercase tracking-wider"
  }, "\uD83C\uDF10 International Timezone Equivalents (Evening Batch):"), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-charcoal-700 font-light"
  }, /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDFA\uD83C\uDDF8 US East: ", /*#__PURE__*/React.createElement("strong", null, "7:30 AM")), /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDFA\uD83C\uDDF8 US West: ", /*#__PURE__*/React.createElement("strong", null, "4:30 AM")), /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDEC\uD83C\uDDE7 UK (GMT): ", /*#__PURE__*/React.createElement("strong", null, "12:30 PM")), /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDE6\uD83C\uDDEA Dubai: ", /*#__PURE__*/React.createElement("strong", null, "4:30 PM")), /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDF8\uD83C\uDDEC Singapore: ", /*#__PURE__*/React.createElement("strong", null, "8:30 PM")), /*#__PURE__*/React.createElement("div", null, "\uD83C\uDDE6\uD83C\uDDFA Sydney: ", /*#__PURE__*/React.createElement("strong", null, "11:30 PM"))))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2"
  }, /*#__PURE__*/React.createElement("h4", {
    className: "font-serif text-sm font-bold uppercase text-forest-900"
  }, "Live Room Etiquette & Camera Setup"), /*#__PURE__*/React.createElement("div", {
    className: "space-y-1.5 text-charcoal-700 font-light"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-start gap-2"
  }, /*#__PURE__*/React.createElement(Icons.Check, null), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "Camera Angle:"), " Position your device 6\u20138 feet away at mat level, capturing your full side profile.")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-start gap-2"
  }, /*#__PURE__*/React.createElement(Icons.Check, null), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "Audio:"), " Microphones are muted during flow sequences to preserve focus, unmuted for opening chant & posture Q&A.")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-start gap-2"
  }, /*#__PURE__*/React.createElement(Icons.Check, null), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "Link Delivery:"), " Private Google Meet link is distributed via the batch's dedicated WhatsApp group 15 minutes before start.")))), /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-forest-900 text-cream-100 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "text-[10px] text-sage-400 uppercase font-bold tracking-wider"
  }, "Active Privilege (50% Off)"), /*#__PURE__*/React.createElement("div", {
    className: "text-xl font-bold font-serif"
  }, "\u20B92,000 / Month ", /*#__PURE__*/React.createElement("span", {
    className: "text-xs text-cream-200 font-light line-through"
  }, "\u20B94,000")), /*#__PURE__*/React.createElement("div", {
    className: "text-[11px] text-cream-200"
  }, "Or \u20B95,000 for full 3-Month Transformation (Save 58%)")), /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/916364215251?text=Hi%20Bhuvan%2C%20I%20want%20to%20enroll%20in%20the%20Google%20Meet%20batch%20and%20claim%20the%20current%20privilege%20rate.",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "px-6 py-2.5 rounded-full bg-sage-500 hover:bg-sage-400 text-forest-950 font-bold text-xs uppercase tracking-wider transition whitespace-nowrap shadow-md"
  }, "Enroll via WhatsApp \u2192"))), /*#__PURE__*/React.createElement("div", {
    className: "p-4 bg-sage-50 border-t border-sage-200 text-center"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setScheduleModalOpen(false),
    className: "text-xs font-semibold text-forest-900 hover:underline"
  }, "Close Window")))), /*#__PURE__*/React.createElement("div", {
    className: "fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://wa.me/916364215251?text=Hi%20Bhuvan%2C%20I%20have%20a%20question%20about%20your%20yoga%20classes.",
    target: "_blank",
    rel: "noopener noreferrer",
    "aria-label": "Direct WhatsApp Assistance with Bhuvan H L",
    className: "bg-emerald-600 hover:bg-emerald-700 text-white p-3.5 rounded-full shadow-xl hover:shadow-2xl transition duration-300 flex items-center gap-2 group hover:scale-105"
  }, /*#__PURE__*/React.createElement(Icons.WhatsApp, null), /*#__PURE__*/React.createElement("span", {
    className: "max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 text-xs font-semibold pr-1"
  }, "Chat with Bhuvan"))));
}

// Mount the Application
const root = ReactDOM.createRoot(document.getElementById("classes-app"));
root.render( /*#__PURE__*/React.createElement(ClassesApp, null));