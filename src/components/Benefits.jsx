import React from 'react';
import { BENEFITS_DATA } from '../data/wellnessData.js';

export default function Benefits({ onOpenRegister }) {
  const leftBenefits = BENEFITS_DATA.slice(0, 3);
  const rightBenefits = BENEFITS_DATA.slice(3, 6);

  return (
    <section id="benefits" className="py-20 bg-sage-100/50 border-y border-sage-200/60 px-6">
      <div className="max-w-7xl mx-auto">
        
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold tracking-[0.2em] text-sage-600 uppercase">
            <span className="w-5 h-[1.5px] bg-sage-500 inline-block"></span>
            <span>Benefits of Yoga</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl uppercase text-forest-900 tracking-tight">
            Transform Your <br />
            <span className="italic font-normal">Life With Yoga</span>
          </h2>
          <p className="text-sm sm:text-base text-sage-700 font-light">
            Experience flexibility, strength, and inner peace with every practice. What we support healing for:
          </p>
        </div>

        {/* 3-Column Symmetrical Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          
          {/* Left Column */}
          <div className="lg:col-span-4 space-y-8">
            {leftBenefits.map(item => (
              <div key={item.id} className="flex items-start gap-4 text-left">
                <div className="w-12 h-12 rounded-full bg-white border border-sage-200 flex-shrink-0 flex items-center justify-center text-sage-600 shadow-sm">
                  <i data-lucide={item.icon} className="w-5 h-5"></i>
                </div>
                <div>
                  <h4 className="font-serif text-base font-bold uppercase tracking-wider text-forest-900">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-sage-700 font-light mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Center Column: Arched Yogi Image */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center">
            <div className="arch-frame overflow-hidden w-full max-w-[280px] aspect-[3/4.2] border-4 border-white shadow-xl bg-sage-200">
              <img 
                src="https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=700&q=80" 
                alt="Transformative Yogic Practice" 
                className="w-full h-full object-cover"
              />
            </div>
            <button 
              onClick={() => onOpenRegister('3-month')}
              className="mt-6 bg-sage-500 hover:bg-sage-600 text-white font-medium text-xs px-6 py-2.5 rounded-full transition shadow-sm"
            >
              Discover More Benefits &rarr;
            </button>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-4 space-y-8">
            {rightBenefits.map(item => (
              <div key={item.id} className="flex items-start gap-4 text-left">
                <div className="w-12 h-12 rounded-full bg-white border border-sage-200 flex-shrink-0 flex items-center justify-center text-sage-600 shadow-sm">
                  <i data-lucide={item.icon} className="w-5 h-5"></i>
                </div>
                <div>
                  <h4 className="font-serif text-base font-bold uppercase tracking-wider text-forest-900">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-sage-700 font-light mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}

