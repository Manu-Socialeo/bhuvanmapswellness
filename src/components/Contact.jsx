import React, { useState } from 'react';

export default function Contact() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 5000);
  };

  return (
    <section id="contact" className="bg-forest-900 text-white py-20 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Column: Seated Yogi Photo */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-[360px] arch-frame overflow-hidden border-4 border-forest-800 shadow-2xl aspect-[3/4.2]">
            <img 
              src="https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=800&q=80" 
              alt="Seated Yogi" 
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>

        {/* Right Column: Contact Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-sage-300 uppercase">
            <span className="w-5 h-[1.5px] bg-sage-400 inline-block"></span>
            <span>Contact Form</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight text-[#EAF1E9]">
            Get In Touch <br />
            <span className="italic font-light">With Us</span>
          </h2>

          <p className="text-sage-300 text-sm font-light">
            Have questions about slot availability, health conditions, or international payment? Send us a message and we will respond within 24 hours.
          </p>

          {sent ? (
            <div className="p-4 bg-emerald-900/60 border border-emerald-500/40 rounded-2xl text-emerald-200 text-sm">
              ✓ Hari Om! Thank you for reaching out. We will connect with you via WhatsApp shortly.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="First Name *" 
                  required
                  className="w-full bg-forest-800/80 border border-forest-700 rounded-xl px-4 py-3 text-sm text-white placeholder-sage-400 focus:outline-none focus:border-sage-400"
                />
                <input 
                  type="text" 
                  placeholder="Last Name" 
                  className="w-full bg-forest-800/80 border border-forest-700 rounded-xl px-4 py-3 text-sm text-white placeholder-sage-400 focus:outline-none focus:border-sage-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input 
                  type="email" 
                  placeholder="Your Email *" 
                  required
                  className="w-full bg-forest-800/80 border border-forest-700 rounded-xl px-4 py-3 text-sm text-white placeholder-sage-400 focus:outline-none focus:border-sage-400"
                />
                <input 
                  type="tel" 
                  placeholder="WhatsApp Phone Number *" 
                  required
                  className="w-full bg-forest-800/80 border border-forest-700 rounded-xl px-4 py-3 text-sm text-white placeholder-sage-400 focus:outline-none focus:border-sage-400"
                />
              </div>

              <textarea 
                rows="4" 
                placeholder="Your Message, Health Goals, or Questions..." 
                required
                className="w-full bg-forest-800/80 border border-forest-700 rounded-xl px-4 py-3 text-sm text-white placeholder-sage-400 focus:outline-none focus:border-sage-400"
              ></textarea>

              <div>
                <button 
                  type="submit"
                  className="bg-sage-500 hover:bg-sage-600 text-white font-medium text-sm px-8 py-3 rounded-full transition shadow-md"
                >
                  Send Message &rarr;
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </section>
  );
}

