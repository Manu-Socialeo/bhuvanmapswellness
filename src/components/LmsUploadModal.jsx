import React, { useState } from 'react';

export default function LmsUploadModal({ isOpen, onClose, onAddVideo }) {
  const [newVideo, setNewVideo] = useState({
    title: '',
    category: 'daily',
    duration: '50 mins',
    level: 'All Levels',
    videoUrl: '',
    thumbnail: '',
    description: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const created = {
      id: Date.now(),
      title: newVideo.title || "New Yoga Session",
      category: newVideo.category,
      duration: newVideo.duration || "45 mins",
      level: newVideo.level || "All Levels",
      date: "Live Batch Recording",
      thumbnail: newVideo.thumbnail || "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
      videoUrl: newVideo.videoUrl.includes('watch?v=') 
        ? newVideo.videoUrl.replace('watch?v=', 'embed/') 
        : (newVideo.videoUrl || "https://www.youtube.com/embed/v7AYKMP6rOE"),
      description: newVideo.description || "Class recording for subscriber review."
    };
    onAddVideo(created);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-forest-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-sage-200">
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-sage-100 text-forest-900 hover:bg-sage-200 flex items-center justify-center transition"
        >
          <i data-lucide="x" className="w-4 h-4"></i>
        </button>

        <h3 className="font-serif text-xl font-bold uppercase text-forest-900 mb-1">
          Upload Class Video to LMS
        </h3>
        <p className="text-xs text-sage-600 mb-4">
          Add a new recorded Google Meet class, Pranayama tutorial, or Yoga Nidra session for members.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1">Class Title *</label>
            <input 
              type="text" 
              required 
              placeholder="e.g. Hip Mobility & Pranayama Awakening" 
              value={newVideo.title}
              onChange={(e) => setNewVideo({...newVideo, title: e.target.value})}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1">Category *</label>
              <select 
                value={newVideo.category}
                onChange={(e) => setNewVideo({...newVideo, category: e.target.value})}
                className="w-full text-xs px-3 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500 bg-white"
              >
                <option value="daily">Daily Live Recording</option>
                <option value="pranayama">Pranayama</option>
                <option value="hatha">Hatha Alignment</option>
                <option value="nidra">Yoga Nidra</option>
                <option value="lifestyle">Lifestyle & Diet</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1">Duration *</label>
              <input 
                type="text" 
                required 
                placeholder="e.g. 50 mins" 
                value={newVideo.duration}
                onChange={(e) => setNewVideo({...newVideo, duration: e.target.value})}
                className="w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1">Video Stream / Embed URL (YouTube/Vimeo/Cloud) *</label>
            <input 
              type="url" 
              required 
              placeholder="https://www.youtube.com/watch?v=... or Google Drive URL" 
              value={newVideo.videoUrl}
              onChange={(e) => setNewVideo({...newVideo, videoUrl: e.target.value})}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1">Thumbnail Image URL (optional)</label>
            <input 
              type="url" 
              placeholder="https://... (or leave blank for default serene yogi image)" 
              value={newVideo.thumbnail}
              onChange={(e) => setNewVideo({...newVideo, thumbnail: e.target.value})}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1">Description & Asana Highlights</label>
            <textarea 
              rows="2" 
              placeholder="Key postures covered, breath count, contraindications..."
              value={newVideo.description}
              onChange={(e) => setNewVideo({...newVideo, description: e.target.value})}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
            ></textarea>
          </div>

          <button 
            type="submit"
            className="w-full bg-forest-900 hover:bg-forest-800 text-white font-semibold py-2.5 rounded-full text-xs transition"
          >
            Publish to Members Video Vault &rarr;
          </button>
        </form>
      </div>
    </div>
  );
}

