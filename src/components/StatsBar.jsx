import React from 'react';

export default function StatsBar() {
  return (
    <section className="bg-forest-900 text-white py-14 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 text-center divide-y lg:divide-y-0 lg:divide-x divide-forest-800">
        
        <div className="pt-4 lg:pt-0">
          <span className="font-serif text-4xl sm:text-5xl font-light text-[#EAF1E9] block">8+</span>
          <span className="text-xs sm:text-sm text-sage-300 uppercase tracking-widest mt-2 block font-medium">
            Years of Experience
          </span>
        </div>

        <div className="pt-4 lg:pt-0">
          <span className="font-serif text-4xl sm:text-5xl font-light text-[#EAF1E9] block">1,000+</span>
          <span className="text-xs sm:text-sm text-sage-300 uppercase tracking-widest mt-2 block font-medium">
            Practitioners Guided
          </span>
        </div>

        <div className="pt-4 lg:pt-0">
          <span className="font-serif text-4xl sm:text-5xl font-light text-[#EAF1E9] block">500 hrs</span>
          <span className="text-xs sm:text-sm text-sage-300 uppercase tracking-widest mt-2 block font-medium">
            YTTC Srinatha Mysuru
          </span>
        </div>

        <div className="pt-4 lg:pt-0">
          <span className="font-serif text-4xl sm:text-5xl font-light text-[#EAF1E9] block">20+</span>
          <span className="text-xs sm:text-sm text-sage-300 uppercase tracking-widest mt-2 block font-medium">
            Classes Monthly (Mon-Fri)
          </span>
        </div>

      </div>
    </section>
  );
}

