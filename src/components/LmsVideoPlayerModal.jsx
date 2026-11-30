import React from 'react';
import { INSTRUCTOR_INFO } from '../data/wellnessData.js';

export default function LmsVideoPlayerModal({ video, onClose }) {
  if (!video) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-forest-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-sage-300">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-forest-900 flex items-center justify-center transition shadow-md"
        >
          <i data-lucide="x" className="w-5 h-5"></i>
        </button>

        {/* Video Player */}
        <div className="aspect-video w-full bg-black">
          <iframe 
            src={video.videoUrl} 
            title={video.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between text-xs text-sage-600 mb-1">
            <span className="font-semibold uppercase text-sage-500">{video.category}</span>
            <span>{video.duration} • {video.level}</span>
          </div>
          <h3 className="font-serif text-2xl font-bold text-forest-900">
            {video.title}
          </h3>
          <p className="text-xs sm:text-sm text-sage-700 mt-2 font-light leading-relaxed">
            {video.description}
          </p>
          
          <div className="mt-4 pt-4 border-t border-sage-100 flex items-center justify-between text-xs text-sage-600">
            <span>Instructor: {INSTRUCTOR_INFO.name} ({INSTRUCTOR_INFO.certification})</span>
            <button 
              onClick={onClose}
              className="px-4 py-1.5 rounded-full bg-sage-100 text-forest-900 hover:bg-sage-200 transition font-medium"
            >
              Close Player
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

