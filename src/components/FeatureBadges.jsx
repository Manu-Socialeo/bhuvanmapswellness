import React from 'react';

/**
 * Bhuvan Maps Wellness — Pure Vector Feature Badges Component
 * Reusable React component for the 3 About Us feature badges:
 * 1. Experienced Instructors (3 stars above silhouette with collar & tie)
 * 2. Inclusive Community (Clockwise circular orbit arrows with 4 figures)
 * 3. Holistic Approach (Pointed lotus leaf with blooming petals cradled by hand)
 */
export default function FeatureBadges() {
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 md:gap-4 pt-3">
      
      {/* Badge 1: EXPERIENCED INSTRUCTORS */}
      <div className="group bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 md:p-4 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md flex flex-col items-center justify-between aspect-[1/1.12] sm:aspect-[1/1.08] relative border border-[#E2ECE5] overflow-hidden select-none">
        {/* Arch Background: Sits in lower 62% with rounded dome top */}
        <div className="absolute inset-x-2.5 sm:inset-x-3.5 bottom-2.5 sm:bottom-3.5 top-[70px] sm:top-[82px] md:top-[92px] bg-[#EEF3EF] rounded-t-full rounded-b-xl sm:rounded-b-2xl z-0 transition duration-300 group-hover:bg-[#E5EFE8]"></div>

        {/* Top Circle Badge with Crisp White Ring */}
        <div className="relative z-10 mt-1 sm:mt-1.5">
          <div className="w-[72px] h-[72px] sm:w-24 sm:h-24 md:w-[104px] md:h-[104px] rounded-full bg-[#C2DDD0] flex items-center justify-center ring-[4px] sm:ring-[5px] ring-white group-hover:scale-105 transition-transform duration-300">
            <svg className="w-[48px] h-[48px] sm:w-[64px] sm:h-[64px] md:w-[70px] md:h-[70px] text-[#284936]" viewBox="0 0 60 60" fill="none">
              {/* 3 Stars above head */}
              <polygon points="30,7 31.4,10.6 35.3,10.7 32.1,13 33.3,16.8 30,14.4 26.7,16.8 27.9,13 24.7,10.7 28.6,10.6" fill="#284936" />
              <polygon points="19,13 20,15.8 23,15.9 20.6,17.7 21.5,20.6 19,18.8 16.5,20.6 17.4,17.7 15,15.9 18,15.8" fill="#284936" />
              <polygon points="41,13 42,15.8 45,15.9 42.6,17.7 43.5,20.6 41,18.8 38.5,20.6 39.4,17.7 37,15.9 40,15.8" fill="#284936" />
              {/* Instructor Head & Hair */}
              <circle cx="30" cy="26" r="6" fill="#284936" />
              <path d="M24 24 C24 20.5 26.5 18 30 18 C33.5 18 36 20.5 36 24 C34 22 32 22 30 23 C27 24 25 23.5 24 24 Z" fill="#1B3624" />
              {/* Neck */}
              <rect x="28.5" y="31.2" width="3" height="3.8" fill="#284936" />
              {/* Instructor Torso & Shoulders */}
              <path d="M17 46 C17 38.5 21 35 30 35 C39 35 43 38.5 43 46 Z" fill="#284936" />
              {/* Collar V-Neck Cutout */}
              <polygon points="30,36 26,42 28,42.5 30,39 32,42.5 34,42" fill="#C2DDD0" />
              {/* Tie */}
              <polygon points="30,39.5 31.2,41 30,42.2 28.8,41" fill="#284936" />
              <polygon points="29.4,42.2 30.6,42.2 31.2,46 28.8,46" fill="#284936" />
            </svg>
          </div>
        </div>

        {/* Typography in Lower Half of Arch */}
        <div className="relative z-10 w-full text-center flex-1 flex flex-col items-center justify-center pt-2 sm:pt-3 pb-2 sm:pb-3 px-0.5 sm:px-1">
          <h3 className="badge-card-title text-[12px] sm:text-[15px] md:text-[17px] lg:text-[18px]">
            Experienced<br/>Instructors
          </h3>
        </div>
      </div>

      {/* Badge 2: INCLUSIVE COMMUNITY */}
      <div className="group bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 md:p-4 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md flex flex-col items-center justify-between aspect-[1/1.12] sm:aspect-[1/1.08] relative border border-[#E2ECE5] overflow-hidden select-none">
        {/* Arch Background */}
        <div className="absolute inset-x-2.5 sm:inset-x-3.5 bottom-2.5 sm:bottom-3.5 top-[70px] sm:top-[82px] md:top-[92px] bg-[#EEF3EF] rounded-t-full rounded-b-xl sm:rounded-b-2xl z-0 transition duration-300 group-hover:bg-[#E5EFE8]"></div>

        {/* Top Circle Badge with Crisp White Ring */}
        <div className="relative z-10 mt-1 sm:mt-1.5">
          <div className="w-[72px] h-[72px] sm:w-24 sm:h-24 md:w-[104px] md:h-[104px] rounded-full bg-[#C2DDD0] flex items-center justify-center ring-[4px] sm:ring-[5px] ring-white group-hover:scale-105 transition-transform duration-300">
            <svg className="w-[48px] h-[48px] sm:w-[64px] sm:h-[64px] md:w-[70px] md:h-[70px] text-[#284936]" viewBox="0 0 60 60" fill="none">
              {/* Circular Orbit Arrows */}
              <path d="M 14 26 A 19 19 0 0 1 45 16" stroke="#284936" strokeWidth="2.2" strokeLinecap="round" />
              <polygon points="43.5,12 49,17.5 42,19.5" fill="#284936" />
              <path d="M 46 34 A 19 19 0 0 1 15 44" stroke="#284936" strokeWidth="2.2" strokeLinecap="round" />
              <polygon points="16.5,48 11,42.5 18,40.5" fill="#284936" />

              {/* Back Row: 2 Figures */}
              <circle cx="24" cy="20.5" r="3.4" fill="#284936" />
              <path d="M19 28.5 C19 25.5 21 24 24 24 C27 24 29 25.5 29 28.5 Z" fill="#284936" />
              <circle cx="36" cy="20.5" r="3.4" fill="#284936" />
              <path d="M31 28.5 C31 25.5 33 24 36 24 C39 24 41 25.5 41 28.5 Z" fill="#284936" />

              {/* Front Row: 2 Figures with Ring Cutout */}
              <circle cx="24" cy="30.5" r="3.7" fill="#284936" />
              <path d="M18 41.5 C18 36.5 20.5 34.5 24 34.5 C27.5 34.5 30 36.5 30 41.5 Z" fill="#284936" />
              <circle cx="36" cy="30.5" r="3.7" fill="#284936" />
              <path d="M30 41.5 C30 36.5 32.5 34.5 36 34.5 C39.5 34.5 42 36.5 42 41.5 Z" fill="#284936" />
            </svg>
          </div>
        </div>

        {/* Typography in Lower Half of Arch */}
        <div className="relative z-10 w-full text-center flex-1 flex flex-col items-center justify-center pt-2 sm:pt-3 pb-2 sm:pb-3 px-0.5 sm:px-1">
          <h3 className="badge-card-title text-[12px] sm:text-[15px] md:text-[17px] lg:text-[18px]">
            Inclusive<br/>Community
          </h3>
        </div>
      </div>

      {/* Badge 3: HOLISTIC APPROACH */}
      <div className="group bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 md:p-4 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md flex flex-col items-center justify-between aspect-[1/1.12] sm:aspect-[1/1.08] relative border border-[#E2ECE5] overflow-hidden select-none">
        {/* Arch Background */}
        <div className="absolute inset-x-2.5 sm:inset-x-3.5 bottom-2.5 sm:bottom-3.5 top-[70px] sm:top-[82px] md:top-[92px] bg-[#EEF3EF] rounded-t-full rounded-b-xl sm:rounded-b-2xl z-0 transition duration-300 group-hover:bg-[#E5EFE8]"></div>

        {/* Top Circle Badge with Crisp White Ring */}
        <div className="relative z-10 mt-1 sm:mt-1.5">
          <div className="w-[72px] h-[72px] sm:w-24 sm:h-24 md:w-[104px] md:h-[104px] rounded-full bg-[#C2DDD0] flex items-center justify-center ring-[4px] sm:ring-[5px] ring-white group-hover:scale-105 transition-transform duration-300">
            <svg className="w-[48px] h-[48px] sm:w-[64px] sm:h-[64px] md:w-[70px] md:h-[70px] text-[#284936]" viewBox="0 0 60 60" fill="none">
              {/* Teardrop / Leaf Outline with Lotus inside */}
              <g transform="rotate(-2 34 25)">
                {/* Leaf Outline */}
                <path d="M 34 11 C 41 17.5 45 24 43 30 C 41.5 33.8 38 36.5 34 36.5 C 30 36.5 26.5 33.8 25 30 C 23 24 27 17.5 34 11 Z" 
                      stroke="#284936" strokeWidth="2.4" strokeLinejoin="round" />
                {/* Stem to bottom-right */}
                <line x1="39" y1="33" x2="45" y2="39" stroke="#284936" strokeWidth="2.8" strokeLinecap="round" />
                {/* Center Petal */}
                <path d="M34 18 C32.8 21 32.8 24.5 34 26.8 C35.2 24.5 35.2 21 34 18 Z" fill="#284936" />
                {/* Left Petal */}
                <path d="M34 26.8 C31.2 25.5 28.8 22.8 29.6 19.8 C31.8 21.2 33.2 23.8 34 26.8 Z" fill="#284936" />
                {/* Right Petal */}
                <path d="M34 26.8 C36.8 25.5 39.2 22.8 38.4 19.8 C36.2 21.2 34.8 23.8 34 26.8 Z" fill="#284936" />
                {/* Lower Flanking Petals */}
                <path d="M34 26.8 C29.5 27.2 27 25.5 27.6 23 C29.8 24.2 32.2 25.6 34 26.8 Z" fill="#284936" />
                <path d="M34 26.8 C38.5 27.2 41 25.5 40.4 23 C38.2 24.2 35.8 25.6 34 26.8 Z" fill="#284936" />
                {/* Lotus Base */}
                <line x1="34" y1="26.8" x2="34" y2="36.5" stroke="#284936" strokeWidth="1.8" />
              </g>

              {/* Hand Supporting from Below */}
              {/* Wrist / Cuff */}
              <rect x="15" y="35" width="4.5" height="10" rx="1.2" fill="#284936" />
              {/* Palm & Fingers Cradling */}
              <path d="M21 38.5 C23 38.5 24.5 36.2 28 36.2 C31 36.2 32 37.8 35.5 38.2 C39 38.6 43 38.6 45.5 36.2 C46.5 35.2 48 36.2 47 37.8 C45 41 41.5 44 35.5 44.5 L21 44.5 Z" fill="#284936" />
            </svg>
          </div>
        </div>

        {/* Typography in Lower Half of Arch */}
        <div className="relative z-10 w-full text-center flex-1 flex flex-col items-center justify-center pt-2 sm:pt-3 pb-2 sm:pb-3 px-0.5 sm:px-1">
          <h3 className="badge-card-title text-[12px] sm:text-[15px] md:text-[17px] lg:text-[18px]">
            Holistic<br/>Approach
          </h3>
        </div>
      </div>

    </div>
  );
}

