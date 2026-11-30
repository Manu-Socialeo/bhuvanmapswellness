/**
 * Bhuvan Maps Wellness — Canonical Footer Component
 * Single Source of Truth for the Footer, Mysore Live Widget, Policy Links & Contact Info.
 */

window.BhuvanFooter = function BhuvanFooter() {
  const [mysoreTime, setMysoreTime] = React.useState(() => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(new Date());
    } catch (e) {
      return 'Live IST';
    }
  });

  const [weather, setWeather] = React.useState({
    temp: '24°C',
    condition: 'Serene & Calm',
    icon: '🌤️',
    humidity: 60
  });

  React.useEffect(() => {
    const timer = setInterval(() => {
      try {
        setMysoreTime(new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: 'numeric',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        }).format(new Date()));
      } catch (e) {}
    }, 1000);

    const fetchWeather = async () => {
      try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=12.2958&longitude=76.6394&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FKolkata');
        if (!res.ok) return;
        const data = await res.json();
        const curr = data && data.current;
        if (curr && typeof curr.temperature_2m === 'number') {
          const t = Math.round(curr.temperature_2m);
          const isDay = curr.is_day === 1;
          const code = curr.weather_code;
          let cond = 'Serene & Calm';
          let ic = isDay ? '☀️' : '🌙';
          if (code === 0) { cond = isDay ? 'Clear Sky' : 'Clear Night'; ic = isDay ? '☀️' : '🌙'; }
          else if (code <= 3) { cond = 'Partly Cloudy'; ic = isDay ? '🌤️' : '☁️'; }
          else if (code <= 48) { cond = 'Gentle Mist'; ic = '🌫️'; }
          else if (code <= 67) { cond = 'Light Rain'; ic = '🌧️'; }
          else if (code <= 82) { cond = 'Passing Showers'; ic = '🌦️'; }
          else if (code >= 95) { cond = 'Thunderstorm'; ic = '⛈️'; }
          setWeather({ temp: `${t}°C`, condition: cond, icon: ic, humidity: curr.relative_humidity_2m });
        }
      } catch (err) {}
    };
    fetchWeather();
    const weatherInterval = setInterval(fetchWeather, 15 * 60 * 1000);
    return () => {
      clearInterval(timer);
      clearInterval(weatherInterval);
    };
  }, []);

  return (
    <footer id="footer" className="bg-white border-t border-sage-200/80 pt-10 pb-4 px-6 sm:px-10 text-xs font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8">
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center gap-3">
            <img src="/images/logo_badge.png?v=3" alt="Bhuvan Maps Wellness Logo" className="w-9 h-9 object-contain rounded-full shadow-2xs flex-shrink-0" />
            <span className="font-serif text-2xl font-normal text-[#6CA382] tracking-[0.05em] small-caps block">Bhuvan Maps Wellness</span>
          </div>
          <p className="text-[#5A6B60] font-light leading-relaxed text-xs sm:text-[13px]">Mysuru, Karnataka, India</p>
          <div className="space-y-2 pt-1 text-[#4A4A4A] text-xs sm:text-[13px]">
            <div className="flex items-center gap-2.5">
              <svg className="w-4 h-4 text-[#6CA382] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
              <a href="https://wa.me/916364215251" target="_blank" rel="noopener noreferrer" className="hover:text-forest-900 transition">+91 63642 15251</a>
            </div>
            <div className="flex items-center gap-2.5">
              <svg className="w-4 h-4 text-[#6CA382] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
              <a href="mailto:bhuvanyoga@bhuvanmapswellness.com" className="hover:text-forest-900 transition">bhuvanyoga@bhuvanmapswellness.com</a>
            </div>
          </div>
          <div className="pt-2.5">
            <div className="bg-[#EAF1E9]/90 border border-sage-200/80 rounded-2xl p-3 max-w-[290px] shadow-2xs space-y-1.5 transition hover:shadow-xs">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-sage-700 font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Mysuru Shala Live</span>
                </span>
                <span className="text-[9px] text-sage-600 bg-white/70 px-1.5 py-0.5 rounded-full border border-sage-200/50">IST</span>
              </div>
              <div className="flex items-center justify-between pt-0.5 text-forest-900">
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <svg className="w-3.5 h-3.5 text-sage-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="2"/><polyline points="12 6 12 12 16 14" strokeWidth="2"/></svg>
                  <span className="tabular-nums tracking-tight">{mysoreTime}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-forest-900">
                  <span className="text-sm">{weather.icon}</span>
                  <span>{weather.temp}</span>
                </div>
              </div>
              <div className="text-[10px] text-sage-600 font-light flex items-center justify-between pt-0.5 border-t border-sage-200/40">
                <span>{weather.condition}</span>
                {weather.humidity && <span>{weather.humidity}% humidity</span>}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-3.5">
          <h4 className="font-serif text-xl font-normal text-[#2C3E35] tracking-wide small-caps">Opening Hours</h4>
          <div className="text-[#5A6B60] space-y-1.5 font-light text-xs sm:text-[13px] leading-relaxed">
            <p>Monday to Saturday: 9:30 AM – 6:30 PM IST</p>
            <p>Sunday: Closed (Self Sadhana)</p>
            <p className="text-[12px] text-[#4A4A4A] pt-1 font-normal"><strong>Morning Batch:</strong> 5:45 AM – 6:45 AM IST</p>
          </div>
          <div className="flex items-center gap-2.5 pt-2">
            <a href="https://wa.me/916364215251" target="_blank" rel="noopener noreferrer" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs" title="WhatsApp">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.698.073-1.127-.065-.262-.084-.602-.2-1.031-.387-1.815-.794-3.003-2.628-3.094-2.75-.091-.122-.74-1.002-.74-1.912 0-.91.463-1.358.629-1.543.166-.185.362-.231.483-.231.121 0 .242.001.347.006.111.005.26-.042.406.31.151.365.518 1.261.563 1.353.045.092.076.2.015.322-.06.122-.091.198-.182.304-.091.106-.192.237-.274.318-.092.091-.188.19-.081.373.107.183.475.783 1.02 1.268.702.625 1.294.819 1.477.91.183.091.29.076.398-.046.108-.122.463-.538.587-.723.124-.185.248-.154.416-.092.169.062 1.077.508 1.262.6.185.092.309.138.354.215.045.077.045.45-.099.855z"/></svg>
            </a>
            <a href="https://www.instagram.com/bhuvan_maps_wellness" target="_blank" rel="noopener noreferrer" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs" title="Instagram">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </a>
            <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer" class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs" title="YouTube">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>
            <a href="mailto:bhuvanyoga@bhuvanmapswellness.com" className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs" title="Email Us">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
            </a>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-3.5">
          <h4 className="font-serif text-xl font-normal text-[#2C3E35] tracking-wide small-caps">Links</h4>
          <ul className="text-[#5A6B60] space-y-2 font-light text-xs sm:text-[13px]">
            <li><a href="/" className="hover:text-forest-900 transition">Home</a></li>
            <li><a href="/#about" className="hover:text-forest-900 transition">About Us</a></li>
            <li><a href="/classes/" className="hover:text-forest-900 transition">Classes</a></li>
            <li><a href="/#pricing" className="hover:text-forest-900 transition">Pricing</a></li>
            <li><a href="/gallery/" className="hover:text-forest-900 transition">Gallery</a></li>
            <li><a href="/blogs/" className="hover:text-forest-900 transition">Yoga Articles & Blog</a></li>
            <li><a href="/#testimonials" className="hover:text-forest-900 transition">Testimonials</a></li>
            <li><a href="/#contact" className="hover:text-forest-900 transition">Contact</a></li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3.5">
          <h4 className="font-serif text-xl font-normal text-[#2C3E35] tracking-wide small-caps">Newsletter</h4>
          <p className="text-[#5A6B60] font-light text-xs sm:text-[13px] leading-relaxed">Join our newsletter for the latest updates, exclusive offers, and wellness tips!</p>
          <form className="space-y-3 pt-1" onSubmit={e => { e.preventDefault(); alert("Hari Om! Subscribed."); }}>
            <input type="email" placeholder="Email Address" required className="w-full text-xs sm:text-[13px] px-3.5 py-2.5 rounded-sm border border-gray-300 focus:outline-none focus:border-[#6CA382] bg-white text-charcoal-800 transition" />
            <button type="submit" className="px-6 py-2.5 rounded-full bg-[#6CA382] hover:bg-[#162E21] text-white text-xs font-semibold tracking-wide transition shadow-2xs inline-block">Join Now</button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-3 mt-5 border-t border-gray-200/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#7A8B80] gap-4">
        <p>© 2026 <a href="/admin/" target="_blank" rel="noopener noreferrer" className="hover:text-forest-900 transition" title="Admin Portal">Bhuvan Maps Wellness</a>. All rights reserved.</p>
        <div className="flex items-center gap-1.5 text-sage-600 font-medium">
          <span>Designed by</span>
          <a href="https://wa.me/919901874290?text=Hi%20team%20socialeo%20i%20want%20to%20get%20my%20website%20built" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900 text-white font-semibold text-[11px] hover:bg-forest-800 transition shadow-xs hover:scale-105 active:scale-95" title="Contact Website Builder (Socialeo)">
            <span>Socialeo</span>
            <svg className="w-2.5 h-2.5 fill-emerald-400" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
          </a>
        </div>
        <div className="flex gap-4">
          <a href="/privacy/" className="hover:underline">Privacy Policy</a>
          <a href="/terms/" className="hover:underline">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};
