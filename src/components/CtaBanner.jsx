import React from 'react';

export default function CtaBanner({ onOpenRegister }) {
  return (
    <section className="bg-forest-900 text-white py-20 px-6 relative overflow-hidden">
      <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
        <div className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold tracking-[0.2em] text-sage-300 uppercase">
          <span className="w-5 h-[1.5px] bg-sage-400 inline-block"></span>
          <span>Begin Today</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-[#EAF1E9]">
          Ready to Begin Your <br />
          <span className="italic font-light">Yoga Journey?</span>
        </h2>
        <p className="text-sage-300 text-sm sm:text-base font-light max-w-xl mx-auto">
          Find your inner peace, strength, and vitality with Bhuvan H L. Join our sacred morning batch from the comfort of your home.
        </p>
        <div className="pt-2">
          <button 
            onClick={() => onOpenRegister('3-month')}
            className="bg-sage-500 hover:bg-sage-600 text-white font-medium px-8 py-3.5 rounded-full transition shadow-lg inline-flex items-center gap-2"
          >
            <span>Join Today</span>
            <span>&rarr;</span>
          </button>
        </div>
      </div>

      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-950/40 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-sage-800/20 rounded-full blur-3xl pointer-events-none"></div>
    </section>
  );
}

