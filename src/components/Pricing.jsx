import React from 'react';
import { PRICING_PLANS } from '../data/wellnessData.js';

export default function Pricing({ currency, setCurrency, onOpenRegister }) {
  const currentPricing = PRICING_PLANS[currency];

  return (
    <section id="pricing" className="py-20 md:py-28 px-6 max-w-7xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold tracking-[0.2em] text-sage-600 uppercase">
          <span className="w-5 h-[1.5px] bg-sage-500 inline-block"></span>
          <span>Affordable Offers</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl uppercase text-forest-900 tracking-tight">
          Affordable Yoga <br />
          <span className="italic font-normal">Memberships</span>
        </h2>
        <p className="text-sm sm:text-base text-sage-700 font-light">
          🎉 <strong>This 2026 Offer: Flat 50% Off!</strong> Choose the duration that suits your lifestyle and goals. All plans include 5 live classes per week on Google Meet (20 classes/month).
        </p>

        {/* Currency Toggle Switch */}
        <div className="pt-4 inline-flex items-center p-1 bg-sage-200/80 rounded-full border border-sage-300">
          <button 
            onClick={() => setCurrency('INR')}
            className={`px-5 py-2 rounded-full text-xs font-semibold transition ${currency === 'INR' ? 'bg-forest-900 text-white shadow-sm' : 'text-forest-900 hover:text-black'}`}
          >
            🇮🇳 India (INR ₹)
          </button>
          <button 
            onClick={() => setCurrency('USD')}
            className={`px-5 py-2 rounded-full text-xs font-semibold transition ${currency === 'USD' ? 'bg-forest-900 text-white shadow-sm' : 'text-forest-900 hover:text-black'}`}
          >
            🌐 International (USD $)
          </button>
        </div>
      </div>

      {/* 3 Arched Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
        
        {/* 1 Month */}
        <div className="bg-white arch-frame-sm p-6 sm:p-8 border border-sage-200 shadow-sm hover:shadow-lg transition flex flex-col justify-between relative group">
          <div>
            <div className="text-center pb-6 border-b border-sage-100">
              <span className="text-xs uppercase font-serif tracking-widest text-sage-600 font-bold block mb-1">
                {currentPricing['1-month'].label}
              </span>
              <span className="text-xs text-sage-500 font-medium block">
                ({currentPricing['1-month'].duration})
              </span>
              <div className="mt-4 flex items-baseline justify-center gap-2">
                <span className="font-serif text-3xl sm:text-4xl font-bold text-forest-900">
                  {currentPricing['1-month'].price}
                </span>
                <span className="text-xs text-sage-400 line-through">
                  {currentPricing['1-month'].originalPrice}
                </span>
              </div>
              <span className="inline-block mt-2 text-[10px] uppercase font-bold tracking-wider bg-sage-100 text-forest-800 px-3 py-0.5 rounded-full">
                {currentPricing['1-month'].discount}
              </span>
            </div>

            <div className="arch-frame-sm overflow-hidden aspect-[4/2.6] bg-sage-100 my-6">
              <img 
                src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=500&q=80" 
                alt="1 Month Yoga" 
                className="w-full h-full object-cover group-hover:scale-105 transition"
              />
            </div>

            <ul className="space-y-3 text-xs sm:text-sm text-sage-800">
              {currentPricing['1-month'].features.map((feat, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="text-emerald-600">✓</span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-8">
            <button 
              onClick={() => onOpenRegister('1-month')}
              className="w-full py-3 rounded-full border border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-white transition font-medium text-sm"
            >
              Choose 1 Month Plan
            </button>
          </div>
        </div>

        {/* 3 Months (Recommended) */}
        <div className="bg-[#EAF1E9] arch-frame-sm p-6 sm:p-8 border-2 border-sage-500 shadow-md hover:shadow-xl transition flex flex-col justify-between relative group scale-100 md:-translate-y-2">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-forest-900 text-white text-[11px] uppercase tracking-widest font-bold py-1 px-4 rounded-full shadow-sm">
            ★ Most Popular Plan
          </div>

          <div>
            <div className="text-center pb-6 border-b border-sage-200">
              <span className="text-xs uppercase font-serif tracking-widest text-forest-900 font-bold block mb-1">
                {currentPricing['3-month'].label}
              </span>
              <span className="text-xs text-sage-600 font-medium block">
                ({currentPricing['3-month'].duration})
              </span>
              <div className="mt-4 flex items-baseline justify-center gap-2">
                <span className="font-serif text-3xl sm:text-4xl font-bold text-forest-900">
                  {currentPricing['3-month'].price}
                </span>
                <span className="text-xs text-sage-400 line-through">
                  {currentPricing['3-month'].originalPrice}
                </span>
              </div>
              <span className="inline-block mt-2 text-[10px] uppercase font-bold tracking-wider bg-forest-900 text-white px-3 py-0.5 rounded-full">
                {currentPricing['3-month'].discount}
              </span>
            </div>

            <div className="arch-frame-sm overflow-hidden aspect-[4/2.6] bg-sage-200 my-6">
              <img 
                src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=500&q=80" 
                alt="3 Months Yoga" 
                className="w-full h-full object-cover group-hover:scale-105 transition"
              />
            </div>

            <ul className="space-y-3 text-xs sm:text-sm text-sage-800">
              {currentPricing['3-month'].features.map((feat, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="text-emerald-700 font-bold">✓</span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-8">
            <button 
              onClick={() => onOpenRegister('3-month')}
              className="w-full py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white transition font-medium text-sm shadow-md"
            >
              Choose 3 Months Plan &rarr;
            </button>
          </div>
        </div>

        {/* 6 Months */}
        <div className="bg-white arch-frame-sm p-6 sm:p-8 border border-sage-200 shadow-sm hover:shadow-lg transition flex flex-col justify-between relative group">
          <div>
            <div className="text-center pb-6 border-b border-sage-100">
              <span className="text-xs uppercase font-serif tracking-widest text-sage-600 font-bold block mb-1">
                {currentPricing['6-month'].label}
              </span>
              <span className="text-xs text-sage-500 font-medium block">
                ({currentPricing['6-month'].duration})
              </span>
              <div className="mt-4 flex items-baseline justify-center gap-2">
                <span className="font-serif text-3xl sm:text-4xl font-bold text-forest-900">
                  {currentPricing['6-month'].price}
                </span>
                <span className="text-xs text-sage-400 line-through">
                  {currentPricing['6-month'].originalPrice}
                </span>
              </div>
              <span className="inline-block mt-2 text-[10px] uppercase font-bold tracking-wider bg-sage-100 text-forest-800 px-3 py-0.5 rounded-full">
                {currentPricing['6-month'].discount}
              </span>
            </div>

            <div className="arch-frame-sm overflow-hidden aspect-[4/2.6] bg-sage-100 my-6">
              <img 
                src="https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=500&q=80" 
                alt="6 Months Yoga" 
                className="w-full h-full object-cover group-hover:scale-105 transition"
              />
            </div>

            <ul className="space-y-3 text-xs sm:text-sm text-sage-800">
              {currentPricing['6-month'].features.map((feat, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="text-emerald-600">✓</span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-8">
            <button 
              onClick={() => onOpenRegister('6-month')}
              className="w-full py-3 rounded-full border border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-white transition font-medium text-sm"
            >
              Choose 6 Months Plan
            </button>
          </div>
        </div>

      </div>

      <div className="mt-12 text-center text-xs text-sage-600 max-w-xl mx-auto space-y-1">
        <p>• Classes held live on <strong>Google Meet</strong>. Video must remain on during class.</p>
        <p>• Age group 12 to 60 years. Kindly consult your doctor beforehand in case of any serious health condition.</p>
        <p>• Once registration is done, fees are non-refundable. You will be added to the WhatsApp group within 48 hours.</p>
      </div>
    </section>
  );
}

