/**
 * Bhuvan Maps Wellness - Core Data Models
 * Certified 500-hour YTTC Yoga Instructor (Yoga with Srinatha Mysuru)
 */

export const INSTRUCTOR_INFO = {
  name: "Bhuvan H L",
  handle: "@bhuvan_maps_wellness",
  instagramUrl: "https://www.instagram.com/bhuvan_maps_wellness",
  email: "socialeopvtltd@gmail.com",
  phone: "+91 99018 74290",
  whatsappUrl: "https://wa.me/919901874290",
  certification: "500 Hours YTTC Certified (Yoga with Srinatha Mysuru)",
  experienceYears: "2 Plus Years in Sports & Fitness",
  location: "Gokulam 3rd Stage, Mysuru, Karnataka, India",
  batchTiming: "5:45 AM - 6:45 AM IST (Morning Batch)",
  classFrequency: "5 Days a Week (Monday â€“ Friday), 20 Classes/Month",
  platform: "Google Meet",
  ageGroup: "12 - 60 Years",
  payment: {
    upiId: "bhuvanhl2000@okaxis",
    accountHolder: "BHUVAN H L",
    accountNumber: "17162010035300",
    bankName: "Canara Bank",
    ifsc: "CNRB0011716"
  }
};

export const PRICING_PLANS = {
  INR: {
    '1-month': {
      id: '1-month',
      label: '1 MONTH',
      duration: 'August 2026 Batch',
      price: 'â‚¹2,000',
      priceNumber: 2000,
      originalPrice: 'â‚¹4,000',
      discount: '50% OFF',
      classesCount: '20 Classes',
      features: [
        '5:45 AM - 6:45 AM IST Morning Batch',
        '5 Days a Week (Monday to Friday)',
        '20 Live Interactive Google Meet Classes',
        'Direct WhatsApp Group addition within 48 hrs'
      ]
    },
    '3-month': {
      id: '3-month',
      label: '3 MONTHS',
      duration: 'August â€“ October',
      price: 'â‚¹5,000',
      priceNumber: 5000,
      originalPrice: 'â‚¹12,000',
      discount: 'SAVE 58%',
      popular: true,
      classesCount: '60 Classes',
      features: [
        '60 Live Classes across 3 full months',
        'Posture correction & joint mobility progression',
        'Weight management & yogic routine guidance',
        'Access to LMS Class Recordings Vault'
      ]
    },
    '6-month': {
      id: '6-month',
      label: '6 MONTHS',
      duration: 'August â€“ January',
      price: 'â‚¹8,000',
      priceNumber: 8000,
      originalPrice: 'â‚¹24,000',
      discount: 'SAVE 67%',
      bestValue: true,
      classesCount: '120 Classes',
      features: [
        '120 Live Classes (Deep Transformative Sadhana)',
        'Full mastery in Pranayama & Yoga Nidra healing',
        'Personalized daily routine & sleep hygiene blueprint',
        'Priority WhatsApp consultation with Bhuvan'
      ]
    }
  },
  USD: {
    '1-month': {
      id: '1-month',
      label: '1 MONTH',
      duration: 'June 2026 Batch',
      price: '$47 USD',
      priceNumber: 47,
      originalPrice: '$94 USD',
      discount: '50% OFF',
      classesCount: '20 Classes',
      features: [
        'Live Morning Sessions on Google Meet',
        '5 Days a Week (Mon-Fri)',
        '20 Live Interactive Classes',
        'International community onboarding in 48 hrs'
      ]
    },
    '3-month': {
      id: '3-month',
      label: '3 MONTHS',
      duration: 'June â€“ August',
      price: '$110 USD',
      priceNumber: 110,
      originalPrice: '$220 USD',
      discount: 'SAVE 50%',
      popular: true,
      classesCount: '60 Classes',
      features: [
        '60 Interactive Live Classes',
        'Posture review & breathwork sequencing',
        'Yogic lifestyle coaching',
        'Subscriber LMS Video Replay Access'
      ]
    },
    '6-month': {
      id: '6-month',
      label: '6 MONTHS',
      duration: 'June â€“ November',
      price: '$220 USD',
      priceNumber: 220,
      originalPrice: '$440 USD',
      discount: 'SAVE 50%',
      bestValue: true,
      classesCount: '120 Classes',
      features: [
        '120 Live Classes (Comprehensive Mastery)',
        'Full Pranayama & Yoga Nidra Restorative healing',
        'Lifestyle & sleep restoration protocol',
        'Direct instructor check-ins via WhatsApp'
      ]
    }
  }
};

export const CLASSES_DATA = [
  {
    id: 'hatha',
    tag: 'FOUNDATION',
    title: 'Beginner Hatha Yoga',
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=500&q=80',
    description: 'Postural alignment, restorative asanas, joint mobility, and establishing breath awareness for newcomers.'
  },
  {
    id: 'vinyasa',
    tag: 'DYNAMICS',
    title: 'Vinyasa & Ashtanga',
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=500&q=80',
    description: 'Dynamic breath-synchronized sequences building internal heat, core strength, stamina, and graceful agility.'
  },
  {
    id: 'pranayama',
    tag: 'VITAL BREATH',
    title: 'Pranayama & Breathwork',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=500&q=80',
    description: 'Ancient Mysore techniques (Anulom Vilom, Kapalabhati, Bhastrika) to purify nadis and soothe anxiety.'
  },
  {
    id: 'nidra',
    tag: 'DEEP HEALING',
    title: 'Yoga Nidra & Meditation',
    image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=500&q=80',
    description: 'Conscious yogic sleep to eliminate insomnia, dissolve overthinking, and release deep emotional stiffness.'
  }
];

export const BENEFITS_DATA = [
  {
    id: 'flexibility',
    icon: 'move',
    title: 'Enhance Flexibility',
    description: 'Improve range of motion, release physical stiffness, and correct spinal alignment.'
  },
  {
    id: 'strength',
    icon: 'shield-check',
    title: 'Build Strength',
    description: 'Strengthen core stabilizers, sculpt lean functional muscle, and support healthy weight.'
  },
  {
    id: 'stress',
    icon: 'heart',
    title: 'Reduce Stress',
    description: 'Release chronic anxiety, mental exhaustion, racing thoughts, and nervous tension.'
  },
  {
    id: 'energy',
    icon: 'zap',
    title: 'Boost Energy',
    description: 'Awaken natural cellular vitality from 5:45 AM onward, eliminating mid-day fatigue.'
  },
  {
    id: 'focus',
    icon: 'target',
    title: 'Improve Focus',
    description: 'Refine mental clarity, presence, and calm concentration through focused breath.'
  },
  {
    id: 'sleep',
    icon: 'sun',
    title: 'Deep Sleep & Healing',
    description: 'Alleviate sleep disturbances, support skin & hair health, and foster daily vitality.'
  }
];

export const TESTIMONIALS_DATA = [
  {
    id: 1,
    name: 'Priya Nair',
    role: '6-Month Practitioner â€¢ Software Lead',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
    quote: "Bhuvan's 5:45 AM batch has completely transformed my daily routine. The combination of Pranayama and traditional Hatha posture alignment relieved my 4-year lower back stiffness within just 6 weeks!"
  },
  {
    id: 2,
    name: 'Rohit Deshmukh',
    role: '3-Month Practitioner â€¢ Entrepreneur',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    quote: "The authenticity that Bhuvan brings from Yoga with Srinatha Mysuru is rare. His focus on breathwork and conscious surrender during Yoga Nidra healed my persistent insomnia."
  }
];

export const INITIAL_LMS_VIDEOS = [
  {
    id: 1,
    title: "Morning Sun Salutation & Pranayama Awakening",
    category: "daily",
    duration: "45 mins",
    level: "All Levels",
    date: "August 2026 Batch",
    thumbnail: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
    videoUrl: "",
    description: "Full morning awakening sequence focusing on breath synchronization, spine mobility, and Surya Namaskar variations."
  },
  {
    id: 2,
    title: "Deep Hatha Hip Opening & Posture Alignment",
    category: "hatha",
    duration: "55 mins",
    level: "Beginner / Intermediate",
    date: "August 2026 Batch",
    thumbnail: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80",
    videoUrl: "",
    description: "Comprehensive release for tight hips, lower back compression, and pelvic balance as practiced in Mysore tradition."
  },
  {
    id: 3,
    title: "Pranayama Masterclass: Anulom Vilom & Bhastrika",
    category: "pranayama",
    duration: "35 mins",
    level: "Breathwork",
    date: "August 2026 Batch",
    thumbnail: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80",
    videoUrl: "",
    description: "Master classical yogic breathing techniques to balance the ida and pingala nadis, soothing overthinking and stress."
  },
  {
    id: 4,
    title: "Yoga Nidra: Deep Healing Sleep & Nervous System Reset",
    category: "nidra",
    duration: "40 mins",
    level: "Restorative",
    date: "August 2026 Batch",
    thumbnail: "https://images.unsplash.com/photo-1552196563-5523e4324425?auto=format&fit=crop&w=800&q=80",
    videoUrl: "",
    description: "Guided conscious yogic sleep to deeply restore cellular fatigue, reset chronic stress, and heal insomnia."
  },
  {
    id: 5,
    title: "Yogic Routine & Dinacharya for Peak Vitality",
    category: "lifestyle",
    duration: "30 mins",
    level: "Masterclass",
    date: "August 2026 Batch",
    thumbnail: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=800&q=80",
    videoUrl: "",
    description: "Daily habits, water intake protocol, and mind-body alignment for holistic strength and clean glowing skin."
  }
];

