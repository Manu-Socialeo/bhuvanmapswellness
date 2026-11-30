import React from 'react';
import { INSTRUCTOR_INFO } from '../data/wellnessData.js';

export default function About({ onOpenRegister }) {
  return (
    <section id="about" className="py-20 px-6 max-w-7xl mx-auto border-t border-sage-200/60">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        
        {/* Left Column: Overlapping Dual Arches */}
        <div className="lg:col-span-5 relative flex justify-center">
          <div className="relative w-full max-w-[380px]">
            <div className="arch-frame overflow-hidden w-4/5 aspect-[3/4.2] border-4 border-white shadow-lg bg-sage-200">
              <img 
                src="images/about_bhuvan_kurta.jpg?v=5?v=4" 
                alt="Instructor Bhuvan H L" 
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="absolute -bottom-8 right-0 w-3/5 aspect-square arch-frame-sm overflow-hidden border-4 border-white shadow-xl bg-white">
              <img 
                src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80" 
                alt="Serene Practice Hall" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Copy & 3 Arched Badges */}
        <div className="lg:col-span-7 space-y-6 lg:pl-6">
          <div className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold tracking-[0.2em] text-sage-600 uppercase">
            <span className="w-5 h-[1.5px] bg-sage-500 inline-block"></span>
            <span>About Us</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl uppercase text-forest-900 leading-[1.15]">
            Discover <br />
            The Essence of <br />
            <span className="italic font-normal">Wellness at Bhuvan Yoga</span>
          </h2>

          <p className="text-base text-[#475C4F] font-light leading-relaxed">
            I am a <strong>Certified Yoga Instructor</strong> who completed <strong>500 hours YTTC</strong> from the esteemed <em>Yoga with Srinatha Mysuru</em>. With 2 plus years immersed in sports and fitness, my mission is to share yoga not just as movement, but as a grounded, transformative way of life.
          </p>

          <p className="text-sm text-sage-700 leading-relaxed">
            Whether you are taking your very first step on the mat or deepening your intermediate practice, our Google Meet batches create an intentional, focused sanctuary to heal, align, and flourish.
          </p>

          {/* 3 Arched Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="arch-frame-sm bg-sage-100/90 border border-sage-200 p-5 text-center flex flex-col items-center justify-center hover:bg-sage-200/70 transition">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-sage-700 shadow-sm mb-3">
                <i data-lucide="award" className="w-5 h-5"></i>
              </div>
              <span className="text-xs uppercase font-serif tracking-wider font-bold text-forest-900">
                EXPERIENCED INSTRUCTOR
              </span>
              <span className="text-[11px] text-sage-700 mt-1">500hr YTTC Mysuru</span>
            </div>

            <div className="arch-frame-sm bg-sage-100/90 border border-sage-200 p-5 text-center flex flex-col items-center justify-center hover:bg-sage-200/70 transition">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-sage-700 shadow-sm mb-3">
                <i data-lucide="users" className="w-5 h-5"></i>
              </div>
              <span className="text-xs uppercase font-serif tracking-wider font-bold text-forest-900">
                INCLUSIVE COMMUNITY
              </span>
              <span className="text-[11px] text-sage-700 mt-1">Ages 12-60 · All Genders</span>
            </div>

            <div className="arch-frame-sm bg-sage-100/90 border border-sage-200 p-5 text-center flex flex-col items-center justify-center hover:bg-sage-200/70 transition">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-sage-700 shadow-sm mb-3">
                <i data-lucide="sparkles" className="w-5 h-5"></i>
              </div>
              <span className="text-xs uppercase font-serif tracking-wider font-bold text-forest-900">
                HOLISTIC APPROACH
              </span>
              <span className="text-[11px] text-sage-700 mt-1">Asana, Pranayama, Nidra</span>
            </div>
          </div>

          <div className="pt-2">
            <button 
              onClick={() => onOpenRegister('3-month')}
              className="bg-sage-500 hover:bg-sage-600 text-white font-medium px-7 py-3 rounded-full transition shadow-sm"
            >
              Start Your Journey &rarr;
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}

