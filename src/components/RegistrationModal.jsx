import React, { useState } from 'react';
import { INSTRUCTOR_INFO, PRICING_PLANS } from '../data/wellnessData.js';

export default function RegistrationModal({ 
  isOpen, 
  onClose, 
  selectedPlan, 
  setSelectedPlan, 
  currency 
}) {
  const [formData, setFormData] = useState({
    fullName: '',
    gmail: INSTRUCTOR_INFO.email,
    age: '',
    weight: '',
    gender: 'Male',
    experience: 'Beginner',
    whatsapp: '+91 ',
    goal: '',
    utr: '',
    screenshotFileName: ''
  });

  const [copiedUPI, setCopiedUPI] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const currentPlanDetails = PRICING_PLANS[currency][selectedPlan];

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'upi') {
      setCopiedUPI(true);
      setTimeout(() => setCopiedUPI(false), 2500);
    } else {
      setCopiedBank(true);
      setTimeout(() => setCopiedBank(false), 2500);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (window.confetti) {
      window.confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
    }
    setSubmitted(true);
  };

  const handleWhatsAppRedirect = () => {
    const message = `*✨ New Yoga Registration - Bhuvan Maps Wellness*
---------------------------------------
*Name:* ${formData.fullName || 'Practitioner'}
*Email:* ${formData.gmail}
*Selected Plan:* ${currentPlanDetails.label} (${currentPlanDetails.price})
*Age:* ${formData.age}
*Weight:* ${formData.weight} kg
*Gender:* ${formData.gender}
*Yoga Level:* ${formData.experience}
*WhatsApp:* ${formData.whatsapp}
*Goal behind joining:* ${formData.goal}
*Payment UTR / Ref:* ${formData.utr || 'Screenshot Attached'}
---------------------------------------
Hari Om Bhuvan Ji! I have registered and completed the payment. Please add me to the Google Meet WhatsApp group. 🙏`;

    window.open(`https://wa.me/919901874290?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-forest-950/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-sage-200 max-h-[92vh] overflow-y-auto">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-sage-100 text-forest-900 hover:bg-sage-200 flex items-center justify-center transition"
        >
          <i data-lucide="x" className="w-5 h-5"></i>
        </button>

        {!submitted ? (
          <div>
            <div className="mb-6">
              <span className="text-[11px] uppercase font-bold tracking-widest text-sage-600 block">
                Hari Om 🕉️ • Official Registration
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl uppercase font-bold text-forest-900 mt-1">
                Begin Your Yoga Journey
              </h3>
              <p className="text-xs text-sage-700 mt-1">
                Please fill out the form below. Google Meet morning batch: 5:45 AM – 6:45 AM IST (Mon-Fri).
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Plan Selection */}
              <div className="p-3.5 bg-sage-100/90 rounded-2xl border border-sage-200">
                <label className="text-xs font-semibold text-forest-900 block mb-2">
                  Select Membership Duration (50% Off Applied):
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['1-month', '3-month', '6-month'].map(planKey => (
                    <button
                      key={planKey}
                      type="button"
                      onClick={() => setSelectedPlan(planKey)}
                      className={`p-2.5 rounded-xl text-center text-xs transition border ${selectedPlan === planKey ? 'bg-forest-900 text-white border-forest-900 shadow-sm font-bold' : 'bg-white text-forest-800 border-sage-200 hover:bg-sage-50'}`}
                    >
                      <div className="font-serif">{PRICING_PLANS[currency][planKey].label}</div>
                      <div className="text-[11px] mt-0.5">{PRICING_PLANS[currency][planKey].price}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div className="text-[11px] bg-amber-50 text-amber-800 border border-amber-200 p-2.5 rounded-xl flex items-start gap-2">
                <span className="text-sm">ℹ️</span>
                <span>
                  The email associated with your Google account will be used to invite you to the Google Meet classes: <strong>{formData.gmail}</strong>
                </span>
              </div>

              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-1">
                    Full Name *
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Enter your full name" 
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-1">
                    Gmail Address *
                  </label>
                  <input 
                    type="email" 
                    required 
                    value={formData.gmail}
                    onChange={(e) => setFormData({...formData, gmail: e.target.value})}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
                  />
                </div>
              </div>

              {/* Age, Weight, Gender */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-1">
                    Age (12-60) *
                  </label>
                  <input 
                    type="number" 
                    required 
                    min="12" 
                    max="60" 
                    placeholder="Age" 
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: e.target.value})}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-1">
                    Weight (kg) *
                  </label>
                  <input 
                    type="number" 
                    required 
                    placeholder="kg" 
                    value={formData.weight}
                    onChange={(e) => setFormData({...formData, weight: e.target.value})}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-1">
                    Gender *
                  </label>
                  <select 
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value})}
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500 bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
              </div>

              {/* Yoga Level & WhatsApp */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-1">
                    Yoga Experience Level *
                  </label>
                  <select 
                    value={formData.experience}
                    onChange={(e) => setFormData({...formData, experience: e.target.value})}
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500 bg-white"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest-900 mb-1">
                    WhatsApp Number (with country code) *
                  </label>
                  <input 
                    type="tel" 
                    required 
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                    placeholder="+91 9876543210"
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
                  />
                </div>
              </div>

              {/* Goal */}
              <div>
                <label className="block text-xs font-semibold text-forest-900 mb-1">
                  Goal Behind Joining *
                </label>
                <textarea 
                  rows="2"
                  required
                  value={formData.goal}
                  onChange={(e) => setFormData({...formData, goal: e.target.value})}
                  placeholder="e.g. Stress relief, sleep healing, posture correction, weight management, stamina..."
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
                ></textarea>
              </div>

              {/* Payment Section */}
              <div className="p-4 bg-[#F8FAF7] rounded-2xl border border-sage-300 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-forest-900 uppercase tracking-wide">
                    Payment Details
                  </span>
                  <span className="text-xs font-bold text-emerald-700">
                    Pay: {currentPlanDetails.price}
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-sage-200 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-sage-600 block">UPI ID (GPay / PhonePe / Paytm):</span>
                    <span className="text-xs font-mono font-bold text-forest-900">{INSTRUCTOR_INFO.payment.upiId}</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => copyToClipboard(INSTRUCTOR_INFO.payment.upiId, 'upi')}
                    className="text-xs bg-sage-100 hover:bg-sage-200 text-forest-900 px-3 py-1.5 rounded-lg font-medium transition"
                  >
                    {copiedUPI ? '✓ Copied!' : 'Copy UPI'}
                  </button>
                </div>

                <div className="bg-white p-3 rounded-xl border border-sage-200 flex items-center justify-between">
                  <div className="text-xs text-forest-900 space-y-0.5">
                    <p><strong>Name:</strong> {INSTRUCTOR_INFO.payment.accountHolder}</p>
                    <p><strong>Bank:</strong> {INSTRUCTOR_INFO.payment.bankName}</p>
                    <p><strong>A/C:</strong> {INSTRUCTOR_INFO.payment.accountNumber} &bull; <strong>IFSC:</strong> {INSTRUCTOR_INFO.payment.ifsc}</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => copyToClipboard(INSTRUCTOR_INFO.payment.accountNumber, 'bank')}
                    className="text-xs bg-sage-100 hover:bg-sage-200 text-forest-900 px-3 py-1.5 rounded-lg font-medium transition"
                  >
                    {copiedBank ? '✓ Copied!' : 'Copy A/C'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-forest-900 mb-1">
                      Payment UTR / Ref Number *
                    </label>
                    <input 
                      type="text" 
                      required
                      placeholder="12-digit UTR number"
                      value={formData.utr}
                      onChange={(e) => setFormData({...formData, utr: e.target.value})}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-sage-300 focus:outline-none focus:border-sage-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-forest-900 mb-1">
                      Payment Screenshot Proof *
                    </label>
                    <input 
                      type="file" 
                      accept="image/*,.pdf"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setFormData({...formData, screenshotFileName: e.target.files[0].name});
                        }
                      }}
                      className="w-full text-[11px] text-sage-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sage-200 file:text-forest-900 hover:file:bg-sage-300 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button 
                type="submit"
                className="w-full bg-sage-500 hover:bg-sage-600 text-white font-medium py-3 rounded-full text-sm transition shadow-md flex items-center justify-center gap-2"
              >
                <span>Submit Registration & Confirm</span>
                <span>&rarr;</span>
              </button>

            </form>
          </div>
        ) : (
          /* Success Screen */
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl">
              ✓
            </div>
            <h3 className="font-serif text-2xl font-bold uppercase text-forest-900">
              Registration Received!
            </h3>
            <p className="text-xs sm:text-sm text-sage-700 max-w-md mx-auto">
              Thank you, <strong>{formData.fullName}</strong>. As mentioned, you will be directly added to the Google Meet WhatsApp group within 48 hours.
            </p>

            <div className="p-4 bg-sage-100 rounded-2xl max-w-sm mx-auto text-xs text-left space-y-1.5 border border-sage-200">
              <p><strong>Plan:</strong> {currentPlanDetails.label} ({currentPlanDetails.price})</p>
              <p><strong>Batch:</strong> {INSTRUCTOR_INFO.batchTiming} (Google Meet)</p>
              <p><strong>WhatsApp:</strong> {formData.whatsapp}</p>
              <p><strong>UTR Ref:</strong> {formData.utr || 'Pending verification'}</p>
            </div>

            <div className="pt-2 flex flex-col gap-2 max-w-sm mx-auto">
              <button 
                onClick={handleWhatsAppRedirect}
                className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold py-3 rounded-full text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-sm"
              >
                <i data-lucide="message-circle" className="w-4 h-4"></i>
                <span>Confirm Instant On WhatsApp &rarr;</span>
              </button>

              <button 
                onClick={onClose}
                className="w-full py-2.5 rounded-full border border-sage-300 text-xs text-forest-900 hover:bg-sage-100 transition"
              >
                Done / Back to Website
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

