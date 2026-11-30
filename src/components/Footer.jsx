import React, { useState, useEffect } from 'react';

/**
 * Bhuvan Maps Wellness — Canonical Footer Component (src/)
 */
export default function Footer() {
  const [weatherData, setWeatherData] = useState({ temp: 24, condition: "Clear Sky", humidity: 62 });
  const [liveTime, setLiveTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options = { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true };
      setLiveTime(new Intl.DateTimeFormat("en-US", options).format(now));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=12.2958&longitude=76.6394&current=temperature_2m,relative_humidity_2m,weather_code")
      .then(res => res.json())
      .then(data => {
        if (data && data.current) {
          setWeatherData({
            temp: Math.round(data.current.temperature_2m),
            condition: "Mysuru Pleasant",
            humidity: data.current.relative_humidity_2m
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <footer id="footer" className="bg-white border-t border-sage-200/80 pt-10 pb-4 px-6 sm:px-10 text-xs font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8">
        
        {/* Column 1: Brand & Contact (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center gap-3">
            <img 
              src="/images/logo_badge.png?v=3" 
              alt="Bhuvan Maps Wellness Logo" 
              className="w-9 h-9 object-contain rounded-full shadow-2xs flex-shrink-0"
            />
            <span className="font-serif text-2xl font-normal text-[#6CA382] tracking-[0.05em] small-caps block">
              Bhuvan Maps Wellness
            </span>
          </div>

          <p className="text-[#5A6B60] font-light leading-relaxed text-xs sm:text-[13px]">
            Mysuru, Karnataka, India
          </p>

          {/* Phone & Email with Sage Icons */}
          <div className="space-y-2 pt-1 text-[#4A4A4A] text-xs sm:text-[13px]">
            <div className="flex items-center gap-2.5">
              <svg className="w-4 h-4 text-[#6CA382] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
              </svg>
              <a href="https://wa.me/916364215251" target="_blank" rel="noopener noreferrer" className="hover:text-forest-900 transition">
                +91 63642 15251
              </a>
            </div>

            <div className="flex items-center gap-2.5">
              <svg className="w-4 h-4 text-[#6CA382] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
              <a href="mailto:bhuvanyoga@bhuvanmapswellness.com" className="hover:text-forest-900 transition">
                bhuvanyoga@bhuvanmapswellness.com
              </a>
            </div>
          </div>
        </div>

        {/* Column 2: Quick Links (2 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <p className="font-serif text-sm tracking-wider uppercase text-forest-900 font-medium">
            Explore
          </p>
          <ul className="space-y-2 text-[#5A6B60] font-light">
            <li><a href="/#about" className="hover:text-forest-900 transition">About Us</a></li>
            <li><a href="/classes/" className="hover:text-forest-900 transition font-medium text-forest-900">All Classes & Syllabi</a></li>
            <li><a href="/blogs/" className="hover:text-forest-900 transition font-medium text-forest-900">Yoga Articles & Blog</a></li>
            <li><a href="/gallery/" className="hover:text-forest-900 transition">Workshop Gallery</a></li>
            <li><a href="/#lms" className="hover:text-forest-900 transition">LMS Video Vault</a></li>
            <li><a href="/#testimonials" className="hover:text-forest-900 transition">Testimonials</a></li>
          </ul>
        </div>

        {/* Column 3: Studio & Policies (3 cols) */}
        <div className="lg:col-span-3 space-y-3">
          <p className="font-serif text-sm tracking-wider uppercase text-forest-900 font-medium">
            Studio Policies
          </p>
          <ul className="space-y-2 text-[#5A6B60] font-light">
            <li><a href="/terms/" className="hover:text-forest-900 transition">Terms & Studio Policies</a></li>
            <li><a href="/privacy/" className="hover:text-forest-900 transition">Privacy & Data Protection</a></li>
            <li><a href="/admin/" className="hover:text-forest-900 transition text-sage-600 font-medium">Instructor Portal & Backoffice</a></li>
            <li className="pt-2 text-[11px] text-[#7A8B80] leading-relaxed">
              Certified 500-Hour YTTC Instructor from <em>Yoga with Srinatha Mysuru</em>.
            </li>
          </ul>
        </div>

        {/* Column 4: Live Mysore Weather & Time Widget (3 cols) */}
        <div className="lg:col-span-3 space-y-3">
          <p className="font-serif text-sm tracking-wider uppercase text-forest-900 font-medium">
            Mysuru Studio Live
          </p>
          <div className="bg-[#F8FAF7] border border-sage-200/80 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#5A6B60]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Live Studio Time:</span>
              </span>
              <span className="font-mono font-medium text-forest-900">{liveTime || "05:45:00 AM"}</span>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-sage-200/60 text-xs text-[#5A6B60]">
              <span>Weather in Mysuru:</span>
              <span className="font-semibold text-forest-900">{weatherData.temp}°C • {weatherData.condition}</span>
            </div>

            <p className="text-[11px] text-[#7A8B80] leading-relaxed italic pt-1">
              "Yoga is the journey of the self, through the self, to the self."
            </p>
          </div>
        </div>

      </div>

      {/* Bottom Copyright Bar */}
      <div className="max-w-7xl mx-auto pt-3 mt-5 border-t border-sage-200/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[#7A8B80] text-[11px]">
        <p>© 2026 Bhuvan Maps Wellness. Dedicated to Authentic Classical Yoga & Conscious Living.</p>
        <p className="flex items-center gap-2">
          <span>Made with reverence in Mysuru, Karnataka</span>
          <span>•</span>
          <a href="/#contact" className="hover:text-forest-900 transition underline">Inquire Online</a>
        </p>
      </div>
    </footer>
  );
}
