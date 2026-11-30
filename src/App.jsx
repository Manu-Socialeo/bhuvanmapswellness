import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import StatsBar from './components/StatsBar.jsx';
import Classes from './components/Classes.jsx';
import Benefits from './components/Benefits.jsx';
import Pricing from './components/Pricing.jsx';
import CtaBanner from './components/CtaBanner.jsx';
import LmsPortal from './components/LmsPortal.jsx';
import Testimonials from './components/Testimonials.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import RegistrationModal from './components/RegistrationModal.jsx';
import { INITIAL_LMS_VIDEOS } from './data/wellnessData.js';

export default function App() {
  const [currency, setCurrency] = useState('INR');
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('3-month');
  const [videos] = useState(INITIAL_LMS_VIDEOS);

  // Trigger icon creation on state changes
  useEffect(() => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  });

  const handleOpenRegister = (plan = '3-month') => {
    setSelectedPlan(plan);
    setRegistrationModalOpen(true);
  };

  return (
    <div className="relative min-h-screen text-[#2C3E35] selection:bg-sage-200">
      {/* Navigation */}
      <Navbar onOpenRegister={handleOpenRegister} />

      {/* Hero Section */}
      <Hero onOpenRegister={handleOpenRegister} />

      {/* About Section */}
      <About onOpenRegister={handleOpenRegister} />

      {/* Stats Bar */}
      <StatsBar />

      {/* Classes Section */}
      <Classes onOpenRegister={handleOpenRegister} />

      {/* Benefits Section */}
      <Benefits onOpenRegister={handleOpenRegister} />

      {/* Pricing Memberships */}
      <Pricing 
        currency={currency} 
        setCurrency={setCurrency} 
        onOpenRegister={handleOpenRegister} 
      />

      {/* CTA Banner */}
      <CtaBanner onOpenRegister={handleOpenRegister} />

      {/* Subscribers LMS Video Portal */}
      <LmsPortal 
        videos={videos}
        onOpenRegister={handleOpenRegister}
      />

      {/* Testimonials */}
      <Testimonials />

      {/* Contact Section */}
      <Contact />

      {/* Footer */}
      <Footer />

      {/* Modals */}
      <RegistrationModal 
        isOpen={registrationModalOpen}
        onClose={() => setRegistrationModalOpen(false)}
        selectedPlan={selectedPlan}
        setSelectedPlan={setSelectedPlan}
        currency={currency}
      />

      {/* Mobile Bottom Sticky Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-sage-200 p-3 flex items-center justify-between shadow-lg">
        <div>
          <span className="text-[10px] text-sage-600 uppercase font-semibold block">50% Discount Offer</span>
          <span className="text-sm font-bold text-forest-900 font-serif">5:45 AM Batch</span>
        </div>
        <button 
          onClick={() => handleOpenRegister('3-month')}
          className="bg-sage-500 hover:bg-sage-600 text-white font-medium text-xs px-6 py-2.5 rounded-full transition shadow"
        >
          Join 2026 Batch &rarr;
        </button>
      </div>
    </div>
  );
}

