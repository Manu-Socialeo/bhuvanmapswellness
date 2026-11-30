import React from 'react';
import { INSTRUCTOR_INFO } from '../data/wellnessData.js';

export default function Hero({ onOpenRegister }) {
  return (
    <section id="home" className="pt-10 md:pt-16 pb-16 md:pb-24 px-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold tracking-[0.2em] text-sage-600 uppercase">
            <span className="w-5 h-[1.5px] bg-sage-500 inline-block"></span>
            <span>Embrace</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[68px] leading-[1.08] tracking-tight uppercase text-forest-900 font-normal">
            Your Journey <br />
            With <span className="font-semibold italic">Bhuvan Yoga</span>
          </h1>

          <p className="text-base sm:text-lg text-[#475C4F] max-w-xl font-light leading-relaxed">
            Discover a path to balance, strength, and inner peace with Bhuvan's holistic approach. Take just one hour for yourself every day to heal, surrender, and reset your mind & body.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a 
              href="#classes"
              className="bg-sage-500 hover:bg-sage-600 text-white font-medium px-7 py-3 rounded-full transition shadow-sm hover:shadow"
            >
              Explore Our Classes
            </a>

            <a 
              href={INSTRUCTOR_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[#344F3F] text-forest-900 hover:bg-sage-100 font-medium px-6 py-3 rounded-full transition flex items-center gap-2 text-sm"
            >
              <i data-lucide="phone" className="w-4 h-4"></i>
              <span>WhatsApp: {INSTRUCTOR_INFO.phone}</span>
            </a>
          </div>

          {/* Social Proof */}
          <div className="pt-4 flex items-center gap-4">
            <div className="flex -space-x-3 overflow-hidden">
              <img className="inline-block h-10 w-10 rounded-full ring-2 ring-[#F4F7F2] object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" alt="Student" />
              <img className="inline-block h-10 w-10 rounded-full ring-2 ring-[#F4F7F2] object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80" alt="Student" />
              <img className="inline-block h-10 w-10 rounded-full ring-2 ring-[#F4F7F2] object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80" alt="Student" />
              <img className="inline-block h-10 w-10 rounded-full ring-2 ring-[#F4F7F2] object-cover" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80" alt="Student" />
            </div>
            <div>
              <div className="flex text-amber-500 text-sm">★★★★★</div>
              <span className="text-xs text-sage-700 font-medium tracking-wide">
                From 110+ Reviews · 500hr YTTC Mysuru
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Arched Yogi Frame */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[380px] sm:max-w-[420px]">
            <div className="arch-frame overflow-hidden bg-sage-200 border-4 border-white shadow-xl relative aspect-[3/4]">
              <img 
                src="images/hero_bhuvan_temple.jpg?v=5?v=4" 
                alt="Bhuvan H L Yoga Practice" 
                className="w-full h-full object-cover object-center hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/40 via-transparent to-transparent"></div>
              
              <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md p-3.5 rounded-2xl border border-white/60 shadow-md flex items-center justify-between">
                <div>
                  <p className="text-xs text-sage-600 font-semibold uppercase tracking-wider">Morning Batch</p>
                  <p className="text-sm font-bold text-forest-900 font-serif">5:45 AM – 6:45 AM IST</p>
                </div>
                <span className="text-xs bg-sage-100 text-forest-800 font-semibold px-2.5 py-1 rounded-full border border-sage-300">
                  Google Meet
                </span>
              </div>
            </div>
            <div className="absolute -top-6 -right-6 w-36 h-36 bg-sage-300/40 rounded-full blur-2xl -z-10"></div>
          </div>
        </div>

      </div>
    </section>
  );
}

