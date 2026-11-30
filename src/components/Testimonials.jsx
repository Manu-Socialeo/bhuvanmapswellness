import React from 'react';
import { TESTIMONIALS_DATA } from '../data/wellnessData.js';

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-20 bg-sage-100/40 border-t border-sage-200/60 px-6">
      <div className="max-w-7xl mx-auto">
        
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold tracking-[0.2em] text-sage-600 uppercase">
            <span className="w-5 h-[1.5px] bg-sage-500 inline-block"></span>
            <span>Testimonial</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl uppercase text-forest-900 tracking-tight">
            What Our <br />
            <span className="italic font-normal">Clients Are Saying</span>
          </h2>
        </div>

        {/* 2 Arched Testimonial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {TESTIMONIALS_DATA.map(t => (
            <div key={t.id} className="bg-white arch-frame-sm p-8 border border-sage-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="text-amber-500 text-sm mb-4">★★★★★</div>
                <p className="text-sm sm:text-base text-forest-900 font-serif italic leading-relaxed">
                  "{t.quote}"
                </p>
              </div>
              <div className="flex items-center gap-3 pt-6 border-t border-sage-100 mt-6">
                <img className="w-11 h-11 rounded-full object-cover" src={t.avatar} alt={t.name} />
                <div>
                  <h4 className="text-xs uppercase font-serif font-bold text-forest-900 tracking-wider">{t.name}</h4>
                  <p className="text-[11px] text-sage-600">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

