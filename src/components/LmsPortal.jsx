import React, { useState } from 'react';

export default function LmsPortal({ videos, onOpenRegister }) {
  const [activeTab, setActiveTab] = useState('all');

  const filtered = activeTab === 'all' 
    ? videos 
    : videos.filter(v => v.category === activeTab);

  const openPortal = () => {
    window.location.href = '/portal/';
  };

  return (
    <section id="lms" className="py-20 md:py-28 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold tracking-[0.2em] text-sage-600 uppercase">
            <span className="w-5 h-[1.5px] bg-sage-500 inline-block"></span>
            <span>LMS & Member Vault</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl uppercase text-forest-900 tracking-tight mt-1">
            Subscribers <br />
            <span className="italic font-normal">Video Portal</span>
          </h2>
          <p className="text-sm text-sage-700 font-light mt-2 max-w-xl">
            Watch recorded classes, breathing masterclasses, and guided Yoga Nidra sessions. Uploaded and curated exclusively for registered members.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={openPortal}
            className="bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition"
          >
            <i data-lucide="lock" className="w-4 h-4"></i>
            <span>Member Portal Login</span>
          </button>

          <div className="flex items-center gap-1.5 bg-sage-200/60 p-1 rounded-full text-xs font-medium">
            <button 
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-full transition ${activeTab === 'all' ? 'bg-white text-forest-900 shadow-xs' : 'text-sage-700'}`}
            >
              All ({videos.length})
            </button>
            <button 
              onClick={() => setActiveTab('daily')}
              className={`px-3 py-1.5 rounded-full transition ${activeTab === 'daily' ? 'bg-white text-forest-900 shadow-xs' : 'text-sage-700'}`}
            >
              Daily Live
            </button>
            <button 
              onClick={() => setActiveTab('pranayama')}
              className={`px-3 py-1.5 rounded-full transition ${activeTab === 'pranayama' ? 'bg-white text-forest-900 shadow-xs' : 'text-sage-700'}`}
            >
              Pranayama
            </button>
            <button 
              onClick={() => setActiveTab('nidra')}
              className={`px-3 py-1.5 rounded-full transition ${activeTab === 'nidra' ? 'bg-white text-forest-900 shadow-xs' : 'text-sage-700'}`}
            >
              Yoga Nidra
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Video Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(video => (
          <div 
            key={video.id}
            className="bg-white rounded-2xl border border-sage-200/80 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
          >
            <div>
              <div 
                onClick={openPortal}
                className="relative aspect-video bg-sage-900 cursor-pointer overflow-hidden"
              >
                <img 
                  src={video.thumbnail} 
                  alt={video.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90"
                />
                <div className="absolute inset-0 bg-forest-900/30 flex items-center justify-center group-hover:bg-forest-900/40 transition">
                  <div className="w-12 h-12 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-forest-900 group-hover:scale-110 transition shadow-lg">
                    <i data-lucide="play" className="w-5 h-5 ml-1"></i>
                  </div>
                </div>
                <span className="absolute bottom-3 right-3 bg-forest-900/80 text-white text-[11px] font-mono px-2 py-0.5 rounded">
                  {video.duration}
                </span>
                <span className="absolute top-3 left-3 bg-sage-500 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full">
                  {video.category}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-sage-600 mb-1.5">
                  <span>{video.level}</span>
                  <span>{video.date}</span>
                </div>
                <h3 className="font-serif text-lg font-bold text-forest-900 group-hover:text-sage-600 transition leading-snug">
                  {video.title}
                </h3>
                <p className="text-xs text-sage-700 mt-2 line-clamp-2 font-light">
                  {video.description}
                </p>
              </div>
            </div>

            <div className="px-5 pb-5 pt-0">
              <button 
                onClick={openPortal}
                className="w-full py-2.5 rounded-xl bg-sage-100 hover:bg-sage-200 text-forest-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <i data-lucide="play-circle" className="w-4 h-4"></i>
                <span>Watch Full Class Recording</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Membership Unlock Banner */}
      <div className="mt-10 bg-sage-100/90 rounded-2xl p-6 border border-sage-300 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sage-500 text-white flex items-center justify-center flex-shrink-0">
            <i data-lucide="lock" className="w-4 h-4"></i>
          </div>
          <div>
            <h4 className="font-serif text-base font-bold text-forest-900">Are you an enrolled practitioner?</h4>
            <p className="text-xs text-sage-700 font-light">All active batch members receive full library access to past daily class recordings and diet guides.</p>
          </div>
        </div>
        <button 
          onClick={() => onOpenRegister('3-month')}
          className="bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold px-6 py-2.5 rounded-full whitespace-nowrap transition"
        >
          Enroll to Unlock LMS Vault
        </button>
      </div>
    </section>
  );
}

