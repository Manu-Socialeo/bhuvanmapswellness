/**
 * Bhuvan Maps Wellness - Admin Dashboard Data Store & Seed Catalog
 * OrbynAdmin Minimalist Architecture
 */

const SEED_DATA = {
  instructor: {
    name: "Bhuvan H L",
    title: "Lead Yoga Acharya & Super Admin",
    certification: "500-Hour YTTC Certified (Yoga with Srinatha Mysuru)",
    email: "socialeopvtltd@gmail.com",
    phone: "+91 99018 74290",
    location: "Gokulam 3rd Stage, Mysuru, Karnataka 570002, India",
    instagram: "@bhuvan_maps_wellness",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    batchTiming: "5:45 AM - 6:45 AM IST",
    platform: "Google Meet",
    upiId: "bhuvanhl2000-2@okhdfcbank",
    upiIdSecondary: "bhuvanhl2000@okaxis",
    bankName: "Canara Bank",
    accountNumber: "17162010035300",
    ifsc: "CNRB0011716",
    autoVerifyThreshold: 90
  },

  overviewMetrics: {
    totalStudents: 148,
    totalStudentsGrowth: "+18.4%",
    monthlyRevenue: 384000,
    monthlyRevenueGrowth: "+24.2%",
    activeEnrolments: 112,
    activeGrowth: "+12.1%",
    pendingVerifications: 5,
    attendanceRate: 94.2,
    renewalRate: 78.5,
    chartData: {
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug 2026"],
      revenue: [142000, 188000, 230000, 275000, 310000, 342000, 362000, 384000],
      enrolments: [45, 62, 78, 95, 110, 124, 138, 148]
    }
  },

  courses: [
    {
      id: "1-month",
      title: "1-Month Immersion",
      subtitle: "August 2026 Batch",
      price: 2000,
      priceFormatted: "₹2,000",
      priceUsd: 47,
      originalPrice: "₹4,000",
      discount: "50% OFF",
      durationWeeks: 4,
      totalClasses: 20,
      timing: "5:45 AM - 6:45 AM IST (Mon - Fri)",
      platform: "Google Meet",
      capacity: 50,
      enrolled: 38,
      status: "Active",
      description: "Foundation alignment, Surya Namaskar flow, breath synchronization, and morning energy stabilization.",
      features: [
        "20 Live Interactive Google Meet Classes",
        "5:45 AM - 6:45 AM IST Morning Batch",
        "Direct WhatsApp Group inclusion within 48 hrs",
        "Beginner friendly posture adjustments"
      ],
      badge: "Foundation"
    },
    {
      id: "3-month",
      title: "3-Month Transformation",
      subtitle: "August – October 2026",
      price: 5000,
      priceFormatted: "₹5,000",
      priceUsd: 110,
      originalPrice: "₹12,000",
      discount: "SAVE 58%",
      durationWeeks: 12,
      totalClasses: 60,
      timing: "5:45 AM - 6:45 AM IST (Mon - Fri)",
      platform: "Google Meet",
      capacity: 50,
      enrolled: 46,
      status: "Active",
      isPopular: true,
      description: "Comprehensive mobility progression, core stabilizer development, and full access to the LMS Video Vault.",
      features: [
        "60 Interactive Live Morning Classes",
        "Full access to 24/7 LMS Video Replay Vault",
        "Joint mobility & hip opening progression",
        "Yogic routine & sleep hygiene blueprint"
      ],
      badge: "Most Popular"
    },
    {
      id: "6-month",
      title: "6-Month Mastery VIP",
      subtitle: "August 2026 – January 2027",
      price: 8000,
      priceFormatted: "₹8,000",
      priceUsd: 220,
      originalPrice: "₹24,000",
      discount: "SAVE 67%",
      durationWeeks: 24,
      totalClasses: 120,
      timing: "5:45 AM - 6:45 AM IST (Mon - Fri)",
      platform: "Google Meet",
      capacity: 35,
      enrolled: 28,
      status: "Active",
      isBestValue: true,
      description: "Deep Mysore tradition sadhana, advanced Pranayama, Yoga Nidra nervous system restoration, and direct WhatsApp consultations.",
      features: [
        "120 Live Classes (Deep Transformative Sadhana)",
        "Advanced Pranayama & Yoga Nidra healing",
        "Lifetime access to LMS Masterclass Vault",
        "Priority 1-on-1 WhatsApp consultations with Bhuvan"
      ],
      badge: "VIP Sadhana"
    },
    {
      id: "weekend-intensive",
      title: "Weekend Pranayama Intensive",
      subtitle: "Saturday & Sunday Immersion",
      price: 1500,
      priceFormatted: "₹1,500",
      priceUsd: 35,
      originalPrice: "₹3,000",
      discount: "50% OFF",
      durationWeeks: 4,
      totalClasses: 8,
      timing: "7:00 AM - 8:30 AM IST (Sat & Sun)",
      platform: "Google Meet",
      capacity: 30,
      enrolled: 22,
      status: "Active",
      description: "In-depth study of classical breath control (Anulom Vilom, Kapalabhati, Bhastrika, Sheetali) and nadis purification.",
      features: [
        "8 Extended 90-minute live masterclasses",
        "Scientific pranayama mechanics & lung capacity expansion",
        "Guided conscious relaxation & sound vibration"
      ],
      badge: "Special Workshop"
    }
  ],

  students: [
    {
      id: "BMW-STU-101",
      name: "Priya Nair",
      email: "priya.nair@techlead.io",
      whatsapp: "+919845012345",
      age: 32,
      weight: 58,
      gender: "Female",
      city: "Bengaluru",
      experience: "Intermediate",
      goal: "Lower back compression relief & posture realignment after 10hr desk work",
      planId: "6-month",
      planName: "6-Month Mastery VIP",
      amount: 8000,
      utrNumber: "421889012345",
      status: "Active",
      joinDate: "2026-08-01",
      expiryDate: "2027-01-31",
      attendance: 96,
      classesAttended: 19,
      meetAdded: true,
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80",
      notes: "Significant relief in L4-L5 lumbar tension noted after week 2."
    },
    {
      id: "BMW-STU-102",
      name: "Rohit Deshmukh",
      email: "rohit.deshmukh@enterprises.com",
      whatsapp: "+919822019988",
      age: 38,
      weight: 76,
      gender: "Male",
      city: "Pune",
      experience: "Beginner",
      goal: "Insomnia eradication, stress detox, and establishing 5:45 AM dawn rhythm",
      planId: "3-month",
      planName: "3-Month Transformation",
      amount: 5000,
      utrNumber: "421778901234",
      status: "Active",
      joinDate: "2026-08-01",
      expiryDate: "2026-10-31",
      attendance: 90,
      classesAttended: 18,
      meetAdded: true,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
      notes: "Yoga Nidra sessions helped normalize sleep patterns within 14 days."
    },
    {
      id: "BMW-STU-103",
      name: "Sneha Patel",
      email: "sneha.patel@designstudio.in",
      whatsapp: "+919712345678",
      age: 29,
      weight: 64,
      gender: "Female",
      city: "Ahmedabad",
      experience: "Beginner",
      goal: "PCOS management, natural weight balancing, and core strengthening",
      planId: "6-month",
      planName: "6-Month Mastery VIP",
      amount: 8000,
      utrNumber: "421980345678",
      status: "Pending",
      joinDate: "2026-08-05",
      expiryDate: "2027-02-05",
      attendance: 0,
      classesAttended: 0,
      meetAdded: false,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
      notes: "Receipt submitted via YouPI-PG. Awaiting manual confirmation of Bank UTR."
    },
    {
      id: "BMW-STU-104",
      name: "Ananya Sharma",
      email: "ananya.sharma@delhicapital.com",
      whatsapp: "+919811098765",
      age: 26,
      weight: 52,
      gender: "Female",
      city: "New Delhi",
      experience: "Beginner",
      goal: "Morning routine discipline & breathwork to conquer corporate anxiety",
      planId: "1-month",
      planName: "1-Month Immersion",
      amount: 2000,
      utrNumber: "421667890123",
      status: "Active",
      joinDate: "2026-08-01",
      expiryDate: "2026-08-31",
      attendance: 100,
      classesAttended: 20,
      meetAdded: true,
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80",
      notes: "Requested renewal link for the upcoming September 3-Month batch."
    },
    {
      id: "BMW-STU-105",
      name: "Vikram Malhotra",
      email: "vikram.m@financecorp.in",
      whatsapp: "+919920112233",
      age: 44,
      weight: 82,
      gender: "Male",
      city: "Mumbai",
      experience: "Intermediate",
      goal: "Hamstring and hip flexibility, hypertension control, cardiovascular health",
      planId: "3-month",
      planName: "3-Month Transformation",
      amount: 5000,
      utrNumber: "421556789012",
      status: "Active",
      joinDate: "2026-08-02",
      expiryDate: "2026-11-02",
      attendance: 92,
      classesAttended: 17,
      meetAdded: true,
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
      notes: "Blood pressure down by 8 points on resting check."
    },
    {
      id: "BMW-STU-106",
      name: "Arjun Verma",
      email: "arjun.v@cybertech.org",
      whatsapp: "+919849023456",
      age: 31,
      weight: 71,
      gender: "Male",
      city: "Hyderabad",
      experience: "Beginner",
      goal: "Spinal flexibility and neck stiffness release",
      planId: "1-month",
      planName: "1-Month Immersion",
      amount: 2000,
      utrNumber: "422001928374",
      status: "Pending",
      joinDate: "2026-08-05",
      expiryDate: "2026-09-05",
      attendance: 0,
      classesAttended: 0,
      meetAdded: false,
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=120&q=80",
      notes: "PhonePe receipt upload processed via OCR with 92% confidence."
    },
    {
      id: "BMW-STU-107",
      name: "Meera Sundaram",
      email: "meera.sundaram@mysuruarts.in",
      whatsapp: "+919448011223",
      age: 35,
      weight: 56,
      gender: "Female",
      city: "Mysuru",
      experience: "Advanced",
      goal: "Traditional Ashtanga Mysore series alignment & breath control",
      planId: "6-month",
      planName: "6-Month Mastery VIP",
      amount: 8000,
      utrNumber: "421445678901",
      status: "Active",
      joinDate: "2026-08-01",
      expiryDate: "2027-01-31",
      attendance: 98,
      classesAttended: 20,
      meetAdded: true,
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80",
      notes: "Local Mysuru practitioner; exemplary commitment to 5:45 AM sadhana."
    },
    {
      id: "BMW-STU-108",
      name: "David Miller",
      email: "david.miller@nyclabs.io",
      whatsapp: "+14155552671",
      age: 40,
      weight: 85,
      gender: "Male",
      city: "New York, USA",
      experience: "Intermediate",
      goal: "Authentic Indian Mysore yoga training & morning mental clarity",
      planId: "1-month",
      planName: "1-Month Immersion (USD)",
      amount: 3900,
      utrNumber: "STRIPE_PI_99214A",
      status: "Active",
      joinDate: "2026-08-01",
      expiryDate: "2026-08-31",
      attendance: 88,
      classesAttended: 16,
      meetAdded: true,
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80",
      notes: "Practicing live at 8:15 PM EDT corresponding to 5:45 AM IST."
    },
    {
      id: "BMW-STU-109",
      name: "Kavita Iyer",
      email: "kavita.iyer@chennaidental.in",
      whatsapp: "+919840123890",
      age: 39,
      weight: 60,
      gender: "Female",
      city: "Chennai",
      experience: "Intermediate",
      goal: "Thoracic spine extension and shoulder impingement recovery",
      planId: "3-month",
      planName: "3-Month Transformation",
      amount: 5000,
      utrNumber: "421334567890",
      status: "Active",
      joinDate: "2026-08-01",
      expiryDate: "2026-10-31",
      attendance: 94,
      classesAttended: 18,
      meetAdded: true,
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&q=80",
      notes: "Reported complete cessation of shoulder pain during downward dog."
    },
    {
      id: "BMW-STU-110",
      name: "Nikhil Joshi",
      email: "nikhil.j@capitalventures.com",
      whatsapp: "+919988776655",
      age: 34,
      weight: 79,
      gender: "Male",
      city: "Gurugram",
      experience: "Beginner",
      goal: "Fat loss, stamina enhancement, and breath-holding capability",
      planId: "3-month",
      planName: "3-Month Transformation",
      amount: 5000,
      utrNumber: "422119283746",
      status: "Pending",
      joinDate: "2026-08-05",
      expiryDate: "2026-11-05",
      attendance: 0,
      classesAttended: 0,
      meetAdded: false,
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80",
      notes: "YouPI intent initiated on GPay. UTR logged, awaiting admin click."
    },
    {
      id: "BMW-STU-111",
      name: "Sunita Rao",
      email: "sunita.rao@bengalurudoc.org",
      whatsapp: "+919880011224",
      age: 46,
      weight: 67,
      gender: "Female",
      city: "Bengaluru",
      experience: "Beginner",
      goal: "Arthritis joint stiffness management & pranayama healing",
      planId: "1-month",
      planName: "1-Month Immersion",
      amount: 2000,
      utrNumber: "421223456789",
      status: "Active",
      joinDate: "2026-08-02",
      expiryDate: "2026-09-02",
      attendance: 95,
      classesAttended: 19,
      meetAdded: true,
      avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=120&q=80",
      notes: "Requires gentle knee modifications during Virabhadrasana."
    },
    {
      id: "BMW-STU-112",
      name: "Rajesh Gupta",
      email: "rajesh.gupta@consulting.in",
      whatsapp: "+919871122334",
      age: 50,
      weight: 88,
      gender: "Male",
      city: "Noida",
      experience: "Beginner",
      goal: "Metabolic health & blood sugar regulation",
      planId: "3-month",
      planName: "3-Month Transformation",
      amount: 5000,
      utrNumber: "419998877665",
      status: "Expired",
      joinDate: "2026-05-01",
      expiryDate: "2026-07-31",
      attendance: 84,
      classesAttended: 50,
      meetAdded: false,
      avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=120&q=80",
      notes: "Completed May-July batch. Automated renewal sequence sent."
    }
  ],

  videos: [
    {
      id: "VID-001",
      title: "Morning Sun Salutation & Pranayama Awakening",
      category: "daily",
      categoryLabel: "Daily Sadhana",
      duration: "45 mins",
      level: "All Levels",
      tier: "all",
      tierLabel: "All Enrolled",
      batchName: "August 2026 Batch",
      thumbnail: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
      videoUrl: "https://www.youtube.com/embed/v7AYKMP6rOE",
      description: "Full morning awakening sequence focusing on breath synchronization, spine mobility, and Surya Namaskar variations.",
      aiSummary: "Covers 12 rounds of Mysore-style Surya Namaskar A & B, followed by 10 minutes of Kapalabhati and Sheetali pranayama.",
      views: 342,
      addedDate: "2026-08-01"
    },
    {
      id: "VID-002",
      title: "Deep Hatha Hip Opening & Posture Alignment",
      category: "hatha",
      categoryLabel: "Hatha Yoga",
      duration: "55 mins",
      level: "Beginner / Intermediate",
      tier: "3-month+",
      tierLabel: "3-Month & 6-Month",
      batchName: "August 2026 Batch",
      thumbnail: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80",
      videoUrl: "https://www.youtube.com/embed/sTANio_2E0Q",
      description: "Comprehensive release for tight hips, lower back compression, and pelvic balance as practiced in Mysore tradition.",
      aiSummary: "Targeted asanas: Baddha Konasana, Gomukhasana, and deep Eka Pada Rajakapotasana with micro-adjustments.",
      views: 289,
      addedDate: "2026-08-02"
    },
    {
      id: "VID-003",
      title: "Pranayama Masterclass: Anulom Vilom & Bhastrika",
      category: "pranayama",
      categoryLabel: "Vital Breath",
      duration: "35 mins",
      level: "Breathwork",
      tier: "all",
      tierLabel: "All Enrolled",
      batchName: "August 2026 Batch",
      thumbnail: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80",
      videoUrl: "https://www.youtube.com/embed/bLpCHrgS7fU",
      description: "Master classical yogic breathing techniques to balance the ida and pingala nadis, soothing overthinking and stress.",
      aiSummary: "Explains Kumbhaka (breath retention) ratios: 1:4:2 and diaphragmatic expansion mechanics.",
      views: 412,
      addedDate: "2026-08-03"
    },
    {
      id: "VID-004",
      title: "Yoga Nidra: Deep Healing Sleep & Nervous System Reset",
      category: "nidra",
      categoryLabel: "Deep Healing",
      duration: "40 mins",
      level: "Restorative",
      tier: "3-month+",
      tierLabel: "3-Month & 6-Month",
      batchName: "August 2026 Batch",
      thumbnail: "https://images.unsplash.com/photo-1552196563-5523e4324425?auto=format&fit=crop&w=800&q=80",
      videoUrl: "https://www.youtube.com/embed/6iP_M9r7X-E",
      description: "Guided conscious yogic sleep to deeply restore cellular fatigue, reset chronic stress, and heal insomnia.",
      aiSummary: "Systematic rotation of consciousness across 61 marma points inducing theta brainwave synchronization.",
      views: 521,
      addedDate: "2026-08-03"
    },
    {
      id: "VID-005",
      title: "Yogic Routine & Dinacharya for Peak Vitality",
      category: "lifestyle",
      categoryLabel: "Yogic Lifestyle",
      duration: "30 mins",
      level: "Masterclass",
      tier: "6-month",
      tierLabel: "6-Month VIP Only",
      batchName: "August 2026 Batch",
      thumbnail: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=800&q=80",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      description: "Daily habits, water intake protocol, and mind-body alignment for holistic strength and clean glowing skin.",
      aiSummary: "Includes tongue scraping, warm copper-infused water ritual, sun salutation timing, and circadian sleep windows.",
      views: 188,
      addedDate: "2026-08-04"
    },
    {
      id: "VID-006",
      title: "Spinal Decompression & Upper Back Mobilization",
      category: "hatha",
      categoryLabel: "Hatha Yoga",
      duration: "40 mins",
      level: "All Levels",
      tier: "all",
      tierLabel: "All Enrolled",
      batchName: "August 2026 Batch",
      thumbnail: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=800&q=80",
      videoUrl: "https://www.youtube.com/embed/v7AYKMP6rOE",
      description: "Specialized sequences for tech professionals and desk workers combating rounded shoulders and forward head posture.",
      aiSummary: "Features Marjaryasana-Bitilasana dynamics, Bhujangasana variations, and passive heart-openers with blocks.",
      views: 265,
      addedDate: "2026-08-04"
    }
  ],

  payments: [
    {
      id: "TXN-901",
      orderId: "youpi_ord_8821a",
      utrNumber: "421980345678",
      studentName: "Sneha Patel",
      studentEmail: "sneha.patel@designstudio.in",
      studentPhone: "+919712345678",
      planId: "6-month",
      planName: "6-Month Mastery VIP",
      amount: 8000,
      currency: "INR",
      method: "YouPI-PG (PhonePe UPI)",
      payeeVpa: "bhuvanhl2000-2@okhdfcbank",
      date: "2026-08-05 11:24 AM",
      status: "Pending",
      aiVerified: true,
      aiConfidence: 94,
      aiEngine: "Gemini-1.5-Flash OCR",
      screenshotUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=500&q=80"
    },
    {
      id: "TXN-902",
      orderId: "youpi_ord_8822b",
      utrNumber: "422001928374",
      studentName: "Arjun Verma",
      studentEmail: "arjun.v@cybertech.org",
      studentPhone: "+919849023456",
      planId: "1-month",
      planName: "1-Month Immersion",
      amount: 2000,
      currency: "INR",
      method: "YouPI-PG (GPay UPI)",
      payeeVpa: "bhuvanhl2000-2@okhdfcbank",
      date: "2026-08-05 09:15 AM",
      status: "Pending",
      aiVerified: true,
      aiConfidence: 91,
      aiEngine: "Workers AI Vision",
      screenshotUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=500&q=80"
    },
    {
      id: "TXN-903",
      orderId: "youpi_ord_8823c",
      utrNumber: "422119283746",
      studentName: "Nikhil Joshi",
      studentEmail: "nikhil.j@capitalventures.com",
      studentPhone: "+919988776655",
      planId: "3-month",
      planName: "3-Month Transformation",
      amount: 5000,
      currency: "INR",
      method: "YouPI-PG (Paytm UPI)",
      payeeVpa: "bhuvanhl2000-2@okhdfcbank",
      date: "2026-08-05 08:30 AM",
      status: "Pending",
      aiVerified: true,
      aiConfidence: 89,
      aiEngine: "Gemini-1.5-Flash OCR",
      screenshotUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=500&q=80"
    },
    {
      id: "TXN-904",
      orderId: "youpi_ord_8818d",
      utrNumber: "421889012345",
      studentName: "Priya Nair",
      studentEmail: "priya.nair@techlead.io",
      studentPhone: "+919845012345",
      planId: "6-month",
      planName: "6-Month Mastery VIP",
      amount: 8000,
      currency: "INR",
      method: "YouPI-PG (Canara Direct)",
      payeeVpa: "bhuvanhl2000-2@okhdfcbank",
      date: "2026-08-01 02:40 PM",
      status: "Verified",
      aiVerified: true,
      aiConfidence: 99,
      aiEngine: "Gemini-1.5-Flash OCR",
      screenshotUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=500&q=80"
    },
    {
      id: "TXN-905",
      orderId: "youpi_ord_8819e",
      utrNumber: "421778901234",
      studentName: "Rohit Deshmukh",
      studentEmail: "rohit.deshmukh@enterprises.com",
      studentPhone: "+919822019988",
      planId: "3-month",
      planName: "3-Month Transformation",
      amount: 5000,
      currency: "INR",
      method: "YouPI-PG (PhonePe UPI)",
      payeeVpa: "bhuvanhl2000-2@okhdfcbank",
      date: "2026-08-01 10:12 AM",
      status: "Verified",
      aiVerified: true,
      aiConfidence: 98,
      aiEngine: "Gemini-1.5-Flash OCR",
      screenshotUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=500&q=80"
    },
    {
      id: "TXN-906",
      orderId: "youpi_ord_8814f",
      utrNumber: "421667890123",
      studentName: "Ananya Sharma",
      studentEmail: "ananya.sharma@delhicapital.com",
      studentPhone: "+919811098765",
      planId: "1-month",
      planName: "1-Month Immersion",
      amount: 2000,
      currency: "INR",
      method: "YouPI-PG (GPay UPI)",
      payeeVpa: "bhuvanhl2000-2@okhdfcbank",
      date: "2026-08-01 07:05 AM",
      status: "Verified",
      aiVerified: true,
      aiConfidence: 97,
      aiEngine: "Gemini-1.5-Flash OCR",
      screenshotUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=500&q=80"
    },
    {
      id: "TXN-907",
      orderId: "youpi_ord_8812g",
      utrNumber: "421556789012",
      studentName: "Vikram Malhotra",
      studentEmail: "vikram.m@financecorp.in",
      studentPhone: "+919920112233",
      planId: "3-month",
      planName: "3-Month Transformation",
      amount: 5000,
      currency: "INR",
      method: "YouPI-PG (Cred UPI)",
      payeeVpa: "bhuvanhl2000-2@okhdfcbank",
      date: "2026-08-02 04:18 PM",
      status: "Verified",
      aiVerified: true,
      aiConfidence: 99,
      aiEngine: "Gemini-1.5-Flash OCR",
      screenshotUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=500&q=80"
    }
  ],

  invoices: [
    {
      invoiceNo: "BMW-2026-001",
      studentName: "Priya Nair",
      studentEmail: "priya.nair@techlead.io",
      studentPhone: "+91 98450 12345",
      studentAddress: "Indiranagar, Bengaluru, Karnataka, India",
      planName: "6-Month Mastery VIP Program",
      sacCode: "9992 - Yoga & Wellness Training",
      baseAmount: 8000,
      taxAmount: 0,
      totalAmount: 8000,
      currency: "INR",
      status: "Paid",
      utrNumber: "421889012345",
      date: "2026-08-01",
      dueDate: "2026-08-01",
      notes: "0% GST under Educational Yoga Instruction exemption."
    },
    {
      invoiceNo: "BMW-2026-002",
      studentName: "Rohit Deshmukh",
      studentEmail: "rohit.deshmukh@enterprises.com",
      studentPhone: "+91 98220 19988",
      studentAddress: "Kothrud, Pune, Maharashtra, India",
      planName: "3-Month Transformation Program",
      sacCode: "9992 - Yoga & Wellness Training",
      baseAmount: 5000,
      taxAmount: 0,
      totalAmount: 5000,
      currency: "INR",
      status: "Paid",
      utrNumber: "421778901234",
      date: "2026-08-01",
      dueDate: "2026-08-01",
      notes: "Full payment received via YouPI-PG UPI."
    },
    {
      invoiceNo: "BMW-2026-003",
      studentName: "Vikram Malhotra",
      studentEmail: "vikram.m@financecorp.in",
      studentPhone: "+91 99201 12233",
      studentAddress: "Bandra West, Mumbai, Maharashtra, India",
      planName: "3-Month Transformation Program",
      sacCode: "9992 - Yoga & Wellness Training",
      baseAmount: 5000,
      taxAmount: 0,
      totalAmount: 5000,
      currency: "INR",
      status: "Paid",
      utrNumber: "421556789012",
      date: "2026-08-02",
      dueDate: "2026-08-02",
      notes: "Full payment received via YouPI-PG Cred."
    },
    {
      invoiceNo: "BMW-2026-004",
      studentName: "Sneha Patel",
      studentEmail: "sneha.patel@designstudio.in",
      studentPhone: "+91 97123 45678",
      studentAddress: "Bodakdev, Ahmedabad, Gujarat, India",
      planName: "6-Month Mastery VIP Program",
      sacCode: "9992 - Yoga & Wellness Training",
      baseAmount: 8000,
      taxAmount: 0,
      totalAmount: 8000,
      currency: "INR",
      status: "Pending",
      utrNumber: "421980345678",
      date: "2026-08-05",
      dueDate: "2026-08-07",
      notes: "Awaiting final bank receipt settlement."
    },
    {
      invoiceNo: "BMW-2026-005",
      studentName: "Ananya Sharma",
      studentEmail: "ananya.sharma@delhicapital.com",
      studentPhone: "+91 98110 98765",
      studentAddress: "Vasant Vihar, New Delhi, India",
      planName: "1-Month Immersion Program",
      sacCode: "9992 - Yoga & Wellness Training",
      baseAmount: 2000,
      taxAmount: 0,
      totalAmount: 2000,
      currency: "INR",
      status: "Paid",
      utrNumber: "421667890123",
      date: "2026-08-01",
      dueDate: "2026-08-01",
      notes: "August batch onboarding confirmed."
    }
  ],

  bookings: [
    {
      id: "BK-01",
      title: "Daily Morning Sadhana & Pranayama",
      timing: "5:45 AM - 6:45 AM IST",
      recurrence: "Monday to Friday (Daily)",
      platform: "Google Meet",
      meetUrl: "https://meet.google.com/xyz-bhuvan-yoga",
      instructor: "Bhuvan H L",
      capacity: 50,
      enrolled: 42,
      todayAttendance: 39,
      status: "Live Tomorrow at 5:45 AM",
      description: "Classical Mysore dynamic flow, 12 Sun Salutations, breath retention (Kumbhaka) and morning alignment."
    },
    {
      id: "BK-02",
      title: "Saturday Mysore Alignment & Asana Deep-Dive",
      timing: "7:00 AM - 8:30 AM IST",
      recurrence: "Every Saturday",
      platform: "Google Meet",
      meetUrl: "https://meet.google.com/xyz-bhuvan-yoga",
      instructor: "Bhuvan H L",
      capacity: 40,
      enrolled: 31,
      todayAttendance: 28,
      status: "Scheduled",
      description: "Individual posture review, hip and shoulder socket rotation, safe transitions into Sirsasana and Sarvangasana."
    },
    {
      id: "BK-03",
      title: "Sunday Conscious Yoga Nidra Nervous Reset",
      timing: "7:00 AM - 8:15 AM IST",
      recurrence: "Every Sunday",
      platform: "Google Meet",
      meetUrl: "https://meet.google.com/xyz-bhuvan-yoga",
      instructor: "Bhuvan H L",
      capacity: 60,
      enrolled: 48,
      todayAttendance: 45,
      status: "Scheduled",
      description: "Full surrender, theta wave relaxation, breath calming, and nervous system tension release."
    }
  ],

  communications: {
    templates: [
      {
        id: "TPL-01",
        name: "Welcome & WhatsApp Onboarding",
        channel: "WhatsApp",
        subject: "Welcome to Bhuvan Maps Wellness 5:45 AM Batch",
        content: "Namaste {Student_Name}! 🙏\n\nWelcome to Bhuvan Maps Wellness family. Your registration for {Plan_Name} (August Batch) is successfully confirmed!\n\n📅 Morning Batch Time: 5:45 AM – 6:45 AM IST (Mon-Fri)\n🔗 Daily Google Meet Link: https://meet.google.com/xyz-bhuvan-yoga\n\nImportant preparation:\n1. Keep an empty stomach or drink warm water with lemon 20 mins prior.\n2. Set your yoga mat in a quiet, ventilated space.\n3. Keep your camera on for personalized posture adjustments.\n\nYou have been added to our official WhatsApp Sadhana Circle.\n\nWarm regards,\nBhuvan H L\n500-hr YTTC Certified Instructor"
      },
      {
        id: "TPL-02",
        name: "Payment Receipt & UTR Verification",
        channel: "WhatsApp / Email",
        subject: "Payment Verified - YouPI-PG Confirmation",
        content: "Namaste {Student_Name},\n\nWe have verified your payment of ₹{Amount} via YouPI-PG for {Plan_Name}.\n\n🧾 Reference UTR: {UTR_Number}\n📄 Invoice: {Invoice_No}\n✅ Status: Active & Enrolled\n\nYour LMS Video Vault credentials and Google Meet calendar invite have been provisioned.\n\nSee you on the mat tomorrow at 5:45 AM IST!"
      },
      {
        id: "TPL-03",
        name: "Daily Class 60-Minute Reminder",
        channel: "WhatsApp Broadcast",
        subject: "Morning Sadhana Starts in 1 Hour (5:45 AM IST)",
        content: "Good morning Sadhakas! 🌅\n\nOur morning practice begins in 60 minutes at 5:45 AM IST.\n\nToday's Focus: Hip joint opening, breath rhythm, and spinal lengthening.\n\n🔗 Join Meet: https://meet.google.com/xyz-bhuvan-yoga\n\nPlease join 5 minutes early to settle your breath."
      },
      {
        id: "TPL-04",
        name: "Course Expiry & Renewal Notice",
        channel: "WhatsApp / Email",
        subject: "Your Sadhana Cycle is Expiring in 5 Days",
        content: "Namaste {Student_Name},\n\nYour {Plan_Name} reaches completion in 5 days on {Expiry_Date}.\n\nYou have attended {Classes_Count} classes and made tremendous progress in your flexibility and breath stamina!\n\nTo ensure continuous Sadhana without missing a single morning, renew today and lock in your founder discount.\n\n👉 Click to renew: https://bhuvanwellness.com/#pricing"
      }
    ],
    logs: [
      {
        id: "LOG-101",
        date: "2026-08-05 04:45 AM",
        recipient: "August Morning Batch (42 Students)",
        channel: "WhatsApp Broadcast",
        title: "Daily Class 60-Minute Reminder",
        status: "Delivered (100%)"
      },
      {
        id: "LOG-102",
        date: "2026-08-04 06:10 PM",
        recipient: "Sneha Patel",
        channel: "WhatsApp API",
        title: "YouPI-PG Receipt Acknowledgement",
        status: "Delivered (Read)"
      },
      {
        id: "LOG-103",
        date: "2026-08-04 04:45 AM",
        recipient: "August Morning Batch (42 Students)",
        channel: "WhatsApp Broadcast",
        title: "Daily Class 60-Minute Reminder",
        status: "Delivered (100%)"
      },
      {
        id: "LOG-104",
        date: "2026-08-01 03:00 PM",
        recipient: "Priya Nair",
        channel: "Email & WhatsApp",
        title: "Welcome & Onboarding Pack (6-Month VIP)",
        status: "Delivered (Read)"
      }
    ]
  },

  automations: [
    {
      id: "AUTO-01",
      title: "Instant WhatsApp Welcome on Registration",
      category: "Onboarding",
      description: "Sends personalized welcome message, Google Meet link, and preparation instructions via WhatsApp within 60s of form submission.",
      isActive: true,
      executionCount: 148,
      lastTriggered: "2 hours ago"
    },
    {
      id: "AUTO-02",
      title: "AI Screenshot & UTR Verification",
      category: "Payments",
      description: "Scans uploaded UPI receipt screenshots using Gemini Vision / Workers AI, cross-checks UTR with Bank statement, and flags for approval.",
      isActive: true,
      executionCount: 124,
      lastTriggered: "3 hours ago"
    },
    {
      id: "AUTO-03",
      title: "Automated GST/Tax Invoice Generation",
      category: "Billing",
      description: "Generates official Bhuvan Maps Wellness invoice under SAC 9992 with custom PDF download link upon payment verification.",
      isActive: true,
      executionCount: 118,
      lastTriggered: "3 hours ago"
    },
    {
      id: "AUTO-04",
      title: "Google Meet 60-Min Daily Reminder",
      category: "Class Operations",
      description: "Triggers automated WhatsApp reminder at exactly 4:45 AM IST to all active batch students with today's live class link.",
      isActive: true,
      executionCount: 260,
      lastTriggered: "Today at 4:45 AM"
    },
    {
      id: "AUTO-05",
      title: "Course Expiry Renewal Follow-Up",
      category: "Retention",
      description: "Sends an automated renewal nudge with renewal discount code 5 days prior to student subscription expiration.",
      isActive: true,
      executionCount: 42,
      lastTriggered: "Yesterday"
    },
    {
      id: "AUTO-06",
      title: "LMS Video Vault Access Provisioning",
      category: "LMS Access",
      description: "Automatically grants tier permissions (3-Month, 6-Month VIP) to student email upon payment verification.",
      isActive: true,
      executionCount: 112,
      lastTriggered: "3 hours ago"
    }
  ],

  blogs: [
    {
      id: "BLOG-01",
      title: "The Science of 5:45 AM Sadhana: Why Dawn Practice Realigns Your Circadian Rhythm",
      slug: "science-of-545am-sadhana-circadian-rhythm",
      category: "Lifestyle & Sadhana",
      author: "Bhuvan H L",
      date: "2026-08-02",
      status: "Published",
      wordCount: 1240,
      readTime: "6 min read",
      views: 1420,
      featuredImage: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80",
      excerpt: "In classical yogic physiology, the Brahma Muhurta (dawn period) is when atmospheric prana is purest and mental brainwaves naturally oscillate in serene alpha rhythms.",
      content: "## The Biological Power of Brahma Muhurta\n\nPracticing yoga at 5:45 AM IST is not merely an ancient spiritual recommendation—it is rooted deeply in human neurobiology and circadian biology.\n\nWhen you step onto the mat as dawn breaks, cortisol levels are naturally peaking to initiate daytime wakefulness. Coupling this natural hormonal spike with rhythmic Pranayama and dynamic Surya Namaskars prevents sluggish cortisol flatlining.\n\n### Key Benefits Documented in our Mysore Cohort:\n1. **Zero Distraction Zone:** Before digital notifications overwhelm the prefrontal cortex, the mind remains receptive.\n2. **Enhanced Lung Vital Capacity:** Morning air holds peak oxygen saturation.\n3. **Digestive Fire (Jatharagni) Ignition:** Twisting asanas on an empty stomach stimulate bile secretion.",
      seoTitle: "The Science of 5:45 AM Sadhana | Bhuvan Maps Wellness",
      seoDesc: "Discover why dawn yoga at 5:45 AM transforms hormonal balance, circadian rhythm, and mental focus according to Mysore yogic science.",
      keywords: "morning yoga, 5:45 AM sadhana, brahma muhurta, mysore yoga, circadian rhythm"
    },
    {
      id: "BLOG-02",
      title: "Mysore Hatha Yoga: Reversing Lower Back Compression from 10-Hour Desk Work",
      slug: "mysore-hatha-yoga-reversing-lower-back-compression",
      category: "Hatha Yoga",
      author: "Bhuvan H L",
      date: "2026-08-03",
      status: "Published",
      wordCount: 980,
      readTime: "5 min read",
      views: 980,
      featuredImage: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
      excerpt: "Prolonged sitting freezes the iliopsoas muscles, causing the pelvis to tilt anteriorly and compressing L4-L5 lumbar vertebrae. Here is how Mysore Hatha restores space.",
      content: "## Healing the Modern Sitting Epidemic\n\nOver 80% of our software engineers and corporate leaders who join our batches report chronic lower back stiffness.\n\nSitting compresses the spinal discs with nearly 140% more hydrostatic pressure than standing upright. In this article, we outline the exact 3-step decompression protocol taught in our morning sessions.",
      seoTitle: "Relieve Desk-Bound Lower Back Pain with Mysore Hatha Yoga",
      seoDesc: "Learn how Mysore Hatha yoga postures reverse lumbar compression, release the psoas muscle, and realign pelvic posture.",
      keywords: "lower back pain, desk posture, psoas release, hatha yoga mysore, spinal alignment"
    },
    {
      id: "BLOG-03",
      title: "Yoga Nidra: The Biological State of Deep Healing Sleep Explained",
      slug: "yoga-nidra-biological-state-deep-healing-sleep",
      category: "Mental Wellness",
      author: "Bhuvan H L",
      date: "2026-08-04",
      status: "Published",
      wordCount: 1450,
      readTime: "7 min read",
      views: 1850,
      featuredImage: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=800&q=80",
      excerpt: "One 40-minute session of conscious Yoga Nidra is neurologically equivalent to 3 hours of restorative delta sleep, actively reducing systemic inflammation.",
      content: "## The Neurological Architecture of Conscious Sleep\n\nUnlike traditional sleep where consciousness is subdued, Yoga Nidra maintains an unbroken thread of inner witness awareness while the physical body enters metabolic dormancy.\n\nThis triggers the parasympathetic nervous system, drastically lowering resting heart rate and boosting cellular repair.",
      seoTitle: "Yoga Nidra for Insomnia & Nervous System Reset | Bhuvan Maps Wellness",
      seoDesc: "Discover the science of conscious yogic sleep: how 40 minutes of Yoga Nidra repairs chronic burnout and insomnia.",
      keywords: "yoga nidra, conscious sleep, insomnia cure, parasympathetic reset, theta waves"
    },
    {
      id: "BLOG-04",
      title: "Dinacharya: Classical Ayurvedic Morning Protocols for Glowing Skin and Clean Digestion",
      slug: "dinacharya-ayurvedic-morning-protocols-glowing-skin",
      category: "Ayurveda & Nutrition",
      author: "Bhuvan H L",
      date: "2026-08-05",
      status: "Draft",
      wordCount: 890,
      readTime: "4 min read",
      views: 0,
      featuredImage: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=800&q=80",
      excerpt: "Your day begins the night before. Simple ancient rituals like copper water (Tamra Jal), tongue scraping (Jihwa Nirlekhana), and oil swishing promote radiant vitality.",
      content: "## Awakening the Five Senses with Dinacharya\n\nAyurveda teaches that our daily habits either nourish the Ojas (vital immunity) or accumulate Ama (metabolic toxins).",
      seoTitle: "Ayurvedic Dinacharya Morning Rituals | Bhuvan Maps Wellness",
      seoDesc: "Step-by-step Ayurvedic morning protocols for vibrant energy, clear digestion, and radiant skin.",
      keywords: "dinacharya, ayurveda, copper water, glowing skin, holistic health"
    }
  ]
};

// Data Store Manager with LocalStorage Persistence
const STORAGE_KEY = "bmw_admin_store_v4";

export const BMWStore = {
  data: null,

  init() {
    try {
      const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (stored) {
        this.data = JSON.parse(stored);
      } else {
        this.data = JSON.parse(JSON.stringify(SEED_DATA));
        this.save();
      }
    } catch (e) {
      console.warn("Storage access failed, using memory seed:", e);
      this.data = JSON.parse(JSON.stringify(SEED_DATA));
    }
    return this.data;
  },

  save() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      }
    } catch (e) {
      console.error("Failed to persist admin store:", e);
    }
  },

  reset() {
    this.data = JSON.parse(JSON.stringify(SEED_DATA));
    this.save();
    return this.data;
  },

  // Student CRUD
  getStudents() {
    return this.data.students || [];
  },

  addStudent(studentData) {
    const id = "BMW-STU-" + (this.data.students.length + 101);
    const newStudent = {
      id,
      name: studentData.name || "New Sadhaka",
      email: studentData.email || "",
      whatsapp: studentData.whatsapp || "+91",
      age: parseInt(studentData.age) || 28,
      weight: parseFloat(studentData.weight) || 60,
      gender: studentData.gender || "Female",
      city: studentData.city || "Bengaluru",
      experience: studentData.experience || "Beginner",
      goal: studentData.goal || "Spine flexibility & daily sadhana",
      planId: studentData.planId || "3-month",
      planName: studentData.planName || "3-Month Transformation",
      amount: parseInt(studentData.amount) || 5000,
      utrNumber: studentData.utrNumber || ("42" + Math.floor(1000000000 + Math.random() * 9000000000)),
      status: studentData.status || "Active",
      joinDate: new Date().toISOString().slice(0, 10),
      expiryDate: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().slice(0, 10),
      attendance: 100,
      classesAttended: 1,
      meetAdded: studentData.meetAdded ?? true,
      avatar: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random()*1000)}?auto=format&fit=crop&w=120&q=80`,
      notes: studentData.notes || "Added via Admin Dashboard"
    };

    this.data.students.unshift(newStudent);
    this.recalculateOverview();
    this.save();
    return newStudent;
  },

  updateStudent(id, updates) {
    const index = this.data.students.findIndex(s => s.id === id);
    if (index !== -1) {
      this.data.students[index] = { ...this.data.students[index], ...updates };
      this.recalculateOverview();
      this.save();
      return this.data.students[index];
    }
    return null;
  },

  deleteStudent(id) {
    this.data.students = this.data.students.filter(s => s.id !== id);
    this.recalculateOverview();
    this.save();
  },

  // Payment Verification Action
  verifyPayment(transactionId) {
    const txn = this.data.payments.find(p => p.id === transactionId || p.utrNumber === transactionId);
    if (txn) {
      txn.status = "Verified";
      txn.verifiedAt = new Date().toLocaleString();

      // Find matching student by UTR or email/name
      const student = this.data.students.find(s => s.utrNumber === txn.utrNumber || s.email === txn.studentEmail);
      if (student) {
        student.status = "Active";
        student.meetAdded = true;
      }

      // Check if invoice exists or create one
      let invoice = this.data.invoices.find(i => i.utrNumber === txn.utrNumber);
      if (invoice) {
        invoice.status = "Paid";
      }

      this.recalculateOverview();
      this.save();
      return { success: true, txn, student };
    }
    return { success: false, message: "Transaction not found" };
  },

  // Course Management
  updateCourse(courseId, updates) {
    const index = this.data.courses.findIndex(c => c.id === courseId);
    if (index !== -1) {
      this.data.courses[index] = { ...this.data.courses[index], ...updates };
      this.save();
      return this.data.courses[index];
    }
    return null;
  },

  addCourse(courseData) {
    const id = "crs-" + Date.now();
    const newCourse = { id, enrolled: 0, status: "Active", ...courseData };
    this.data.courses.push(newCourse);
    this.save();
    return newCourse;
  },

  // Video LMS Management
  addVideo(videoData) {
    const id = "VID-" + String(this.data.videos.length + 1).padStart(3, "0");
    const newVideo = {
      id,
      views: 0,
      addedDate: new Date().toISOString().slice(0, 10),
      ...videoData
    };
    this.data.videos.unshift(newVideo);
    this.save();
    return newVideo;
  },

  deleteVideo(videoId) {
    this.data.videos = this.data.videos.filter(v => v.id !== videoId);
    this.save();
  },

  // Invoices
  addInvoice(invoiceData) {
    const invoiceNo = "BMW-2026-" + String(this.data.invoices.length + 1).padStart(3, "0");
    const newInvoice = {
      invoiceNo,
      date: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 10),
      sacCode: "9992 - Yoga & Wellness Training",
      ...invoiceData
    };
    this.data.invoices.unshift(newInvoice);
    this.save();
    return newInvoice;
  },

  // Automations
  toggleAutomation(automationId) {
    const auto = this.data.automations.find(a => a.id === automationId);
    if (auto) {
      auto.isActive = !auto.isActive;
      this.save();
      return auto;
    }
    return null;
  },

  // Blog Management
  saveBlog(blogData) {
    if (blogData.id) {
      const idx = this.data.blogs.findIndex(b => b.id === blogData.id);
      if (idx !== -1) {
        this.data.blogs[idx] = { ...this.data.blogs[idx], ...blogData };
        this.save();
        return this.data.blogs[idx];
      }
    }
    const newBlog = {
      id: "BLOG-" + String(this.data.blogs.length + 1).padStart(2, "0"),
      date: new Date().toISOString().slice(0, 10),
      views: 0,
      ...blogData
    };
    this.data.blogs.unshift(newBlog);
    this.save();
    return newBlog;
  },

  deleteBlog(blogId) {
    this.data.blogs = this.data.blogs.filter(b => b.id !== blogId);
    this.save();
  },

  // Metrics Recalculation
  recalculateOverview() {
    const total = this.data.students.length;
    const active = this.data.students.filter(s => s.status === "Active").length;
    const pending = this.data.payments.filter(p => p.status === "Pending").length;
    const monthlyRev = this.data.payments
      .filter(p => p.status === "Verified")
      .reduce((acc, p) => acc + (p.amount || 0), 0) + 120000; // Base historical monthly baseline

    this.data.overviewMetrics.totalStudents = total;
    this.data.overviewMetrics.activeEnrolments = active;
    this.data.overviewMetrics.pendingVerifications = pending;
    this.data.overviewMetrics.monthlyRevenue = monthlyRev;
  },

  // CSV Exporters
  exportStudentsCSV() {
    const headers = ["ID", "Name", "Email", "WhatsApp", "City", "Age", "Plan", "Amount (INR)", "Status", "Joined", "Expiry", "Attendance%"];
    const rows = this.data.students.map(s => [
      s.id,
      `"${s.name}"`,
      s.email,
      s.whatsapp,
      `"${s.city || ''}"`,
      s.age,
      `"${s.planName}"`,
      s.amount,
      s.status,
      s.joinDate,
      s.expiryDate,
      s.attendance
    ]);
    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    return csvContent;
  },

  exportPaymentsCSV() {
    const headers = ["Txn ID", "Order ID", "UTR Number", "Student Name", "Plan", "Amount", "Method", "Date", "Status", "AI Confidence"];
    const rows = this.data.payments.map(p => [
      p.id,
      p.orderId,
      p.utrNumber,
      `"${p.studentName}"`,
      `"${p.planName}"`,
      p.amount,
      `"${p.method}"`,
      `"${p.date}"`,
      p.status,
      `${p.aiConfidence || 0}%`
    ]);
    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    return csvContent;
  }
};

BMWStore.init();
