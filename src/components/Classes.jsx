import React from 'react';
import { CLASSES_DATA } from '../data/wellnessData.js';

export default function Classes({ onOpenRegister }) {
  return (
    <section id="classes" className="py-20 md:py-28 px-6 max-w-7xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold tracking-[0.2em] text-sage-600 uppercase">
          <span className="w-5 h-[1.5px] bg-sage-500 inline-block"></span>
          <span>Classes</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl uppercase text-forest-900 tracking-tight">
          Explore Our Yoga <br />
          <span className="italic font-normal">Classes For Every Level</span>
        </h2>
        <p className="text-sm sm:text-base text-sage-700 font-light">
          At Bhuvan Maps Wellness, we offer classes for all levels. Whether you are beginner or intermediate, our live Google Meet sessions help you build strength, flexibility, and inner calm.
        </p>
      </div>

      {/* 4 Arched Class Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {CLASSES_DATA.map((item, idx) => (
          <div 
            key={item.id} 
            className="bg-white arch-frame-sm p-4 border border-sage-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between group"
          >
            <div>
              <div className="arch-frame-sm overflow-hidden aspect-[4/4.5] bg-sage-100 mb-4">
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-sage-600 block mb-1">
                {item.tag}
              </span>
              <h3 className="font-serif text-lg font-bold uppercase text-forest-900 mb-2">
                {item.title}
              </h3>
              <p className="text-xs text-sage-700 leading-relaxed font-light mb-4">
                {item.description}
              </p>
            </div>
            <button 
              onClick={() => onOpenRegister(idx % 2 === 0 ? '1-month' : '3-month')}
              className="w-full py-2.5 rounded-full border border-sage-300 text-xs font-semibold text-forest-900 hover:bg-sage-50 transition"
            >
              Join Class Slot &rarr;
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

