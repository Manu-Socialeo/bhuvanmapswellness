/**
 * Bhuvan Maps Wellness - Floating Yogic AI Assistant Chatbot
 * Authentic Mysore Classical Yoga Guide & Virtual Concierge
 * 
 * Features:
 * - Floating circular toggle button with Bhuvan's avatar, pulse badge & tooltip
 * - Authentic Mysore Sage (#6CA382) & Deep Forest (#162E21) aesthetic matching homepage
 * - Dual-layer intelligence: Cloudflare Edge / Groq API with robust client-side knowledge fallback
 * - Comprehensive knowledge base (Founder, timings, plans, YouPI-PG, LMS vault, research articles)
 * - 1-click interactive action buttons (Enroll Now, WhatsApp, View Plans, LMS Vault)
 * - Responsive mobile-friendly bottom-sheet / modal
 * - Harmonious soft yogic chime & persistence
 */

(function () {
  'use strict';

  // Prevent multiple initializations
  if (window.__BHUVAN_CHATBOT_INITIALIZED__) return;
  window.__BHUVAN_CHATBOT_INITIALIZED__ = true;

  // ---------------------------------------------------------------------------
  // 1. CONFIGURATION & STATE
  // ---------------------------------------------------------------------------
  function resolveAsset(relPath) {
    const cleanRel = relPath.replace(/^\//, '');
    if (window.location.protocol === 'file:') {
      if (window.location.pathname.includes('/blogs/') || 
          window.location.pathname.includes('/gallery/') || 
          window.location.pathname.includes('/terms/') || 
          window.location.pathname.includes('/privacy/')) {
        return '../' + cleanRel;
      }
      return cleanRel;
    }
    return '/' + cleanRel;
  }

  const CONFIG = {
    instructorName: "Bhuvan H L",
    credentials: "Certified 500-hr YTTC (Yoga with Srinatha Mysuru) • 2 Plus Years Athletic Conditioning",
    studio: "Bhuvan Maps Wellness • Mysore Classical Yoga Tradition",
    timing: "Monday to Friday • 5:45 AM - 6:45 AM IST (Live on Google Meet)",
    whatsappNumber: "916364215251",
    whatsappDisplay: "+91 63642 15251",
    email: "bhuvanyoga@bhuvanmapswellness.com",
    upiVpa: "bhuvanhl2000-2@okhdfcbank",
    bankName: "Canara Bank",
    bankAccount: "17162010035300",
    bankIfsc: "CNRB0011716",
    bankHolder: "BHUVAN H L",
    plans: {
      "1-month": { name: "1-Month Live Google Meet", price: "₹2,000", original: "₹4,000", discount: "50% OFF" },
      "3-month": { name: "3-Month Transformation", price: "₹5,000", monthly: "₹1,667/mo", original: "₹12,000", discount: "60% OFF" },
      "6-month": { name: "6-Month Mastery VIP", price: "₹8,000", monthly: "₹1,333/mo", original: "₹24,000", discount: "67% OFF" }
    },
    apiEndpoint: "/api/ai/chat",
    avatarUrl: resolveAsset("images/about_bhuvan_studio.jpg"),
    fallbackAvatarUrl: resolveAsset("images/logo_badge.png")
  };

  const STATE = {
    isOpen: false,
    soundEnabled: true,
    isTyping: false,
    history: []
  };

  // ---------------------------------------------------------------------------
  // 2. STYLES (SCOPED CSS INJECTION)
  // ---------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('bhuvan-chatbot-styles')) return;

    const style = document.createElement('style');
    style.id = 'bhuvan-chatbot-styles';
    style.textContent = `
      :root {
        --bm-forest: #162E21;
        --bm-forest-deep: #0D1C14;
        --bm-forest-light: #254634;
        --bm-sage-50: #F4F7F2;
        --bm-sage-100: #EAF1E9;
        --bm-sage-200: #D5E3D5;
        --bm-sage-300: #B8CEB8;
        --bm-sage-500: #6CA382;
        --bm-sage-600: #538466;
        --bm-sage-700: #416750;
        --bm-sage-800: #355241;
        --bm-cream: #F4F7F2;
        --bm-text: #162E21;
        --bm-text-muted: #416750;
        --bm-white: #FFFFFF;
        --bm-shadow-xl: 0 20px 45px -10px rgba(22, 46, 33, 0.22), 0 8px 20px -6px rgba(0, 0, 0, 0.08);
        --bm-shadow-button: 0 8px 22px -4px rgba(22, 46, 33, 0.35), 0 4px 10px -2px rgba(0, 0, 0, 0.12);
      }

      /* Chatbot Floating Trigger Container */
      #bm-chat-widget-root {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 99990;
        font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }

      @media (max-width: 1023px) {
        #bm-chat-widget-root {
          bottom: 84px;
          right: 18px;
        }
      }

      /* Trigger Button */
      .bm-chat-trigger-btn {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: linear-gradient(145deg, var(--bm-forest) 0%, var(--bm-forest-deep) 100%);
        border: 2px solid var(--bm-sage-500);
        box-shadow: var(--bm-shadow-button);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        user-select: none;
        outline: none;
        padding: 0;
      }

      .bm-chat-trigger-btn:hover {
        transform: scale(1.08) translateY(-2px);
        box-shadow: 0 14px 30px -4px rgba(22, 46, 33, 0.45), 0 6px 14px -2px rgba(108, 163, 130, 0.35);
      }

      .bm-chat-trigger-btn:active {
        transform: scale(0.96) translateY(0);
      }

      .bm-trigger-avatar-wrap {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
      }

      .bm-trigger-avatar {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center top;
        transition: transform 0.3s ease;
      }

      .bm-trigger-icon-close {
        display: none;
        color: var(--bm-sage-500);
        transition: transform 0.3s ease;
      }

      .bm-chat-trigger-btn.bm-open .bm-trigger-avatar-wrap {
        display: none;
      }

      .bm-chat-trigger-btn.bm-open .bm-trigger-icon-close {
        display: flex;
        transform: rotate(90deg);
      }

      /* Online Status Indicator */
      .bm-online-badge {
        position: absolute;
        top: 1px;
        right: 1px;
        width: 15px;
        height: 15px;
        background-color: #10B981;
        border: 2.5px solid #FFFFFF;
        border-radius: 50%;
        z-index: 2;
      }

      .bm-online-ping {
        position: absolute;
        inset: -2px;
        border-radius: 50%;
        background-color: #10B981;
        opacity: 0.75;
        animation: bmPing 2s cubic-bezier(0, 0, 0.2, 1) infinite;
      }

      @keyframes bmPing {
        75%, 100% {
          transform: scale(2.2);
          opacity: 0;
        }
      }

      /* Floating Tooltip */
      .bm-chat-tooltip {
        position: absolute;
        right: 74px;
        top: 50%;
        transform: translateY(-50%);
        background: rgba(11, 59, 44, 0.95);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        color: #FFFFFF;
        padding: 8px 14px;
        border-radius: 30px;
        font-size: 12.5px;
        font-weight: 600;
        letter-spacing: 0.2px;
        white-space: nowrap;
        box-shadow: 0 8px 24px rgba(22, 46, 33, 0.25);
        border: 1px solid rgba(108, 163, 130, 0.4);
        display: flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
        transition: opacity 0.3s ease, transform 0.3s ease;
        pointer-events: auto;
      }

      .bm-chat-tooltip:hover {
        background: var(--bm-forest);
        border-color: var(--bm-sage-500);
      }

      .bm-chat-tooltip::after {
        content: '';
        position: absolute;
        top: 50%;
        right: -6px;
        transform: translateY(-50%);
        border-width: 6px 0 6px 6px;
        border-style: solid;
        border-color: transparent transparent transparent rgba(11, 59, 44, 0.95);
      }

      .bm-chat-tooltip.bm-hidden {
        opacity: 0;
        transform: translateY(-50%) scale(0.9);
        pointer-events: none;
      }

      /* -------------------------------------------------------------------- */
      /* CHAT MODAL CONTAINER                                                 */
      /* -------------------------------------------------------------------- */
      .bm-chat-modal {
        position: fixed;
        bottom: 98px;
        right: 24px;
        width: 395px;
        max-width: calc(100vw - 32px);
        height: 610px;
        max-height: calc(100vh - 120px);
        background: #FFFFFF;
        border-radius: 24px;
        box-shadow: var(--bm-shadow-xl);
        border: 1px solid rgba(108, 163, 130, 0.3);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        z-index: 99995;
        opacity: 0;
        transform: translateY(20px) scale(0.96);
        pointer-events: none;
        transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }

      .bm-chat-modal.bm-open {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }

      @media (max-width: 640px) {
        .bm-chat-modal {
          right: 12px;
          left: 12px;
          bottom: 16px;
          width: auto;
          max-width: none;
          height: calc(100vh - 32px);
          max-height: 640px;
          border-radius: 20px;
        }
      }

      /* Modal Header */
      .bm-modal-header {
        background: linear-gradient(135deg, var(--bm-forest) 0%, #162E21 50%, var(--bm-forest-deep) 100%);
        padding: 16px 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 2px solid var(--bm-sage-500);
        position: relative;
        flex-shrink: 0;
      }

      .bm-header-info {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .bm-header-avatar-ring {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 2px solid var(--bm-sage-500);
        padding: 1.5px;
        background: rgba(255, 255, 255, 0.1);
        position: relative;
        flex-shrink: 0;
      }

      .bm-header-avatar {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
        object-position: center top;
        display: block;
      }

      .bm-header-titles {
        display: flex;
        flex-direction: column;
      }

      .bm-header-title {
        font-family: 'Cormorant Garamond', 'Playfair Display', Georgia, serif;
        font-size: 19px;
        font-weight: 600;
        text-transform: uppercase;
        color: #FFFFFF;
        letter-spacing: 0.08em;
        display: flex;
        align-items: center;
        gap: 6px;
        line-height: 1.2;
      }

      .bm-om-symbol {
        color: var(--bm-sage-500);
        font-size: 15px;
      }

      .bm-header-status {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 11px;
        color: #E2E8F0;
        margin-top: 3px;
        font-weight: 500;
      }

      .bm-header-status-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background-color: #10B981;
        display: inline-block;
      }

      .bm-header-controls {
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .bm-header-btn {
        background: transparent;
        border: none;
        color: rgba(255, 255, 255, 0.85);
        cursor: pointer;
        padding: 6px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .bm-header-btn:hover {
        background: rgba(255, 255, 255, 0.15);
        color: var(--bm-sage-300);
      }

      /* -------------------------------------------------------------------- */
      /* CHAT BODY & MESSAGE FEED                                             */
      /* -------------------------------------------------------------------- */
      .bm-chat-body {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        background: var(--bm-sage-50);
        display: flex;
        flex-direction: column;
        gap: 14px;
        scroll-behavior: smooth;
      }

      .bm-chat-body::-webkit-scrollbar {
        width: 5px;
      }

      .bm-chat-body::-webkit-scrollbar-thumb {
        background: var(--bm-sage-200);
        border-radius: 4px;
      }

      .bm-chat-body::-webkit-scrollbar-thumb:hover {
        background: var(--bm-sage-500);
      }

      /* Date / Badge separator */
      .bm-date-separator {
        text-align: center;
        font-size: 10.5px;
        color: var(--bm-text-muted);
        text-transform: uppercase;
        letter-spacing: 0.8px;
        margin: 4px 0;
        position: relative;
        font-weight: 600;
      }

      /* Message Groups */
      .bm-msg-row {
        display: flex;
        gap: 8px;
        align-items: flex-end;
        animation: bmFadeIn 0.25s ease-out forwards;
      }

      @keyframes bmFadeIn {
        from {
          opacity: 0;
          transform: translateY(8px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .bm-msg-row.bm-bot {
        align-self: flex-start;
        max-width: 90%;
      }

      .bm-msg-row.bm-user {
        align-self: flex-end;
        flex-direction: row-reverse;
        max-width: 85%;
      }

      .bm-msg-avatar {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        overflow: hidden;
        flex-shrink: 0;
        border: 1px solid var(--bm-sage-500);
        margin-bottom: 2px;
      }

      .bm-msg-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .bm-msg-bubble {
        padding: 11px 15px;
        border-radius: 18px;
        font-size: 13px;
        line-height: 1.55;
        position: relative;
        word-break: break-word;
      }

      .bm-msg-row.bm-bot .bm-msg-bubble {
        background: #FFFFFF;
        color: var(--bm-text);
        border-bottom-left-radius: 4px;
        border: 1px solid rgba(220, 232, 221, 0.8);
        box-shadow: 0 2px 8px rgba(11, 59, 44, 0.05);
      }

      .bm-msg-row.bm-user .bm-msg-bubble {
        background: linear-gradient(135deg, var(--bm-forest) 0%, var(--bm-forest-light) 100%);
        color: #FFFFFF;
        border-bottom-right-radius: 4px;
        box-shadow: 0 4px 12px rgba(11, 59, 44, 0.2);
      }

      .bm-msg-bubble p {
        margin: 0 0 6px 0;
      }

      .bm-msg-bubble p:last-child {
        margin-bottom: 0;
      }

      .bm-msg-bubble ul, .bm-msg-bubble ol {
        margin: 4px 0 8px 16px;
        padding: 0;
      }

      .bm-msg-bubble li {
        margin-bottom: 3px;
      }

      .bm-msg-bubble strong {
        color: var(--bm-forest-deep);
        font-weight: 700;
      }

      .bm-msg-row.bm-user .bm-msg-bubble strong {
        color: var(--bm-sage-300);
      }

      .bm-msg-time {
        font-size: 9.5px;
        color: var(--bm-text-muted);
        margin-top: 4px;
        text-align: right;
        display: block;
        opacity: 0.8;
      }

      .bm-msg-row.bm-user .bm-msg-time {
        color: rgba(255, 255, 255, 0.7);
      }

      /* Action Buttons inside Bot Message */
      .bm-actions-container {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-top: 10px;
        padding-top: 8px;
        border-top: 1px solid var(--bm-sage-100);
      }

      .bm-action-btn {
        background: var(--bm-sage-100);
        color: var(--bm-forest);
        border: 1px solid var(--bm-sage-200);
        padding: 8px 12px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        transition: all 0.2s ease;
        text-decoration: none;
      }

      .bm-action-btn:hover {
        background: var(--bm-forest);
        color: #FFFFFF;
        border-color: var(--bm-forest);
        transform: translateY(-1px);
        box-shadow: 0 4px 10px rgba(11, 59, 44, 0.15);
      }

      .bm-action-btn.bm-primary-action {
        background: var(--bm-forest);
        color: #FFFFFF;
        border-color: var(--bm-sage-500);
      }

      .bm-action-btn.bm-primary-action:hover {
        background: var(--bm-forest-deep);
        box-shadow: 0 4px 12px rgba(108, 163, 130, 0.35);
      }

      .bm-action-btn.bm-whatsapp-action {
        background: #25D366;
        color: #FFFFFF;
        border-color: #25D366;
      }

      .bm-action-btn.bm-whatsapp-action:hover {
        background: #1EBE5D;
        box-shadow: 0 4px 12px rgba(37, 211, 102, 0.3);
      }

      /* Quick-Prompt Suggestion Chips Tray */
      .bm-chips-tray {
        padding: 8px 16px 12px;
        background: var(--bm-sage-50);
        border-top: 1px solid rgba(220, 232, 221, 0.5);
        display: flex;
        gap: 6px;
        overflow-x: auto;
        white-space: nowrap;
        scrollbar-width: none;
        flex-shrink: 0;
      }

      .bm-chips-tray::-webkit-scrollbar {
        display: none;
      }

      .bm-chip {
        background: #FFFFFF;
        color: var(--bm-forest);
        border: 1px solid var(--bm-sage-200);
        border-radius: 20px;
        padding: 5px 11px;
        font-size: 11.5px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      }

      .bm-chip:hover {
        background: var(--bm-forest);
        color: #FFFFFF;
        border-color: var(--bm-forest);
        transform: translateY(-1px);
        box-shadow: 0 3px 8px rgba(11, 59, 44, 0.15);
      }

      /* Typing Indicator */
      .bm-typing-indicator {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 10px 14px;
        background: #FFFFFF;
        border-radius: 18px;
        border-bottom-left-radius: 4px;
        border: 1px solid var(--bm-sage-200);
        width: fit-content;
      }

      .bm-typing-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background-color: var(--bm-sage-500);
        animation: bmTypingBounce 1.4s infinite ease-in-out both;
      }

      .bm-typing-dot:nth-child(1) { animation-delay: -0.32s; }
      .bm-typing-dot:nth-child(2) { animation-delay: -0.16s; }

      @keyframes bmTypingBounce {
        0%, 80%, 100% {
          transform: scale(0);
          opacity: 0.4;
        }
        40% {
          transform: scale(1);
          opacity: 1;
          background-color: var(--bm-sage-500);
        }
      }

      /* -------------------------------------------------------------------- */
      /* CHAT INPUT AREA                                                      */
      /* -------------------------------------------------------------------- */
      .bm-chat-input-bar {
        padding: 10px 14px;
        background: #FFFFFF;
        border-top: 1px solid var(--bm-sage-200);
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }

      .bm-input-wrapper {
        flex: 1;
        position: relative;
        display: flex;
        align-items: center;
      }

      .bm-chat-input {
        width: 100%;
        padding: 9px 14px;
        padding-right: 36px;
        border-radius: 22px;
        border: 1.5px solid var(--bm-sage-200);
        background: var(--bm-sage-50);
        font-size: 13px;
        color: var(--bm-text);
        font-family: inherit;
        outline: none;
        transition: all 0.2s ease;
      }

      .bm-chat-input:focus {
        border-color: var(--bm-forest);
        background: #FFFFFF;
        box-shadow: 0 0 0 3px rgba(11, 59, 44, 0.1);
      }

      .bm-chat-input::placeholder {
        color: #8C9E92;
        font-size: 12.5px;
      }

      .bm-send-btn {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: var(--bm-sage-500);
        border: none;
        color: #FFFFFF;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        flex-shrink: 0;
        outline: none;
      }

      .bm-send-btn:hover:not(:disabled) {
        transform: scale(1.06);
        background: var(--bm-sage-600);
        box-shadow: 0 4px 12px rgba(108, 163, 130, 0.35);
      }

      .bm-send-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        background: var(--bm-sage-200);
        border-color: var(--bm-sage-200);
        color: var(--bm-text-muted);
      }

      /* Footer note */
      .bm-chat-footer-note {
        padding: 4px 14px 6px;
        background: #FFFFFF;
        text-align: center;
        font-size: 10px;
        color: var(--bm-text-muted);
        letter-spacing: 0.2px;
        border-top: 1px solid rgba(0, 0, 0, 0.03);
      }
    `;

    document.head.appendChild(style);
  }

  // ---------------------------------------------------------------------------
  // 3. SOUND SYNTHESIZER (PEACEFUL YOGIC BOWL FREQUENCY)
  // ---------------------------------------------------------------------------
  function playPeacefulChime() {
    if (!STATE.soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Harmonic singing bowl frequencies: 528 Hz (love/healing) & 1056 Hz overtone
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(528, now); // Love frequency / DNA restoration
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1056, now); // Overtone

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.85);
      osc2.stop(now + 0.85);
    } catch (e) {
      // Audio autoplay policy or device restriction
    }
  }

  // ---------------------------------------------------------------------------
  // 4. KNOWLEDGE BASE & INTENT ENGINE (CLIENT-SIDE BRAIN)
  // ---------------------------------------------------------------------------
  const KNOWLEDGE_RESPONSES = [
    {
      id: "class_timings",
      triggers: ["timing", "timings", "time", "schedule", "when are classes", "what time", "morning batch", "5:45", "hours", "daily"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ Live Class Schedule & Timings:**\n\n` +
          `• **Days:** Monday to Friday (5 days a week, 20+ live classes per month)\n` +
          `• **Timing:** **5:45 AM – 6:45 AM IST** (Indian Standard Time)\n` +
          `• **Platform:** Google Meet Live Interactive Video\n\n` +
          `**Daily 60-Minute Class Breakdown:**\n` +
          `1. *05:45 – 05:55 AM:* Sukshma Vyayama (joint loosening & breath awakening)\n` +
          `2. *05:55 – 06:15 AM:* Classical Mysore Surya Namaskar & dynamic Vinyasa flows\n` +
          `3. *06:15 – 06:30 AM:* Hatha Asana holds, posture alignment & spine decompression\n` +
          `4. *06:30 – 06:40 AM:* Pranayama (Anulom Vilom, Kapalabhati, Bhramari)\n` +
          `5. *06:40 – 06:45 AM:* Restorative Yoga Nidra & Shavasana sound healing\n\n` +
          `Every student is observed live by **Bhuvan H L** with real-time verbal alignment feedback.`,
        actions: [
          { label: "🧘 Join 2026 Morning Batch (₹2,000)", type: "register", plan: "1-month", primary: true },
          { label: "💬 Confirm Timings on WhatsApp", type: "whatsapp", text: "Hari Om Bhuvan Ji, I would like to join the 5:45 AM Google Meet morning batch." }
        ]
      })
    },
    {
      id: "pricing_2000_plan",
      triggers: ["2000", "2,000", "1 month", "one month", "monthly plan", "starter plan", "tell me about the ₹2,000 plan", "tell me about 2000"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ 1-Month Live Google Meet Membership:**\n\n` +
          `• **Special 2026 Offer:** **₹2,000/- only** *(50% discount from original ₹4,000)*\n` +
          `• **Duration:** 30 Days (20 Interactive Live Classes, Mon-Fri)\n` +
          `• **What's Included:**\n` +
          `  - Daily 5:45 AM – 6:45 AM IST live classes on Google Meet\n` +
          `  - Real-time posture adjustments and alignment guidance directly from Bhuvan H L\n` +
          `  - Dedicated WhatsApp community support group\n` +
          `  - Breathing techniques (Pranayama) & guided deep relaxation\n` +
          `  - Zero transaction fee payment via **YouPI-PG** direct settlement\n\n` +
          `*Pro-tip:* If you want full 24/7 access to the **LMS Video Vault** recordings, our **3-Month Transformation (₹5,000)** is the most popular choice!`,
        actions: [
          { label: "✨ Enroll in 1-Month Plan (₹2,000)", type: "register", plan: "1-month", primary: true },
          { label: "🌟 Upgrade to 3-Month (₹5,000)", type: "register", plan: "3-month" },
          { label: "💳 View Payment & UPI Details", type: "trigger_query", query: "Payment & UPI details" }
        ]
      })
    },
    {
      id: "all_pricing_plans",
      triggers: ["pricing", "price", "fees", "cost", "plans", "subscription", "how much", "membership", "package", "rate", "discount", "offer"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ 2026 New Year Membership Plans (50% Off Active):**\n\n` +
          `**1. 1-Month Live Google Meet:** **₹2,000/-** *(was ₹4,000)*\n` +
          `  • 20 Live interactive morning classes with real-time posture corrections\n` +
          `  • Daily 5:45 AM – 6:45 AM IST + student WhatsApp group\n\n` +
          `**2. 3-Month Transformation (Most Popular):** **₹5,000/-** *(₹1,667/mo, saves 60%)*\n` +
          `  • 60+ Live interactive morning sessions\n` +
          `  • **Full 24/7 LMS Video Vault access** (stream recorded classes anytime)\n` +
          `  • Yogic diet & lifestyle consultation + habit tracker\n\n` +
          `**3. 6-Month Mastery VIP:** **₹8,000/-** *(just ₹1,333/mo, VIP Tier)*\n` +
          `  • Complete 6-month live batch access + 24/7 LMS Vault\n` +
          `  • Monthly 1-on-1 personal posture review directly with Bhuvan H L\n\n` +
          `*We also offer Alternative Days and Custom 1-on-1 Personal Transformation plans.*`,
        actions: [
          { label: "🌟 Join 3-Month Transformation (₹5,000)", type: "register", plan: "3-month", primary: true },
          { label: "🧘 Join 1-Month Starter (₹2,000)", type: "register", plan: "1-month" },
          { label: "👑 Choose 6-Month Mastery (₹8,000)", type: "register", plan: "6-month" },
          { label: "💬 Inquire on WhatsApp", type: "whatsapp", text: "Hari Om Bhuvan Ji! I would like to choose a membership plan." }
        ]
      })
    },
    {
      id: "google_meet_works",
      triggers: ["google meet", "how does google meet", "how it works", "interactive", "online class", "camera", "live session", "two way", "how classes work"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ How Our Live Google Meet Classes Work:**\n\n` +
          `Unlike pre-recorded videos or passive webinars, Bhuvan Maps Wellness provides a **truly live, interactive studio experience**:\n\n` +
          `1. **Private Access Link:** You receive a secure Google Meet link before class.\n` +
          `2. **Two-Way Video:** Students position their phones, laptops, or tablets showing their yoga mat.\n` +
          `3. **Dual-Screen Live Observation:** Bhuvan H L observes every participant on dual high-resolution studio monitors.\n` +
          `4. **Real-Time Corrections:** Bhuvan calls you by name with specific verbal adjustments (*"Keep your elbows tucked in", "Ground your heels in Downward Dog", "Soften your shoulders"*).\n` +
          `5. **Warm Community:** Q&A at the end of class to ask questions about your body, joint comfort, or breathwork.\n\n` +
          `You get the discipline and accountability of an authentic Mysore shala from the comfort of your home!`,
        actions: [
          { label: "🚀 Join Morning Batch on Google Meet", type: "register", plan: "1-month", primary: true },
          { label: "💬 Ask Bhuvan a Setup Question", type: "whatsapp", text: "Hari Om Bhuvan Ji! How should I set up my phone/mat for the Google Meet class?" }
        ]
      })
    },
    {
      id: "beginners_suitability",
      triggers: ["beginner", "beginners", "stiff", "flexible", "flexibility", "can beginners join", "never done yoga", "age", "old", "starter", "first time"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ Absolutely, beginners are warmly welcome!**\n\n` +
          `You do **not** need to be flexible to start yoga — yoga is the science of *becoming* supple, calm, and aligned.\n\n` +
          `• **Gentle Progressions:** Bhuvan H L provides step-by-step modifications for every single asana.\n` +
          `• **Props & Variations:** We guide you on using simple home props (yoga blocks, a strap, or folded blankets) to protect your joints.\n` +
          `• **Zero Ego, Zero Judgment:** You practice at your body's natural threshold without strain.\n` +
          `• **All Age Groups:** Our practitioners range from young working professionals to practitioners in their 50s and 60s overcoming stiffness and back pain.\n\n` +
          `Start with an open heart, and within 14 days you will feel a dramatic increase in energy, mobility, and peaceful sleep!`,
        actions: [
          { label: "🌿 Start as a Beginner (₹2,000)", type: "register", plan: "1-month", primary: true },
          { label: "💬 Message Bhuvan on WhatsApp", type: "whatsapp", text: "Hari Om Bhuvan Ji, I am a complete beginner and would like to start yoga." }
        ]
      })
    },
    {
      id: "bhuvan_founder_profile",
      triggers: ["bhuvan", "instructor", "founder", "teacher", "srinatha", "who is bhuvan", "qualification", "experience", "credentials", "bio", "about"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ Meet Your Instructor — Bhuvan H L:**\n\n` +
          `• **Certification:** **500-hour YTTC** (Yoga Teacher Training Certification) from the world-renowned *Yoga with Srinatha Mysuru*.\n` +
          `• **Experience:** **2 plus years** of dedicated professional experience in sports fitness, athletic conditioning, and yogic science.\n` +
          `• **Lineage:** Rooted in the pure classical Mysore yoga tradition of Mysuru, Karnataka, India (the global birthplace of Ashtanga).\n` +
          `• **Specialization:** Hatha yoga, dynamic Vinyasa sequencing, Pranayama breath mastery, guided Yoga Nidra, and therapeutic posture correction.\n` +
          `• **Philosophy:** Yoga is not just physical gymnastics — it is a conscious journey to decompress the spine, balance hormones, and silence the restless mind.\n\n` +
          `Bhuvan personally leads every live class and reviews your posture progression.`,
        actions: [
          { label: "🧘 Practice with Bhuvan (Enroll Now)", type: "register", plan: "3-month", primary: true },
          { label: "💬 Connect with Bhuvan Directly", type: "whatsapp", text: "Hari Om Bhuvan Ji, I would love to connect and learn more about your teachings." }
        ]
      })
    },
    {
      id: "payment_youpi",
      triggers: ["payment", "pay", "upi", "youpi", "gpay", "google pay", "phonepe", "paytm", "bank", "account", "ifsc", "transfer", "canara", "qr"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ YouPI-PG Zero-Fee Direct Payment Gateway:**\n\n` +
          `We support seamless, 100% zero transaction fee direct UPI & Bank settlements:\n\n` +
          `**Direct UPI Transfer (GPay, PhonePe, Paytm, BHIM):**\n` +
          `• **Primary UPI VPA:** \`bhuvanhl2000-2@okhdfcbank\`\n` +
          `• **Payee Name:** BHUVAN H L\n\n` +
          `**Direct Bank Transfer (NEFT / IMPS / RTGS):**\n` +
          `• **Bank:** Canara Bank\n` +
          `• **Account Name:** BHUVAN H L\n` +
          `• **Account No:** \`17162010035300\`\n` +
          `• **IFSC Code:** \`CNRB0011716\`\n\n` +
          `*After payment, your Google Meet batch link is sent instantly via WhatsApp & Email.*`,
        actions: [
          { label: "🚀 Proceed to Register & Pay", type: "register", plan: "3-month", primary: true },
          { label: "💬 Send Payment Proof on WhatsApp", type: "whatsapp", text: "Hari Om Bhuvan Ji! I have made the payment. Sharing my screenshot here." }
        ]
      })
    },
    {
      id: "lms_vault",
      triggers: ["lms", "video vault", "recordings", "vault", "missed class", "recorded", "24/7", "videos", "library"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ 24/7 LMS Video Vault:**\n\n` +
          `Our exclusive LMS Video Vault is included with the **3-Month (₹5,000)** and **6-Month (₹8,000)** memberships:\n\n` +
          `• **24/7 On-Demand Streaming:** High-definition recordings of daily morning sessions so you never fall behind if you travel or have an early meeting.\n` +
          `• **Specialized Modules:**\n` +
          `  - Morning Sun Salutations & Mysore Breath Awakening\n` +
          `  - Deep Hatha Hip Opening & Posture Alignment\n` +
          `  - Pranayama Masterclass (Anulom Vilom, Bhastrika, Sheetali)\n` +
          `  - Nervous System Reset & Yoga Nidra\n` +
          `• **Protected Streaming:** Anti-download encrypted stream with zero ads and clear step-by-step guidance.`,
        actions: [
          { label: "🌟 Get Full LMS Vault Access (₹5,000)", type: "register", plan: "3-month", primary: true },
          { label: "🎥 Explore LMS Section on Page", type: "scroll", target: "#lms" }
        ]
      })
    },
    {
      id: "research_gallery",
      triggers: ["research", "article", "articles", "journal", "gallery", "workshop", "studies", "evidence", "science", "benefits of yoga"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ Scientific Research & Mysore Workshop Gallery:**\n\n` +
          `At Bhuvan Maps Wellness, classical yogic tradition meets modern scientific inquiry:\n\n` +
          `• **20 Published Research Articles:** In-depth studies on autonomic nervous system regulation, spinal decompression, vagus nerve stimulation, and hormonal balance through Mysore yoga.\n` +
          `• **Workshop Gallery:** Captures live posture alignment workshops, Mysore retreats, and personal transformation milestones.\n\n` +
          `You can explore both sections directly on our website!`,
        actions: [
          { label: "📜 Read 20 Research Journal Articles", type: "link", url: "blogs/" },
          { label: "🖼️ View Mysore Workshop Gallery", type: "link", url: "gallery/" }
        ]
      })
    },
    {
      id: "whatsapp_contact",
      triggers: ["whatsapp", "contact", "phone", "email", "support", "call", "talk to bhuvan", "chat on whatsapp", "reach out"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ Direct Personal Support with Bhuvan H L:**\n\n` +
          `We believe in genuine personal connection. You can reach out directly anytime:\n\n` +
          `• **WhatsApp:** [${CONFIG.whatsappDisplay}](https://wa.me/${CONFIG.whatsappNumber})\n` +
          `• **Email:** [${CONFIG.email}](mailto:${CONFIG.email})\n` +
          `• **Studio Base:** Mysuru, Karnataka, India\n` +
          `• **Response Time:** Typically within 15–30 minutes during daytime hours.\n\n` +
          `Click below to open a direct WhatsApp chat with Bhuvan right now!`,
        actions: [
          { label: "💬 Chat with Bhuvan on WhatsApp", type: "whatsapp", text: "Hari Om Bhuvan Ji! I would like to speak with you regarding the yoga classes.", primary: true },
          { label: "🧘 Browse Membership Plans", type: "scroll", target: "#pricing" }
        ]
      })
    },
    {
      id: "health_benefits",
      triggers: ["back pain", "sciatica", "sleep", "insomnia", "stress", "weight", "weight loss", "anxiety", "belly fat", "spine", "neck", "hair", "skin", "benefits"],
      buildResponse: () => ({
        text: `**Hari Om! 🕉️ Therapeutic & Healing Benefits of Our Mysore Practice:**\n\n` +
          `Daily morning practice under Bhuvan's guidance targets root causes of modern physical and mental stress:\n\n` +
          `• **Spine & Back Health:** Systematic lumbar decompression, thoracic opening, and core activation relieve sciatica and desk-job slouching.\n` +
          `• **Deep Sleep & Insomnia Relief:** Classical Pranayama and Yoga Nidra activate the parasympathetic nervous system (Vagus nerve) to restore restorative REM cycles.\n` +
          `• **Healthy Metabolism & Weight Loss:** Dynamic Surya Namaskars stimulate digestion (*Jatharagni*) and burn visceral fat without joint impact.\n` +
          `• **Stress & Anxiety Relief:** Regulated breathing lowers cortisol, calming restless overthinking and mental fatigue.\n` +
          `• **Circulation & Vitality:** Inversions and breath retention enrich skin complexion and support hair root oxygenation.`,
        actions: [
          { label: "🌟 Join 3-Month Transformation (₹5,000)", type: "register", plan: "3-month", primary: true },
          { label: "💬 Discuss Your Health Goals with Bhuvan", type: "whatsapp", text: "Hari Om Bhuvan Ji, I have some health goals (back pain/stress/weight) I want to address through yoga." }
        ]
      })
    }
  ];

  function getFallbackResponse(query) {
    const clean = (query || "").toLowerCase().trim();

    // 1. Direct exact or substring matches in knowledge base
    for (const item of KNOWLEDGE_RESPONSES) {
      for (const trig of item.triggers) {
        if (clean.includes(trig)) {
          return item.buildResponse();
        }
      }
    }

    // 2. Default warm yogic welcome and guidance
    return {
      text: `**Hari Om! 🕉️ Namaste.**\n\n` +
        `Thank you for reaching out to **Bhuvan Maps Wellness**.\n\n` +
        `I can guide you on:\n` +
        `• **Morning Batch:** 5:45 AM – 6:45 AM IST on Google Meet (Mon–Fri)\n` +
        `• **Pricing:** 1-Month (₹2,000) & 3-Month Transformation (₹5,000)\n` +
        `• **Instructor:** Bhuvan H L (500-hr YTTC Mysore, 8+ yrs experience)\n` +
        `• **24/7 LMS Video Vault** & 20 Published Research Articles\n` +
        `• **Direct Support:** WhatsApp at **+91 63642 15251**\n\n` +
        `What would you like to know more about? You can choose a quick option below or type your question.`,
      actions: [
        { label: "⏰ Class Timings (5:45 AM)", type: "trigger_query", query: "What are the class timings?" },
        { label: "💰 1-Month Plan (₹2,000)", type: "trigger_query", query: "Tell me about the ₹2,000 plan" },
        { label: "💻 How Google Meet Works", type: "trigger_query", query: "How does Google Meet live class work?" },
        { label: "💬 Talk to Bhuvan on WhatsApp", type: "whatsapp", text: "Hari Om Bhuvan Ji! I have a question regarding Bhuvan Maps Wellness." }
      ]
    };
  }

  // ---------------------------------------------------------------------------
  // 5. BACKEND API CALL WITH TIMEOUT & CLIENT FALLBACK
  // ---------------------------------------------------------------------------
  async function queryAIBackend(question, history) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3800); // 3.8s timeout

    try {
      const res = await fetch(CONFIG.apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          question: question,
          history: history.slice(-4).map(m => ({
            role: m.sender === 'user' ? 'user' : 'assistant',
            content: m.text
          }))
        })
      });

      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (data && data.answer) {
          // Detect contextual actions
          const actions = [];
          const lowerAns = data.answer.toLowerCase();
          if (lowerAns.includes("2000") || lowerAns.includes("plan") || lowerAns.includes("enroll") || lowerAns.includes("price")) {
            actions.push({ label: "🧘 Enroll in 1-Month (₹2,000)", type: "register", plan: "1-month", primary: true });
            actions.push({ label: "🌟 Join 3-Month (₹5,000)", type: "register", plan: "3-month" });
          }
          if (lowerAns.includes("whatsapp") || lowerAns.includes("contact") || lowerAns.includes("bhuvan")) {
            actions.push({ label: "💬 Chat on WhatsApp", type: "whatsapp", text: "Hari Om Bhuvan Ji! Following up from our AI chat." });
          }
          if (lowerAns.includes("vault") || lowerAns.includes("recording") || lowerAns.includes("lms")) {
            actions.push({ label: "🎥 Explore LMS Video Vault", type: "scroll", target: "#lms" });
          }

          return { text: data.answer, actions };
        }
      }
    } catch (err) {
      // API call failed or timed out; seamless fallback
    } finally {
      clearTimeout(timeoutId);
    }

    return getFallbackResponse(question);
  }

  // ---------------------------------------------------------------------------
  // 6. UI RENDERING & DOM CONSTRUCTS
  // ---------------------------------------------------------------------------
  let elements = {};

  function formatMarkdown(text) {
    if (!text) return "";
    let safe = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Bold **text**
    safe = safe.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Italic *text*
    safe = safe.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Inline code `text`
    safe = safe.replace(/`([^`]+)`/g, '<code style="background:rgba(11,59,44,0.08);padding:1px 5px;border-radius:4px;font-family:monospace;font-size:90%;color:#162E21;">$1</code>');
    // Markdown links [text](url)
    safe = safe.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#162E21;font-weight:600;text-decoration:underline;">$1</a>');
    
    // Lists & paragraphs
    const lines = safe.split('\n');
    let inList = false;
    let html = '';

    for (let line of lines) {
      line = line.trim();
      if (!line) {
        if (inList) { html += '</ul>'; inList = false; }
        continue;
      }

      if (line.startsWith('• ') || line.startsWith('- ') || line.startsWith('* ')) {
        if (!inList) { html += '<ul style="margin:6px 0 6px 18px;padding:0;list-style-type:disc;">'; inList = true; }
        html += `<li style="margin-bottom:3px;">${line.substring(2)}</li>`;
      } else if (/^\d+\.\s/.test(line)) {
        if (inList) { html += '</ul>'; inList = false; }
        html += `<p style="margin:4px 0;">${line}</p>`;
      } else {
        if (inList) { html += '</ul>'; inList = false; }
        html += `<p style="margin:4px 0;">${line}</p>`;
      }
    }

    if (inList) html += '</ul>';
    return html;
  }

  function createWidgetDOM() {
    // Root container
    const root = document.createElement('div');
    root.id = 'bm-chat-widget-root';

    // Tooltip
    const tooltip = document.createElement('div');
    tooltip.className = 'bm-chat-tooltip';
    tooltip.innerHTML = `<span>Namaste! Ask Yoga AI</span> <span style="color:#6CA382;">🕉️</span>`;
    tooltip.onclick = () => toggleChatModal(true);

    // Auto-hide tooltip after 10 seconds or when hovered
    setTimeout(() => {
      if (!STATE.isOpen && tooltip) {
        tooltip.classList.add('bm-hidden');
      }
    }, 12000);

    // Trigger Button
    const triggerBtn = document.createElement('button');
    triggerBtn.className = 'bm-chat-trigger-btn';
    triggerBtn.setAttribute('aria-label', 'Toggle Bhuvan Yoga AI Assistant');
    triggerBtn.title = 'Ask Bhuvan Yoga AI';
    triggerBtn.innerHTML = `
      <div class="bm-trigger-avatar-wrap">
        <img src="${CONFIG.avatarUrl}" alt="Bhuvan H L" class="bm-trigger-avatar" onerror="this.onerror=null; this.src='${CONFIG.fallbackAvatarUrl}';" />
      </div>
      <div class="bm-online-badge">
        <div class="bm-online-ping"></div>
      </div>
      <div class="bm-trigger-icon-close">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </div>
    `;
    triggerBtn.onclick = () => toggleChatModal();

    // -------------------------------------------------------------------------
    // Chat Modal
    // -------------------------------------------------------------------------
    const modal = document.createElement('div');
    modal.className = 'bm-chat-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-labelledby', 'bm-chat-title');

    modal.innerHTML = `
      <!-- Header -->
      <div class="bm-modal-header">
        <div class="bm-header-info">
          <div class="bm-header-avatar-ring">
            <img src="${CONFIG.avatarUrl}" alt="Bhuvan H L" class="bm-header-avatar" onerror="this.onerror=null; this.src='${CONFIG.fallbackAvatarUrl}';" />
          </div>
          <div class="bm-header-titles">
            <div id="bm-chat-title" class="bm-header-title">
              <span>Bhuvan Yoga AI</span>
              <span class="bm-om-symbol">🕉️</span>
            </div>
            <div class="bm-header-status">
              <span class="bm-header-status-dot"></span>
              <span>Mysore Classical Yoga • Live AI</span>
            </div>
          </div>
        </div>
        <div class="bm-header-controls">
          <button id="bm-btn-sound" class="bm-header-btn" title="Toggle audio chime" aria-label="Toggle audio">
            <svg id="bm-sound-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            </svg>
          </button>
          <button id="bm-btn-reset" class="bm-header-btn" title="Reset conversation" aria-label="Reset conversation">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
              <path d="M3 3v5h5"></path>
            </svg>
          </button>
          <button id="bm-btn-close" class="bm-header-btn" title="Close chat" aria-label="Close chat">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <!-- Messages Feed -->
      <div id="bm-chat-messages" class="bm-chat-body"></div>

      <!-- Quick Suggestion Chips Tray -->
      <div id="bm-chips-tray" class="bm-chips-tray">
        <button class="bm-chip" data-query="What are the class timings?">⏰ Class Timings</button>
        <button class="bm-chip" data-query="Tell me about the ₹2,000 plan">💰 ₹2,000 Plan</button>
        <button class="bm-chip" data-query="How does Google Meet live class work?">💻 Google Meet Live</button>
        <button class="bm-chip" data-query="Can beginners join?">🧘 Can Beginners Join?</button>
        <button class="bm-chip" data-query="Payment & UPI details">💳 UPI & Payment</button>
        <button class="bm-chip" data-query="Talk to Bhuvan on WhatsApp">💬 WhatsApp Support</button>
      </div>

      <!-- Input Bar -->
      <div class="bm-chat-input-bar">
        <div class="bm-input-wrapper">
          <input 
            type="text" 
            id="bm-chat-input" 
            class="bm-chat-input" 
            placeholder="Ask anything about our yoga classes..." 
            autocomplete="off"
          />
        </div>
        <button id="bm-chat-send" class="bm-send-btn" title="Send question" aria-label="Send message" disabled>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </div>

      <!-- Footer Note -->
      <div class="bm-chat-footer-note">
        Direct guidance by Bhuvan H L • Mysore Classical Yoga
      </div>
    `;

    root.appendChild(tooltip);
    root.appendChild(triggerBtn);
    document.body.appendChild(root);
    document.body.appendChild(modal);

    elements = {
      root,
      tooltip,
      triggerBtn,
      modal,
      messagesContainer: modal.querySelector('#bm-chat-messages'),
      input: modal.querySelector('#bm-chat-input'),
      sendBtn: modal.querySelector('#bm-chat-send'),
      chipsTray: modal.querySelector('#bm-chips-tray'),
      soundBtn: modal.querySelector('#bm-btn-sound'),
      soundIcon: modal.querySelector('#bm-sound-icon'),
      resetBtn: modal.querySelector('#bm-btn-reset'),
      closeBtn: modal.querySelector('#bm-btn-close')
    };

    setupEventListeners();
    renderWelcomeMessage();
  }

  function setupEventListeners() {
    // Sound toggle
    elements.soundBtn.onclick = () => {
      STATE.soundEnabled = !STATE.soundEnabled;
      elements.soundBtn.style.opacity = STATE.soundEnabled ? "1" : "0.5";
      elements.soundBtn.title = STATE.soundEnabled ? "Audio chime enabled" : "Audio chime muted";
    };

    // Reset conversation
    elements.resetBtn.onclick = () => {
      if (confirm("Reset chat and start a fresh session?")) {
        STATE.history = [];
        elements.messagesContainer.innerHTML = '';
        renderWelcomeMessage();
      }
    };

    // Close button
    elements.closeBtn.onclick = () => toggleChatModal(false);

    // Input changes & Send trigger
    elements.input.oninput = () => {
      const val = elements.input.value.trim();
      elements.sendBtn.disabled = val.length === 0 || STATE.isTyping;
    };

    elements.input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    };

    elements.sendBtn.onclick = () => handleSendMessage();

    // Suggestion chips
    elements.chipsTray.addEventListener('click', (e) => {
      const btn = e.target.closest('.bm-chip');
      if (!btn) return;
      const query = btn.getAttribute('data-query');
      if (query) {
        handleUserQuery(query);
      }
    });

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && STATE.isOpen) {
        toggleChatModal(false);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 7. MESSAGE HANDLING & DISPATCH
  // ---------------------------------------------------------------------------
  function toggleChatModal(forceOpen) {
    if (typeof forceOpen === 'boolean') {
      STATE.isOpen = forceOpen;
    } else {
      STATE.isOpen = !STATE.isOpen;
    }

    if (STATE.isOpen) {
      elements.modal.classList.add('bm-open');
      elements.triggerBtn.classList.add('bm-open');
      elements.tooltip.classList.add('bm-hidden');
      setTimeout(() => elements.input.focus(), 250);
      scrollToBottom();
    } else {
      elements.modal.classList.remove('bm-open');
      elements.triggerBtn.classList.remove('bm-open');
    }
  }

  function renderWelcomeMessage() {
    appendBotMessage(
      `**Hari Om! 🕉️ Namaste.**\n\n` +
      `I am your **Yogic AI Assistant** for **Bhuvan Maps Wellness**, trained on authentic Mysore classical yoga.\n\n` +
      `I can help you with:\n` +
      `• **Live Google Meet Timings:** 5:45 AM – 6:45 AM IST (Mon–Fri)\n` +
      `• **2026 Special Plans:** ₹2,000 (1-Mo) & ₹5,000 (3-Mo Transformation)\n` +
      `• **Zero-Fee UPI Payments** via YouPI-PG\n` +
      `• **24/7 LMS Video Vault** recordings & 20 research articles\n\n` +
      `How may I assist your yogic journey today?`,
      [
        { label: "⏰ Class Timings & Routine", type: "trigger_query", query: "What are the class timings?" },
        { label: "💰 ₹2,000 1-Month Plan Details", type: "trigger_query", query: "Tell me about the ₹2,000 plan" },
        { label: "💻 How Google Meet Live Works", type: "trigger_query", query: "How does Google Meet live class work?" },
        { label: "💬 Talk to Bhuvan on WhatsApp", type: "whatsapp", text: "Hari Om Bhuvan Ji! I would like to join the morning yoga batch." }
      ]
    );
  }

  function getTimeString() {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function appendUserMessage(text) {
    const row = document.createElement('div');
    row.className = 'bm-msg-row bm-user';
    row.innerHTML = `
      <div class="bm-msg-bubble">
        <p>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
        <span class="bm-msg-time">${getTimeString()}</span>
      </div>
    `;
    elements.messagesContainer.appendChild(row);
    scrollToBottom();
    STATE.history.push({ sender: 'user', text });
  }

  function appendBotMessage(text, actions = []) {
    const row = document.createElement('div');
    row.className = 'bm-msg-row bm-bot';

    let actionsHtml = '';
    if (actions && actions.length > 0) {
      actionsHtml = '<div class="bm-actions-container">';
      for (const act of actions) {
        let extraClass = act.primary ? 'bm-primary-action' : '';
        if (act.type === 'whatsapp') extraClass += ' bm-whatsapp-action';

        actionsHtml += `
          <button 
            type="button" 
            class="bm-action-btn ${extraClass}" 
            data-action-type="${act.type}" 
            data-action-plan="${act.plan || ''}" 
            data-action-query="${act.query || ''}"
            data-action-url="${act.url || ''}"
            data-action-target="${act.target || ''}"
            data-action-text="${act.text || ''}"
          >
            <span>${act.label}</span>
            <span>&rarr;</span>
          </button>
        `;
      }
      actionsHtml += '</div>';
    }

    row.innerHTML = `
      <div class="bm-msg-avatar">
        <img src="${CONFIG.avatarUrl}" alt="Bhuvan H L" onerror="this.onerror=null; this.src='${CONFIG.fallbackAvatarUrl}';" />
      </div>
      <div class="bm-msg-bubble">
        ${formatMarkdown(text)}
        ${actionsHtml}
        <span class="bm-msg-time">${getTimeString()}</span>
      </div>
    `;

    // Attach click listeners to action buttons
    row.querySelectorAll('.bm-action-btn').forEach(btn => {
      btn.onclick = () => {
        const type = btn.getAttribute('data-action-type');
        const plan = btn.getAttribute('data-action-plan');
        const query = btn.getAttribute('data-action-query');
        const url = btn.getAttribute('data-action-url');
        const target = btn.getAttribute('data-action-target');
        const text = btn.getAttribute('data-action-text');

        handleActionClick({ type, plan, query, url, target, text });
      };
    });

    elements.messagesContainer.appendChild(row);
    scrollToBottom();
    STATE.history.push({ sender: 'bot', text, actions });

    playPeacefulChime();
  }

  function showTypingIndicator() {
    STATE.isTyping = true;
    elements.sendBtn.disabled = true;

    const ind = document.createElement('div');
    ind.id = 'bm-typing-ind';
    ind.className = 'bm-msg-row bm-bot';
    ind.innerHTML = `
      <div class="bm-msg-avatar">
        <img src="${CONFIG.avatarUrl}" alt="Bhuvan H L" onerror="this.onerror=null; this.src='${CONFIG.fallbackAvatarUrl}';" />
      </div>
      <div class="bm-typing-indicator">
        <div class="bm-typing-dot"></div>
        <div class="bm-typing-dot"></div>
        <div class="bm-typing-dot"></div>
      </div>
    `;
    elements.messagesContainer.appendChild(ind);
    scrollToBottom();
  }

  function hideTypingIndicator() {
    STATE.isTyping = false;
    const ind = document.getElementById('bm-typing-ind');
    if (ind) ind.remove();
    elements.sendBtn.disabled = elements.input.value.trim().length === 0;
  }

  function scrollToBottom() {
    setTimeout(() => {
      elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
    }, 50);
  }

  // ---------------------------------------------------------------------------
  // 8. INTERACTIVE ACTIONS (ENROLL, SCROLL, WHATSAPP, LINK)
  // ---------------------------------------------------------------------------
  function handleActionClick(action) {
    if (!action) return;

    if (action.type === 'register') {
      // 1. Check if the page has window.openBhuvanRegistration
      const plan = action.plan || '3-month';
      if (typeof window.openBhuvanRegistration === 'function') {
        window.openBhuvanRegistration(plan);
        // On small mobile, close chat modal to view form
        if (window.innerWidth < 640) {
          toggleChatModal(false);
        }
      } else {
        // Fallback: smooth scroll to pricing or open register link
        const pricingSec = document.querySelector('#pricing') || document.querySelector('#classes');
        if (pricingSec) {
          pricingSec.scrollIntoView({ behavior: 'smooth' });
          if (window.innerWidth < 640) toggleChatModal(false);
        } else {
          window.location.href = `/#pricing`;
        }
      }
    } else if (action.type === 'whatsapp') {
      const msg = encodeURIComponent(action.text || "Hari Om Bhuvan Ji! I would like to know more about the classes.");
      window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${msg}`, '_blank');
    } else if (action.type === 'trigger_query') {
      handleUserQuery(action.query);
    } else if (action.type === 'scroll') {
      const el = document.querySelector(action.target);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        if (window.innerWidth < 640) toggleChatModal(false);
      } else {
        window.location.href = `/${action.target}`;
      }
    } else if (action.type === 'link') {
      window.location.href = action.url;
    }
  }

  async function handleSendMessage() {
    const text = elements.input.value.trim();
    if (!text || STATE.isTyping) return;

    elements.input.value = '';
    elements.sendBtn.disabled = true;
    appendUserMessage(text);

    showTypingIndicator();

    try {
      const botResponse = await queryAIBackend(text, STATE.history);
      hideTypingIndicator();
      appendBotMessage(botResponse.text, botResponse.actions);
    } catch (e) {
      hideTypingIndicator();
      const fallback = getFallbackResponse(text);
      appendBotMessage(fallback.text, fallback.actions);
    }
  }

  function handleUserQuery(query) {
    if (!STATE.isOpen) toggleChatModal(true);
    elements.input.value = query;
    handleSendMessage();
  }

  // Expose global helper for programmatic invocation
  window.BhuvanYogaAI = {
    open: () => toggleChatModal(true),
    close: () => toggleChatModal(false),
    ask: (q) => handleUserQuery(q),
    toggle: () => toggleChatModal()
  };

  // ---------------------------------------------------------------------------
  // 9. BOOTSTRAP WIDGET ON DOM READY
  // ---------------------------------------------------------------------------
  function initialize() {
    injectStyles();
    createWidgetDOM();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }

})();
