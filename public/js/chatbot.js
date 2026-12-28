(function(){"use strict";if(window.__BHUVAN_CHATBOT_INITIALIZED__)return;window.__BHUVAN_CHATBOT_INITIALIZED__=!0;function h(e){const t=e.replace(/^\//,"");return window.location.protocol==="file:"?window.location.pathname.includes("/blogs/")||window.location.pathname.includes("/gallery/")||window.location.pathname.includes("/terms/")||window.location.pathname.includes("/privacy/")?"../"+t:t:"/"+t}const l={instructorName:"Bhuvan H L",credentials:"Certified 500-hr YTTC (Yoga with Srinatha Mysuru) \u2022 2 Plus Years Athletic Conditioning",studio:"Bhuvan Maps Wellness \u2022 Mysore Classical Yoga Tradition",timing:"Monday to Friday \u2022 5:45 AM - 6:45 AM IST (Live on Google Meet)",whatsappNumber:"916364215251",whatsappDisplay:"+91 63642 15251",email:"bhuvanyoga@bhuvanmapswellness.com",upiVpa:"bhuvanhl2000-2@okhdfcbank",bankName:"Canara Bank",bankAccount:"17162010035300",bankIfsc:"CNRB0011716",bankHolder:"BHUVAN H L",plans:{"1-month":{name:"1-Month Live Google Meet",price:"\u20B92,000",original:"\u20B94,000",discount:"50% OFF"},"3-month":{name:"3-Month Transformation",price:"\u20B95,000",monthly:"\u20B91,667/mo",original:"\u20B912,000",discount:"60% OFF"},"6-month":{name:"6-Month Mastery VIP",price:"\u20B98,000",monthly:"\u20B91,333/mo",original:"\u20B924,000",discount:"67% OFF"}},apiEndpoint:"/api/ai/chat",avatarUrl:h("images/chat_avatar_bhuvan.webp?v=1"),fallbackAvatarUrl:h("images/logo_badge.png")},s={isOpen:!1,soundEnabled:!1,isTyping:!1,history:[]};function k(){if(document.getElementById("bhuvan-chatbot-styles"))return;const e=document.createElement("style");e.id="bhuvan-chatbot-styles",e.textContent=`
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
        object-position: center center;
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
        object-position: center center;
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
    `,document.head.appendChild(e)}function M(){return;if(s.soundEnabled)try{const e=window.AudioContext||window.webkitAudioContext;if(!e)return;const t=new e;t.state==="suspended"&&t.resume();const n=t.currentTime,a=t.createOscillator(),o=t.createOscillator(),r=t.createGain();a.type="sine",a.frequency.setValueAtTime(528,n),o.type="sine",o.frequency.setValueAtTime(1056,n),r.gain.setValueAtTime(.001,n),r.gain.exponentialRampToValueAtTime(.08,n+.03),r.gain.exponentialRampToValueAtTime(1e-4,n+.8),a.connect(r),o.connect(r),r.connect(t.destination),a.start(n),o.start(n),a.stop(n+.85),o.stop(n+.85)}catch{}}const F=[{id:"class_timings",triggers:["timing","timings","time","schedule","when are classes","what time","morning batch","5:45","hours","daily"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F Live Class Schedule & Timings:**

\u2022 **Days:** Monday to Friday (5 days a week, 20+ live classes per month)
\u2022 **Timing:** **5:45 AM \u2013 6:45 AM IST** (Indian Standard Time)
\u2022 **Platform:** Google Meet Live Interactive Video

**Daily 60-Minute Class Breakdown:**
1. *05:45 \u2013 05:55 AM:* Sukshma Vyayama (joint loosening & breath awakening)
2. *05:55 \u2013 06:15 AM:* Classical Mysore Surya Namaskar & dynamic Vinyasa flows
3. *06:15 \u2013 06:30 AM:* Hatha Asana holds, posture alignment & spine decompression
4. *06:30 \u2013 06:40 AM:* Pranayama (Anulom Vilom, Kapalabhati, Bhramari)
5. *06:40 \u2013 06:45 AM:* Restorative Yoga Nidra & Shavasana sound healing

Every student is observed live by **Bhuvan H L** with real-time verbal alignment feedback.`,actions:[{label:"\u{1F9D8} Join 2027 Morning Batch (\u20B92,000)",type:"register",plan:"1-month",primary:!0},{label:"\u{1F4AC} Confirm Timings on WhatsApp",type:"whatsapp",text:"Hari Om Bhuvan Ji, I would like to join the 5:45 AM Google Meet morning batch."}]})},{id:"pricing_2000_plan",triggers:["2000","2,000","1 month","one month","monthly plan","starter plan","tell me about the \u20B92,000 plan","tell me about 2000"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F 1-Month Live Google Meet Membership:**

\u2022 **Special 2027 Offer:** **\u20B92,000/- only** *(50% discount from original \u20B94,000)*
\u2022 **Duration:** 30 Days (20 Interactive Live Classes, Mon-Fri)
\u2022 **What's Included:**
  - Daily 5:45 AM \u2013 6:45 AM IST live classes on Google Meet
  - Real-time posture adjustments and alignment guidance directly from Bhuvan H L
  - Dedicated WhatsApp community support group
  - Breathing techniques (Pranayama) & guided deep relaxation
  - Zero transaction fee payment via **YouPI-PG** direct settlement

*Pro-tip:* If you want full 24/7 access to the **LMS Video Vault** recordings, our **3-Month Transformation (\u20B95,000)** is the most popular choice!`,actions:[{label:"\u2728 Enroll in 1-Month Plan (\u20B92,000)",type:"register",plan:"1-month",primary:!0},{label:"\u{1F31F} Upgrade to 3-Month (\u20B95,000)",type:"register",plan:"3-month"},{label:"\u{1F4B3} View Payment & UPI Details",type:"trigger_query",query:"Payment & UPI details"}]})},{id:"all_pricing_plans",triggers:["pricing","price","fees","cost","plans","subscription","how much","membership","package","rate","discount","offer"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F 2027 New Year Membership Plans (50% Off Active):**

**1. 1-Month Live Google Meet:** **\u20B92,000/-** *(was \u20B94,000)*
  \u2022 20 Live interactive morning classes with real-time posture corrections
  \u2022 Daily 5:45 AM \u2013 6:45 AM IST + student WhatsApp group

**2. 3-Month Transformation (Most Popular):** **\u20B95,000/-** *(\u20B91,667/mo, saves 60%)*
  \u2022 60+ Live interactive morning sessions
  \u2022 **Full 24/7 LMS Video Vault access** (stream recorded classes anytime)
  \u2022 Yogic diet & lifestyle consultation + habit tracker

**3. 6-Month Mastery VIP:** **\u20B98,000/-** *(just \u20B91,333/mo, VIP Tier)*
  \u2022 Complete 6-month live batch access + 24/7 LMS Vault
  \u2022 Monthly 1-on-1 personal posture review directly with Bhuvan H L

*We also offer Custom 1-on-1 Personal Transformation plans.*`,actions:[{label:"\u{1F31F} Join 3-Month Transformation (\u20B95,000)",type:"register",plan:"3-month",primary:!0},{label:"\u{1F9D8} Join 1-Month Starter (\u20B92,000)",type:"register",plan:"1-month"},{label:"\u{1F451} Choose 6-Month Mastery (\u20B98,000)",type:"register",plan:"6-month"},{label:"\u{1F4AC} Inquire on WhatsApp",type:"whatsapp",text:"Hari Om Bhuvan Ji! I would like to choose a membership plan."}]})},{id:"google_meet_works",triggers:["google meet","how does google meet","how it works","interactive","online class","camera","live session","two way","how classes work"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F How Our Live Google Meet Classes Work:**

Unlike pre-recorded videos or passive webinars, Bhuvan Maps Wellness provides a **truly live, interactive studio experience**:

1. **Private Access Link:** You receive a secure Google Meet link before class.
2. **Two-Way Video:** Students position their phones, laptops, or tablets showing their yoga mat.
3. **Dual-Screen Live Observation:** Bhuvan H L observes every participant on dual high-resolution studio monitors.
4. **Real-Time Corrections:** Bhuvan calls you by name with specific verbal adjustments (*"Keep your elbows tucked in", "Ground your heels in Downward Dog", "Soften your shoulders"*).
5. **Warm Community:** Q&A at the end of class to ask questions about your body, joint comfort, or breathwork.

You get the discipline and accountability of an authentic Mysore shala from the comfort of your home!`,actions:[{label:"\u{1F680} Join Morning Batch on Google Meet",type:"register",plan:"1-month",primary:!0},{label:"\u{1F4AC} Ask Bhuvan a Setup Question",type:"whatsapp",text:"Hari Om Bhuvan Ji! How should I set up my phone/mat for the Google Meet class?"}]})},{id:"beginners_suitability",triggers:["beginner","beginners","stiff","flexible","flexibility","can beginners join","never done yoga","age","old","starter","first time"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F Absolutely, beginners are warmly welcome!**

You do **not** need to be flexible to start yoga, yoga is the science of *becoming* supple, calm, and aligned.

\u2022 **Gentle Progressions:** Bhuvan H L provides step-by-step modifications for every single asana.
\u2022 **Props & Variations:** We guide you on using simple home props (yoga blocks, a strap, or folded blankets) to protect your joints.
\u2022 **Zero Ego, Zero Judgment:** You practice at your body's natural threshold without strain.
\u2022 **All Age Groups:** Our practitioners range from young working professionals to practitioners in their 50s and 60s overcoming stiffness and back pain.

Start with an open heart, and within 14 days you will feel a dramatic increase in energy, mobility, and peaceful sleep!`,actions:[{label:"\u{1F33F} Start as a Beginner (\u20B92,000)",type:"register",plan:"1-month",primary:!0},{label:"\u{1F4AC} Message Bhuvan on WhatsApp",type:"whatsapp",text:"Hari Om Bhuvan Ji, I am a complete beginner and would like to start yoga."}]})},{id:"bhuvan_founder_profile",triggers:["bhuvan","instructor","founder","teacher","srinatha","who is bhuvan","qualification","experience","credentials","bio","about"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F Meet Your Instructor, Bhuvan H L:**

\u2022 **Certification:** **500-hour YTTC** (Yoga Teacher Training Certification) from the world-renowned *Yoga with Srinatha Mysuru*.
\u2022 **Experience:** **2 plus years** of dedicated professional experience in sports fitness, athletic conditioning, and yogic science.
\u2022 **Lineage:** Rooted in the pure classical Mysore yoga tradition of Mysuru, Karnataka, India (the global birthplace of Ashtanga).
\u2022 **Specialization:** Hatha yoga, dynamic Vinyasa sequencing, Pranayama breath mastery, guided Yoga Nidra, and therapeutic posture correction.
\u2022 **Philosophy:** Yoga is not just physical gymnastics, it is a conscious journey to decompress the spine, balance hormones, and silence the restless mind.

Bhuvan personally leads every live class and reviews your posture progression.`,actions:[{label:"\u{1F9D8} Practice with Bhuvan (Enroll Now)",type:"register",plan:"3-month",primary:!0},{label:"\u{1F4AC} Connect with Bhuvan Directly",type:"whatsapp",text:"Hari Om Bhuvan Ji, I would love to connect and learn more about your teachings."}]})},{id:"payment_youpi",triggers:["payment","pay","upi","youpi","gpay","google pay","phonepe","paytm","bank","account","ifsc","transfer","canara","qr"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F YouPI-PG Zero-Fee Direct Payment Gateway:**

We support seamless, 100% zero transaction fee direct UPI & Bank settlements:

**Direct UPI Transfer (GPay, PhonePe, Paytm, BHIM):**
\u2022 **Primary UPI VPA:** \`bhuvanhl2000-2@okhdfcbank\`
\u2022 **Payee Name:** BHUVAN H L

**Direct Bank Transfer (NEFT / IMPS / RTGS):**
\u2022 **Bank:** Canara Bank
\u2022 **Account Name:** BHUVAN H L
\u2022 **Account No:** \`17162010035300\`
\u2022 **IFSC Code:** \`CNRB0011716\`

*After payment, your Google Meet batch link is sent instantly via WhatsApp & Email.*`,actions:[{label:"\u{1F680} Proceed to Register & Pay",type:"register",plan:"3-month",primary:!0},{label:"\u{1F4AC} Send Payment Proof on WhatsApp",type:"whatsapp",text:"Hari Om Bhuvan Ji! I have made the payment. Sharing my screenshot here."}]})},{id:"lms_vault",triggers:["lms","video vault","recordings","vault","missed class","recorded","24/7","videos","library"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F 24/7 LMS Video Vault:**

Our exclusive LMS Video Vault is included with the **3-Month (\u20B95,000)** and **6-Month (\u20B98,000)** memberships:

\u2022 **24/7 On-Demand Streaming:** High-definition recordings of daily morning sessions so you never fall behind if you travel or have an early meeting.
\u2022 **Specialized Modules:**
  - Morning Sun Salutations & Mysore Breath Awakening
  - Deep Hatha Hip Opening & Posture Alignment
  - Pranayama Masterclass (Anulom Vilom, Bhastrika, Sheetali)
  - Nervous System Reset & Yoga Nidra
\u2022 **Protected Streaming:** Anti-download encrypted stream with zero ads and clear step-by-step guidance.`,actions:[{label:"\u{1F31F} Get Full LMS Vault Access (\u20B95,000)",type:"register",plan:"3-month",primary:!0},{label:"\u{1F3A5} Explore LMS Section on Page",type:"scroll",target:"#lms"}]})},{id:"research_gallery",triggers:["research","article","articles","journal","gallery","workshop","studies","evidence","science","benefits of yoga"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F Scientific Research & Mysore Workshop Gallery:**

At Bhuvan Maps Wellness, classical yogic tradition meets modern scientific inquiry:

\u2022 **20 Published Research Articles:** In-depth studies on autonomic nervous system regulation, spinal decompression, vagus nerve stimulation, and hormonal balance through Mysore yoga.
\u2022 **Workshop Gallery:** Captures live posture alignment workshops, Mysore retreats, and personal transformation milestones.

You can explore both sections directly on our website!`,actions:[{label:"\u{1F4DC} Read 20 Research Journal Articles",type:"link",url:"blogs/"},{label:"\u{1F5BC}\uFE0F View Mysore Workshop Gallery",type:"link",url:"gallery/"}]})},{id:"whatsapp_contact",triggers:["whatsapp","contact","phone","email","support","call","talk to bhuvan","chat on whatsapp","reach out"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F Direct Personal Support with Bhuvan H L:**

We believe in genuine personal connection. You can reach out directly anytime:

\u2022 **WhatsApp:** [${l.whatsappDisplay}](https://wa.me/${l.whatsappNumber})
\u2022 **Email:** [${l.email}](mailto:${l.email})
\u2022 **Studio Base:** Mysuru, Karnataka, India
\u2022 **Response Time:** Typically within 15\u201330 minutes during daytime hours.

Click below to open a direct WhatsApp chat with Bhuvan right now!`,actions:[{label:"\u{1F4AC} Chat with Bhuvan on WhatsApp",type:"whatsapp",text:"Hari Om Bhuvan Ji! I would like to speak with you regarding the yoga classes.",primary:!0},{label:"\u{1F9D8} Browse Membership Plans",type:"scroll",target:"#pricing"}]})},{id:"health_benefits",triggers:["back pain","sciatica","sleep","insomnia","stress","weight","weight loss","anxiety","belly fat","spine","neck","hair","skin","benefits"],buildResponse:()=>({text:`**Hari Om! \u{1F549}\uFE0F Therapeutic & Healing Benefits of Our Mysore Practice:**

Daily morning practice under Bhuvan's guidance targets root causes of modern physical and mental stress:

\u2022 **Spine & Back Health:** Systematic lumbar decompression, thoracic opening, and core activation relieve sciatica and desk-job slouching.
\u2022 **Deep Sleep & Insomnia Relief:** Classical Pranayama and Yoga Nidra activate the parasympathetic nervous system (Vagus nerve) to restore restorative REM cycles.
\u2022 **Healthy Metabolism & Weight Loss:** Dynamic Surya Namaskars stimulate digestion (*Jatharagni*) and burn visceral fat without joint impact.
\u2022 **Stress & Anxiety Relief:** Regulated breathing lowers cortisol, calming restless overthinking and mental fatigue.
\u2022 **Circulation & Vitality:** Inversions and breath retention enrich skin complexion and support hair root oxygenation.`,actions:[{label:"\u{1F31F} Join 3-Month Transformation (\u20B95,000)",type:"register",plan:"3-month",primary:!0},{label:"\u{1F4AC} Discuss Your Health Goals with Bhuvan",type:"whatsapp",text:"Hari Om Bhuvan Ji, I have some health goals (back pain/stress/weight) I want to address through yoga."}]})}];function y(e){const t=(e||"").toLowerCase().trim();for(const n of F)for(const a of n.triggers)if(t.includes(a))return n.buildResponse();return{text:`**Hari Om! \u{1F549}\uFE0F Namaste.**

Thank you for reaching out to **Bhuvan Maps Wellness**.

I can guide you on:
\u2022 **Morning Batch:** 5:45 AM \u2013 6:45 AM IST on Google Meet (Mon\u2013Fri)
\u2022 **Pricing:** 1-Month (\u20B92,000) & 3-Month Transformation (\u20B95,000)
\u2022 **Instructor:** Bhuvan H L (500-Hour Certified Yoga Teacher, 2+ yrs yoga practice & 5+ yrs sports & fitness)
\u2022 **24/7 LMS Video Vault** & 20 Published Research Articles
\u2022 **Direct Support:** WhatsApp at **+91 63642 15251**

What would you like to know more about? You can choose a quick option below or type your question.`,actions:[{label:"\u23F0 Class Timings (5:45 AM)",type:"trigger_query",query:"What are the class timings?"},{label:"\u{1F4B0} 1-Month Plan (\u20B92,000)",type:"trigger_query",query:"Tell me about the \u20B92,000 plan"},{label:"\u{1F4BB} How Google Meet Works",type:"trigger_query",query:"How does Google Meet live class work?"},{label:"\u{1F4AC} Talk to Bhuvan on WhatsApp",type:"whatsapp",text:"Hari Om Bhuvan Ji! I have a question regarding Bhuvan Maps Wellness."}]}}async function A(e,t){const n=new AbortController,a=setTimeout(()=>n.abort(),3800);try{const o=await fetch(l.apiEndpoint,{method:"POST",headers:{"Content-Type":"application/json"},signal:n.signal,body:JSON.stringify({question:e,history:t.slice(-4).map(r=>({role:r.sender==="user"?"user":"assistant",content:r.text}))})});if(clearTimeout(a),o.ok){const r=await o.json();if(r&&r.answer){const d=[],c=r.answer.toLowerCase();return(c.includes("2000")||c.includes("plan")||c.includes("enroll")||c.includes("price"))&&(d.push({label:"\u{1F9D8} Enroll in 1-Month (\u20B92,000)",type:"register",plan:"1-month",primary:!0}),d.push({label:"\u{1F31F} Join 3-Month (\u20B95,000)",type:"register",plan:"3-month"})),(c.includes("whatsapp")||c.includes("contact")||c.includes("bhuvan"))&&d.push({label:"\u{1F4AC} Chat on WhatsApp",type:"whatsapp",text:"Hari Om Bhuvan Ji! Following up from our AI chat."}),(c.includes("vault")||c.includes("recording")||c.includes("lms"))&&d.push({label:"\u{1F3A5} Explore LMS Video Vault",type:"scroll",target:"#lms"}),{text:r.answer,actions:d}}}}catch{}finally{clearTimeout(a)}return y(e)}let i={};function B(e){if(!e)return"";let t=e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");t=t.replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>"),t=t.replace(/\*(.*?)\*/g,"<em>$1</em>"),t=t.replace(/`([^`]+)`/g,'<code style="background:rgba(11,59,44,0.08);padding:1px 5px;border-radius:4px;font-family:monospace;font-size:90%;color:#162E21;">$1</code>'),t=t.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#162E21;font-weight:600;text-decoration:underline;">$1</a>');const n=t.split(`
`);let a=!1,o="";for(let r of n){if(r=r.trim(),!r){a&&(o+="</ul>",a=!1);continue}r.startsWith("\u2022 ")||r.startsWith("- ")||r.startsWith("* ")?(a||(o+='<ul style="margin:6px 0 6px 18px;padding:0;list-style-type:disc;">',a=!0),o+=`<li style="margin-bottom:3px;">${r.substring(2)}</li>`):/^\d+\.\s/.test(r)?(a&&(o+="</ul>",a=!1),o+=`<p style="margin:4px 0;">${r}</p>`):(a&&(o+="</ul>",a=!1),o+=`<p style="margin:4px 0;">${r}</p>`)}return a&&(o+="</ul>"),o}function T(){const e=document.createElement("div");e.id="bm-chat-widget-root";const t=document.createElement("div");t.className="bm-chat-tooltip",t.innerHTML='<span>Namaste! Ask Yoga AI</span> <span style="color:#6CA382;">\u{1F549}\uFE0F</span>',t.onclick=()=>p(!0),setTimeout(()=>{!s.isOpen&&t&&t.classList.add("bm-hidden")},12e3);const n=document.createElement("button");n.className="bm-chat-trigger-btn",n.setAttribute("aria-label","Toggle Bhuvan Yoga AI Assistant"),n.title="Ask Bhuvan Yoga AI",n.innerHTML=`
      <div class="bm-trigger-avatar-wrap">
        <img src="${l.avatarUrl}" alt="Bhuvan H L" class="bm-trigger-avatar" onerror="this.onerror=null; this.src='${l.fallbackAvatarUrl}';" />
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
    `,n.onclick=()=>p();const a=document.createElement("div");a.className="bm-chat-modal",a.setAttribute("role","dialog"),a.setAttribute("aria-labelledby","bm-chat-title"),a.innerHTML=`
      <!-- Header -->
      <div class="bm-modal-header">
        <div class="bm-header-info">
          <div class="bm-header-avatar-ring">
            <img src="${l.avatarUrl}" alt="Bhuvan H L" class="bm-header-avatar" onerror="this.onerror=null; this.src='${l.fallbackAvatarUrl}';" />
          </div>
          <div class="bm-header-titles">
            <div id="bm-chat-title" class="bm-header-title">
              <span>Bhuvan Yoga AI</span>
              <span class="bm-om-symbol">\u{1F549}\uFE0F</span>
            </div>
            <div class="bm-header-status">
              <span class="bm-header-status-dot"></span>
              <span>Mysore Classical Yoga \u2022 Live AI</span>
            </div>
          </div>
        </div>
        <div class="bm-header-controls">
          <a href="https://wa.me/916364215251?text=Hari%20Om%20Bhuvan%20Ji!%20I%20would%20like%20to%20connect%20with%20you." target="_blank" rel="noopener noreferrer" title="Contact Us on WhatsApp" style="display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:9999px;background:rgba(194,221,208,0.18);border:1px solid rgba(194,221,208,0.45);color:#FAFAF7;font-size:11px;font-weight:600;text-decoration:none;white-space:nowrap;transition:background 0.2s;"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969s-4.453-10-9.969-10zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.188.109-1.922-.125-.453-.141-1.031-.344-1.766-.656-3.078-1.328-5.094-4.438-5.25-4.641-.156-.203-1.25-1.656-1.25-3.156s.797-2.234 1.078-2.547c.281-.312.609-.391.813-.391.203 0 .406.016.578.016.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.109.203-.156.344-.313.516-.156.172-.328.391-.469.516-.156.156-.313.328-.141.641.172.313.781 1.297 1.688 2.109 1.156 1.031 2.141 1.359 2.453 1.516.313.156.484.125.672-.078.188-.203.781-.906.984-1.219.203-.313.406-.266.688-.156.281.109 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z"/></svg><span>Contact Us</span></a>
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
        <button class="bm-chip" data-query="What are the class timings?">\u23F0 Class Timings</button>
        <button class="bm-chip" data-query="Tell me about the \u20B92,000 plan">\u{1F4B0} \u20B92,000 Plan</button>
        <button class="bm-chip" data-query="How does Google Meet live class work?">\u{1F4BB} Google Meet Live</button>
        <button class="bm-chip" data-query="Can beginners join?">\u{1F9D8} Can Beginners Join?</button>
        <button class="bm-chip" data-query="Payment & UPI details">\u{1F4B3} UPI & Payment</button>
        <button class="bm-chip" data-query="Talk to Bhuvan on WhatsApp">\u{1F4AC} WhatsApp Support</button>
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
        Direct guidance by Bhuvan H L \u2022 Mysore Classical Yoga
      </div>
    `,e.appendChild(t),e.appendChild(n),document.body.appendChild(e),document.body.appendChild(a),i={root:e,tooltip:t,triggerBtn:n,modal:a,messagesContainer:a.querySelector("#bm-chat-messages"),input:a.querySelector("#bm-chat-input"),sendBtn:a.querySelector("#bm-chat-send"),chipsTray:a.querySelector("#bm-chips-tray"),soundBtn:a.querySelector("#bm-btn-sound"),soundIcon:a.querySelector("#bm-sound-icon"),resetBtn:a.querySelector("#bm-btn-reset"),closeBtn:a.querySelector("#bm-btn-close")},C(),f()}function C(){i.soundBtn.onclick=()=>{s.soundEnabled=!s.soundEnabled,i.soundBtn.style.opacity=s.soundEnabled?"1":"0.5",i.soundBtn.title=s.soundEnabled?"Audio chime enabled":"Audio chime muted"},i.resetBtn.onclick=()=>{confirm("Reset chat and start a fresh session?")&&(s.history=[],i.messagesContainer.innerHTML="",f())},i.closeBtn.onclick=()=>p(!1),i.input.oninput=()=>{const e=i.input.value.trim();i.sendBtn.disabled=e.length===0||s.isTyping},i.input.onkeydown=e=>{e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),u())},i.sendBtn.onclick=()=>u(),i.chipsTray.addEventListener("click",e=>{const t=e.target.closest(".bm-chip");if(!t)return;const n=t.getAttribute("data-query");n&&g(n)}),document.addEventListener("keydown",e=>{e.key==="Escape"&&s.isOpen&&p(!1)})}function p(e){typeof e=="boolean"?s.isOpen=e:s.isOpen=!s.isOpen,s.isOpen?(i.modal.classList.add("bm-open"),i.triggerBtn.classList.add("bm-open"),i.tooltip.classList.add("bm-hidden"),setTimeout(()=>i.input.focus(),250),m()):(i.modal.classList.remove("bm-open"),i.triggerBtn.classList.remove("bm-open"))}function f(){b(`**Hari Om! \u{1F549}\uFE0F Namaste.**

I am your **Yogic AI Assistant** for **Bhuvan Maps Wellness**, trained on authentic Mysore classical yoga.

I can help you with:
\u2022 **Live Google Meet Timings:** 5:45 AM \u2013 6:45 AM IST (Mon\u2013Fri)
\u2022 **2027 Special Plans:** \u20B92,000 (1-Mo) & \u20B95,000 (3-Mo Transformation)
\u2022 **Zero-Fee UPI Payments** via YouPI-PG
\u2022 **24/7 LMS Video Vault** recordings & 20 research articles

How may I assist your yogic journey today?`,[{label:"\u23F0 Class Timings & Routine",type:"trigger_query",query:"What are the class timings?"},{label:"\u{1F4B0} \u20B92,000 1-Month Plan Details",type:"trigger_query",query:"Tell me about the \u20B92,000 plan"},{label:"\u{1F4BB} How Google Meet Live Works",type:"trigger_query",query:"How does Google Meet live class work?"},{label:"\u{1F4AC} Talk to Bhuvan on WhatsApp",type:"whatsapp",text:"Hari Om Bhuvan Ji! I would like to join the morning yoga batch."}])}function v(){return new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}function S(e){const t=document.createElement("div");t.className="bm-msg-row bm-user",t.innerHTML=`
      <div class="bm-msg-bubble">
        <p>${e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</p>
        <span class="bm-msg-time">${v()}</span>
      </div>
    `,i.messagesContainer.appendChild(t),m(),s.history.push({sender:"user",text:e})}function b(e,t=[]){const n=document.createElement("div");n.className="bm-msg-row bm-bot";let a="";if(t&&t.length>0){a='<div class="bm-actions-container">';for(const o of t){let r=o.primary?"bm-primary-action":"";o.type==="whatsapp"&&(r+=" bm-whatsapp-action"),a+=`
          <button 
            type="button" 
            class="bm-action-btn ${r}" 
            data-action-type="${o.type}" 
            data-action-plan="${o.plan||""}" 
            data-action-query="${o.query||""}"
            data-action-url="${o.url||""}"
            data-action-target="${o.target||""}"
            data-action-text="${o.text||""}"
          >
            <span>${o.label}</span>
            <span>&rarr;</span>
          </button>
        `}a+="</div>"}n.innerHTML=`
      <div class="bm-msg-avatar">
        <img src="${l.avatarUrl}" alt="Bhuvan H L" onerror="this.onerror=null; this.src='${l.fallbackAvatarUrl}';" />
      </div>
      <div class="bm-msg-bubble">
        ${B(e)}
        ${a}
        <span class="bm-msg-time">${v()}</span>
      </div>
    `,n.querySelectorAll(".bm-action-btn").forEach(o=>{o.onclick=()=>{const r=o.getAttribute("data-action-type"),d=o.getAttribute("data-action-plan"),c=o.getAttribute("data-action-query"),P=o.getAttribute("data-action-url"),L=o.getAttribute("data-action-target"),E=o.getAttribute("data-action-text");H({type:r,plan:d,query:c,url:P,target:L,text:E})}}),i.messagesContainer.appendChild(n),m(),s.history.push({sender:"bot",text:e,actions:t}),M()}function I(){s.isTyping=!0,i.sendBtn.disabled=!0;const e=document.createElement("div");e.id="bm-typing-ind",e.className="bm-msg-row bm-bot",e.innerHTML=`
      <div class="bm-msg-avatar">
        <img src="${l.avatarUrl}" alt="Bhuvan H L" onerror="this.onerror=null; this.src='${l.fallbackAvatarUrl}';" />
      </div>
      <div class="bm-typing-indicator">
        <div class="bm-typing-dot"></div>
        <div class="bm-typing-dot"></div>
        <div class="bm-typing-dot"></div>
      </div>
    `,i.messagesContainer.appendChild(e),m()}function x(){s.isTyping=!1;const e=document.getElementById("bm-typing-ind");e&&e.remove(),i.sendBtn.disabled=i.input.value.trim().length===0}function m(){setTimeout(()=>{i.messagesContainer.scrollTop=i.messagesContainer.scrollHeight},50)}function H(e){if(e)if(e.type==="register"){const t=e.plan||"3-month";if(typeof window.openBhuvanRegistration=="function")window.openBhuvanRegistration(t),window.innerWidth<640&&p(!1);else{const n=document.querySelector("#pricing")||document.querySelector("#classes");n?(n.scrollIntoView({behavior:"smooth"}),window.innerWidth<640&&p(!1)):window.location.href="/#pricing"}}else if(e.type==="whatsapp"){const t=encodeURIComponent(e.text||"Hari Om Bhuvan Ji! I would like to know more about the classes.");window.open(`https://wa.me/${l.whatsappNumber}?text=${t}`,"_blank")}else if(e.type==="trigger_query")g(e.query);else if(e.type==="scroll"){const t=document.querySelector(e.target);t?(t.scrollIntoView({behavior:"smooth"}),window.innerWidth<640&&p(!1)):window.location.href=`/${e.target}`}else e.type==="link"&&(window.location.href=e.url)}async function u(){const e=i.input.value.trim();if(!(!e||s.isTyping)){i.input.value="",i.sendBtn.disabled=!0,S(e),I();try{const t=await A(e,s.history);x(),b(t.text,t.actions)}catch{x();const n=y(e);b(n.text,n.actions)}}}function g(e){s.isOpen||p(!0),i.input.value=e,u()}window.BhuvanYogaAI={open:()=>p(!0),close:()=>p(!1),ask:e=>g(e),toggle:()=>p()};function w(){k(),T()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",w):w()})();
;(function(){
  if (window.__BMW_SCHEDULE_MODAL_INIT__) return;
  window.__BMW_SCHEDULE_MODAL_INIT__ = true;

  var WEEKLY_ASANA = [
    { day: "Monday", title: "CrossFit & Strength Training", focus: "Functional movements \u2022 Conditioning \u2022 Strength", img: "/images/gallery/bhuvan_gallery_21.webp" },
    { day: "Tuesday", title: "Shoulders & Chest", focus: "Shoulder mobility \u2022 Chest opening \u2022 Backbends", img: "/images/about_bhuvan_kurta.webp?v=7" },
    { day: "Wednesday", title: "Core & Inversions", focus: "Core strength \u2022 Stability \u2022 Balance", img: "/images/gallery/bhuvan_gallery_22.webp" },
    { day: "Thursday", title: "Hip Opening", focus: "Hip mobility \u2022 Deep stretches \u2022 Flexibility", img: "/images/gallery/bhuvan_gallery_26.webp" },
    { day: "Friday", title: "Legs & Lower Body", focus: "Leg strength \u2022 Glute activation \u2022 Endurance", img: "/images/gallery/bhuvan_gallery_19.webp" }
  ];

  var BATCHES = [
    {
      id: "batch-1",
      label: "Batch 1",
      badge: "Batch 01 \u2022 Group Classes \u2022 23 Sessions",
      time: "5:15 AM \u2013 5:45 AM IST",
      days: "Monday to Friday",
      title: "Pranayama",
      subtitle: "Pranayama Group Class",
      desc: "Mindful breathing techniques and pranayama practices to develop breath awareness, mental clarity and inner balance.",
      points: [],
      plans: [
        { id: "b1-1m", label: "1 Month", price: "\u20B91,500" },
        { id: "b1-3m", label: "3 Months", price: "\u20B93,999" }
      ]
    },
    {
      id: "batch-2",
      label: "Batch 2",
      badge: "Batch 02 \u2022 Group Classes \u2022 23 Sessions",
      time: "5:45 AM \u2013 6:45 AM IST",
      days: "Monday to Friday",
      title: "Goal-Oriented Yoga",
      subtitle: "Beginner-Friendly Yoga Sadhana \u2022 For Beginners & Intermediate (Weight Loss & Weight Gain)",
      desc: "A holistic blend of Hatha Yoga, Ashtanga Yoga, Vinyasa Yoga, Yin Yoga and strength-training movements, combined with Pranayama. Build strength, flexibility and mobility through structured practice.",
      points: [],
      plans: [
        { id: "b2-1m", label: "1 Month", price: "\u20B92,000" },
        { id: "b2-3m", label: "3 Months", price: "\u20B95,000" },
        { id: "b2-6m", label: "6 Months", price: "\u20B98,000" }
      ]
    },
    {
      id: "batch-3",
      label: "Batch 3",
      badge: "Batch 03 \u2022 23 Sessions",
      time: "11:00 AM \u2013 12:15 PM IST",
      days: "Monday to Friday",
      title: "Goal-Oriented Yoga Programme",
      subtitle: "Holistic Practice \u2022 Hatha, Ashtanga, Vinyasa, Yin & Pranayama",
      desc: "A structured, holistic blend of Hatha Yoga, Ashtanga Yoga, Vinyasa Yoga, Yin Yoga, strength training and Pranayama. Focus on understanding body mechanics, improving asana alignment, developing strength and enhancing flexibility.",
      points: [
        "Inversions: Headstand, Handstand and Forearm Stand",
        "Deep Flexibility: Pancake Stretch",
        "Splits: Side Splits and Front Splits",
        "Backbends: Progressive back-bending practices",
        "Shoulder Mobility: Shoulder flexion, extension and thoracic opening",
        "Hip Mobility: Hip-opening practices and squat development"
      ],
      plans: [
        { id: "b3-1m", label: "1 Month", price: "\u20B95,000" },
        { id: "b3-3m", label: "3 Months", price: "\u20B99,000" },
        { id: "b3-6m", label: "6 Months", price: "\u20B913,000" }
      ]
    },
    {
      id: "batch-4",
      label: "Batch 4",
      badge: "Batch 04 \u2022 25 Sessions",
      time: "12:15 PM \u2013 1:15 PM IST",
      days: "Monday, Wednesday & Friday",
      title: "One-on-One Personal Yoga Sessions",
      subtitle: "Holistic Personalised Training \u2022 Hatha, Ashtanga, Vinyasa, Yin & Pranayama",
      desc: "Individualised yoga training tailored to your body, fitness level and personal goals. Focus on strength, flexibility, mobility, alignment and progressive development through guided one-on-one practice.",
      points: [],
      plans: [
        { id: "b4-1p", label: "1 Month (1 Person)", price: "\u20B910,000" },
        { id: "b4-2p", label: "Couples / 2 Friends (Both)", price: "\u20B915,000" }
      ]
    }
  ];

  var activeTab = "weekly";
  var selectedPlans = {
    "batch-1": "b1-1m",
    "batch-2": "b2-3m",
    "batch-3": "b3-1m",
    "batch-4": "b4-1p"
  };

  function getSelectedPlan(b) {
    var pid = selectedPlans[b.id];
    return b.plans.find(function(p){ return p.id === pid; }) || b.plans[0];
  }

  function renderScheduleBody(container) {
    if (activeTab === "weekly") {
      container.innerHTML =
        '<div class="space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pb-1">' +
            '<span class="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5E8C71]">Monday \u2013 Sunday | Weekly Practice Calendar</span>' +
            '<span class="text-[11px] text-[#5A6D63]">Click Batch 1\u20134 above for timings &amp; pricing</span>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
            WEEKLY_ASANA.map(function(d){
              return '<div class="rounded-2xl bg-white border border-[#DCE8DD] p-3.5 shadow-xs flex items-center gap-3.5">' +
                '<img src="' + d.img + '" alt="' + d.title + '" loading="lazy" class="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl object-cover flex-shrink-0 border border-[#E2ECE5]" />' +
                '<div class="min-w-0">' +
                  '<div class="text-[10px] font-bold uppercase tracking-widest text-[#5E8C71] mb-0.5">' + d.day + '</div>' +
                  '<h3 class="font-serif text-base sm:text-lg font-semibold text-[#122A1E] leading-snug">' + d.title + '</h3>' +
                  '<p class="text-xs text-[#5A6D63] mt-0.5 leading-snug">' + d.focus + '</p>' +
                '</div>' +
              '</div>';
            }).join("") +
            '<div class="rounded-2xl bg-[#EAF1E9] border border-[#C2DDD0] p-4 shadow-xs sm:col-span-2">' +
              '<div class="text-[10px] font-bold uppercase tracking-widest text-[#2C4E3A] mb-1">Saturday &amp; Sunday</div>' +
              '<h3 class="font-serif text-lg font-semibold text-[#122A1E] mb-2">Self-Practice &amp; Group Activities</h3>' +
              '<ul class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#3C5747]">' +
                '<li class="flex items-start gap-1.5"><span>\u2022</span><span>Watch and practise using pre-recorded yoga videos.</span></li>' +
                '<li class="flex items-start gap-1.5"><span>\u2022</span><span>Follow the activities or practices discussed in the group.</span></li>' +
                '<li class="flex items-start gap-1.5"><span>\u2022</span><span>Complete the assigned practice at your own pace.</span></li>' +
                '<li class="flex items-start gap-1.5"><span>\u2022</span><span>Focus on consistency and self-discipline.</span></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
        '</div>';
      return;
    }

    var b = BATCHES.find(function(item){ return item.id === activeTab; }) || BATCHES[0];
    var activePlan = getSelectedPlan(b);
    var pointsHtml = b.points.length
      ? '<div class="mt-4 pt-4 border-t border-[#DCE8DD]">' +
          '<p class="text-[11px] font-bold uppercase tracking-wider text-[#2C4E3A] mb-2.5">Focused Practice Towards Achieving:</p>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
            b.points.map(function(pt){
              var parts = pt.split(":");
              return '<div class="bg-[#F4F7F2] rounded-xl px-3 py-2 text-xs text-[#2C4E3A]"><strong>' + parts[0] + ':</strong>' + (parts[1] || '') + '</div>';
            }).join("") +
          '</div>' +
        '</div>'
      : '';

    var plansHtml =
      '<div class="mt-4 pt-4 border-t border-[#DCE8DD]">' +
        '<p class="text-[11px] font-bold uppercase tracking-wider text-[#2C4E3A] mb-2.5">Select Payment Option:</p>' +
        '<div class="flex flex-wrap gap-2">' +
          b.plans.map(function(pl){
            var sel = pl.id === activePlan.id;
            return '<button type="button" data-select-plan="' + pl.id + '" class="' + (
              sel
                ? 'px-3.5 py-2 rounded-xl bg-[#162E21] text-white text-xs font-semibold shadow-sm transition cursor-pointer'
                : 'px-3.5 py-2 rounded-xl bg-[#F4F7F2] hover:bg-[#EAF1E9] text-[#162E21] border border-[#C2DDD0] text-xs font-semibold transition cursor-pointer'
            ) + '">' + pl.label + ' \u2022 ' + pl.price + '</button>';
          }).join("") +
        '</div>' +
      '</div>';

    var joinUrl = "https://wa.me/916364215251?text=" + encodeURIComponent("Hari Om Bhuvan Ji! I would like to join " + b.label + " (" + b.title + ", " + b.time + ") - Plan: " + activePlan.label + " (" + activePlan.price + ").");

    container.innerHTML =
      '<div class="rounded-2xl bg-white border border-[#DCE8DD] p-5 sm:p-6 shadow-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 mb-3">' +
          '<span class="px-3 py-1 rounded-full bg-[#162E21] text-[#C2DDD0] text-[10px] font-bold tracking-wider uppercase">' + b.badge + '</span>' +
          '<span class="text-xs font-semibold text-[#2C4E3A]">' + b.time + ' &bull; ' + b.days + '</span>' +
        '</div>' +
        '<h3 class="font-serif text-xl sm:text-2xl font-semibold text-[#122A1E] uppercase tracking-wide">' + b.title + '</h3>' +
        (b.subtitle ? '<p class="text-xs font-semibold text-[#5E8C71] mt-1">' + b.subtitle + '</p>' : '') +
        '<p class="text-[#5A6D63] text-xs sm:text-sm leading-relaxed mt-3">' + b.desc + '</p>' +
        pointsHtml +
        plansHtml +
        '<div class="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#DCE8DD]">' +
          '<div><span class="text-[11px] uppercase tracking-wider text-[#5A6D63] block">Selected Plan</span><strong class="text-base font-bold text-[#122A1E]">' + activePlan.label + ', ' + activePlan.price + '</strong></div>' +
          '<a href="' + joinUrl + '" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 rounded-full bg-[#162E21] hover:bg-[#2C4E3A] text-white text-xs font-semibold shadow-sm transition">Join ' + b.label + ' (' + activePlan.price + ') &rarr;</a>' +
        '</div>' +
      '</div>';
  }

  function updateTabs(modal) {
    modal.querySelectorAll("[data-batch-tab]").forEach(function(btn) {
      var isActive = btn.getAttribute("data-batch-tab") === activeTab;
      btn.className = isActive
        ? "px-4 py-2 rounded-full bg-[#162E21] text-white text-xs font-semibold shadow-sm transition cursor-pointer"
        : "px-4 py-2 rounded-full bg-white hover:bg-[#EAF1E9] text-[#162E21] border border-[#C2DDD0] text-xs font-semibold transition cursor-pointer";
    });
  }

  function ensureScheduleModal() {
    var existing = document.getElementById("bmw-schedule-modal");
    if (existing) return existing;
    var modal = document.createElement("div");
    modal.id = "bmw-schedule-modal";
    modal.style.zIndex = "99999";
    modal.className = "fixed inset-0 z-[9999] hidden items-center justify-center bg-[#122A1E]/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto md:overflow-hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Weekly Yoga Class Schedule");
    modal.innerHTML = [
      '<div class="relative w-full max-w-3xl bg-[#FAFAF7] text-[#122A1E] rounded-3xl border border-[#C2DDD0] shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">',
        '<div class="bg-[#162E21] text-[#FAFAF7] px-6 py-5 flex items-start justify-between gap-4 border-b border-[#2C4E3A]">',
          '<div>',
            '<div class="flex items-center gap-2 text-[11px] font-sans font-bold tracking-[0.18em] uppercase" style="color:#C2DDD0">',
              '<span class="w-4 h-[1.5px] bg-[#C2DDD0] inline-block"></span>',
              '<span>Monday \u2013 Sunday &bull; All Live Timings in IST</span>',
            '</div>',
            '<h2 class="font-serif text-2xl sm:text-3xl font-medium tracking-wide uppercase mt-1" style="color:#FAFAF7">Weekly Yoga Schedule</h2>',
          '</div>',
          '<button type="button" id="bmw-schedule-close" aria-label="Close Schedule" class="p-2 rounded-full bg-[#2C4E3A] hover:bg-[#3A634B] transition cursor-pointer flex-shrink-0" style="color:#FAFAF7">',
            '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>',
          '</button>',
        '</div>',
        '<div class="px-5 sm:px-6 pt-4 pb-3 bg-[#F4F7F2] border-b border-[#DCE8DD] flex flex-wrap items-center gap-2">',
          '<button type="button" data-batch-tab="weekly">Weekly Asana</button>',
          BATCHES.map(function(b){
            return '<button type="button" data-batch-tab="' + b.id + '">' + b.label + '</button>';
          }).join(""),
        '</div>',
        '<div id="bmw-schedule-body" class="p-5 sm:p-6 overflow-y-auto font-sans"></div>',
        '<div class="bg-[#F4F7F2] px-5 py-3 border-t border-[#DCE8DD] flex flex-wrap items-center justify-between gap-3">',
          '<span class="text-xs text-[#5A6D63]">Holistic Practice: Hatha, Ashtanga, Vinyasa, Yin &amp; Pranayama</span>',
          '<a href="https://wa.me/916364215251?text=Hari%20Om%20Bhuvan%20Ji!%20I%20would%20like%20help%20choosing%20a%20batch." target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-full border border-[#2C4E3A] text-[#162E21] hover:bg-[#EAF1E9] text-xs font-semibold transition">WhatsApp Support</a>',
        '</div>',
      '</div>'
    ].join("");
    document.body.appendChild(modal);

    modal.addEventListener("click", function(e) {
      var tab = e.target.closest("[data-batch-tab]");
      if (tab) {
        activeTab = tab.getAttribute("data-batch-tab");
        renderScheduleBody(modal.querySelector("#bmw-schedule-body"));
        updateTabs(modal);
        return;
      }
      var planBtn = e.target.closest("[data-select-plan]");
      if (planBtn) {
        selectedPlans[activeTab] = planBtn.getAttribute("data-select-plan");
        renderScheduleBody(modal.querySelector("#bmw-schedule-body"));
        return;
      }
      if (e.target === modal || e.target.closest("#bmw-schedule-close")) {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
      }
    });
    renderScheduleBody(modal.querySelector("#bmw-schedule-body"));
    updateTabs(modal);
    return modal;
  }

  window.openScheduleModal = function(tabId) {
    var calModal = document.getElementById("bmw-calendar-table-modal");
    if (calModal) { calModal.classList.add("hidden"); calModal.classList.remove("flex"); }
    if (tabId) { activeTab = tabId; }
    var modal = ensureScheduleModal();
    renderScheduleBody(modal.querySelector("#bmw-schedule-body"));
    updateTabs(modal);
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  };

  document.addEventListener("click", function(e) {
    var btn = e.target.closest("[data-open-schedule]");
    if (btn) {
      e.preventDefault();
      window.openScheduleModal();
    }
  });
})();
;(function(){
  if (window.__BMW_CLEAN_SCROLL_INIT__) return;
  window.__BMW_CLEAN_SCROLL_INIT__ = true;

  function scrollToSection(id) {
    if (!id) return false;
    var el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    }
    return false;
  }

  document.addEventListener("click", function(e) {
    var link = e.target.closest("a[href]");
    if (!link) return;
    var rawHref = link.getAttribute("href") || "";
    if (!rawHref || rawHref === "#" || rawHref.indexOf("#") === -1) return;
    if (link.hasAttribute("download") || link.getAttribute("target") === "_blank") return;

    var hashIdx = rawHref.indexOf("#");
    var pathPart = rawHref.slice(0, hashIdx);
    var targetId = rawHref.slice(hashIdx + 1);
    if (!targetId) return;

    var isHomeTarget = pathPart === "" || pathPart === "/";
    if (isHomeTarget && (pathPart === "/" || window.location.pathname === "/")) {
      e.preventDefault();
      if (window.location.pathname === "/") {
        scrollToSection(targetId);
        if (window.location.hash) {
          history.replaceState(null, "", window.location.pathname + window.location.search);
        }
      } else {
        try { sessionStorage.setItem("bmw_scroll_to", targetId); } catch (_) {}
        window.location.href = "/";
      }
    } else if (pathPart === "" && document.getElementById(targetId)) {
      e.preventDefault();
      scrollToSection(targetId);
      if (window.location.hash) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    }
  });

  function handlePendingScroll() {
    if (window.location.pathname !== "/") return;
    var pending = null;
    try {
      pending = sessionStorage.getItem("bmw_scroll_to");
      if (pending) sessionStorage.removeItem("bmw_scroll_to");
    } catch (_) {}

    if (!pending && window.location.hash && window.location.hash.length > 1) {
      pending = window.location.hash.slice(1);
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    if (!pending) return;

    var attempts = 0;
    var timer = setInterval(function() {
      attempts++;
      if (scrollToSection(pending) || attempts > 30) {
        clearInterval(timer);
      }
    }, 100);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", handlePendingScroll);
  } else {
    handlePendingScroll();
  }
})();
;(function(){
  if (window.__BMW_CALENDAR_TABLE_INIT__) return;
  window.__BMW_CALENDAR_TABLE_INIT__ = true;

  var ROWS = [
    { name: "Batch 01: Pranayama", tag: "GROUP", tagCls: "bg-[#EAF1E9] text-[#162E21]", level: "All Levels", levelCls: "bg-emerald-50 text-emerald-800", days: "Mon - Fri (5:15 - 5:45 AM IST)", guidance: "Breath & Awareness", access: "23 Sessions \u2022 \u20B91,500/mo", batchId: "batch-1" },
    { name: "Batch 02: Goal-Oriented Yoga", tag: "BEGINNER", tagCls: "bg-[#EAF1E9] text-[#162E21]", level: "Beginner & Intermediate", levelCls: "bg-sky-50 text-sky-800", days: "Mon - Fri (5:45 - 6:45 AM IST)", guidance: "Real-time Alignment", access: "23 Sessions \u2022 \u20B92,000/mo", batchId: "batch-2" },
    { name: "Batch 03: Goal-Oriented Programme", tag: "HOLISTIC", tagCls: "bg-[#162E21] text-[#C2DDD0]", level: "Intermediate - Advanced", levelCls: "bg-rose-50 text-rose-800", days: "Mon - Fri (11:00 AM - 12:15 PM IST)", guidance: "Mechanics & Mobility", access: "23 Sessions \u2022 \u20B95,000/mo", batchId: "batch-3" },
    { name: "Batch 04: 1-on-1 Personal Yoga", tag: "VIP", tagCls: "bg-purple-100 text-purple-800", level: "Individualised", levelCls: "bg-purple-50 text-purple-800", days: "Mon, Wed & Fri (12:15 - 1:15 PM IST)", guidance: "1-on-1 Private Dedicated", access: "25 Sessions \u2022 \u20B910,000", batchId: "batch-4" },
    { name: "Chair Yoga", tag: "GENTLE", tagCls: "bg-[#EAF1E9] text-[#162E21]", level: "Seniors & Desk Wellness", levelCls: "bg-amber-50 text-amber-800", days: "Flexible Group / 1-on-1", guidance: "Seated Mobility & Spine", access: "24/7 LMS Access", href: "/classes/" },
    { name: "Yin Yoga & Restorative", tag: "CALM", tagCls: "bg-[#EAF1E9] text-[#162E21]", level: "Slow & Sustained", levelCls: "bg-emerald-50 text-emerald-800", days: "Included in Holistic Batches", guidance: "Fascia & Nervous System", access: "24/7 LMS Access", href: "/classes/" }
  ];

  function ensureCalendarTableModal() {
    var existing = document.getElementById("bmw-calendar-table-modal");
    if (existing) return existing;
    var modal = document.createElement("div");
    modal.id = "bmw-calendar-table-modal";
    modal.style.zIndex = "99999";
    modal.className = "fixed inset-0 z-[9999] hidden items-center justify-center bg-[#122A1E]/75 backdrop-blur-sm p-4 overflow-y-auto";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Yoga Classes & Batch Calendar");
    modal.innerHTML = [
      '<div class="relative w-full max-w-6xl bg-white text-[#122A1E] rounded-3xl border border-[#C2DDD0] shadow-2xl overflow-hidden my-auto max-h-[92vh] md:max-h-none flex flex-col">',
        '<div class="bg-[#162E21] px-5 py-3.5 flex items-center justify-between gap-4" style="color:#FAFAF7">',
          '<div>',
            '<div class="text-[10px] font-bold tracking-[0.18em] uppercase" style="color:#C2DDD0">Bhuvan Maps Wellness &bull; Live IST Calendar</div>',
            '<h2 class="font-serif text-xl sm:text-2xl font-medium tracking-wide uppercase mt-0.5" style="color:#FAFAF7">Classes &amp; Batch Schedule Overview</h2>',
          '</div>',
          '<button type="button" id="bmw-caltable-close" aria-label="Close Calendar" class="p-2 rounded-full bg-[#2C4E3A] hover:bg-[#3A634B] transition cursor-pointer flex-shrink-0" style="color:#FAFAF7">',
            '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>',
          '</button>',
        '</div>',
        '<div class="overflow-x-auto md:overflow-visible">',
          '<table class="w-full text-left border-collapse text-xs">',
            '<thead>',
              '<tr class="bg-[#162E21] uppercase tracking-wider text-[11px]" style="color:#FAFAF7;border-top:1px solid rgba(194,221,208,0.2)">',
                '<th class="py-2.5 px-3.5 font-semibold">Discipline / Batch</th>',
                '<th class="py-2.5 px-3 font-semibold">Level</th>',
                '<th class="py-2.5 px-3 font-semibold">Schedule (IST)</th>',
                '<th class="py-2.5 px-3 font-semibold">Live Guidance</th>',
                '<th class="py-2.5 px-3 font-semibold">Sessions &amp; Pricing</th>',
                '<th class="py-2.5 px-3.5 font-semibold text-right">Action</th>',
              '</tr>',
            '</thead>',
            '<tbody class="divide-y divide-slate-100">',
              ROWS.map(function(r) {
                var actionHtml = r.batchId
                  ? '<button type="button" data-jump-batch="' + r.batchId + '" class="font-semibold text-[#162E21] hover:text-[#5E8C71] transition cursor-pointer whitespace-nowrap">Details &rarr;</button>'
                  : '<a href="' + r.href + '" class="font-semibold text-[#162E21] hover:text-[#5E8C71] transition whitespace-nowrap">Details &rarr;</a>';
                return '<tr class="hover:bg-[#F4F7F2]/70 transition">' +
                  '<td class="py-2.5 px-3.5 font-semibold text-[#122A1E]">' + r.name + ' <span class="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ' + r.tagCls + '">' + r.tag + '</span></td>' +
                  '<td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-md text-[11px] font-semibold inline-block ' + r.levelCls + '">' + r.level + '</span></td>' +
                  '<td class="py-2.5 px-3 text-slate-600">' + r.days + '</td>' +
                  '<td class="py-2.5 px-3 text-[#2C4E3A] font-medium">\u2713 ' + r.guidance + '</td>' +
                  '<td class="py-2.5 px-3 text-slate-600">\u2713 ' + r.access + '</td>' +
                  '<td class="py-2.5 px-3.5 text-right whitespace-nowrap">' + actionHtml + '</td>' +
                '</tr>';
              }).join(""),
            '</tbody>',
          '</table>',
        '</div>',
        '<div class="bg-[#F4F7F2] px-6 py-3.5 border-t border-[#DCE8DD] flex flex-wrap items-center justify-between gap-3">',
          '<span class="text-xs text-[#5A6D63]">Click Details on any batch for full details, timings &amp; payment options</span>',
          '<div class="flex items-center gap-2"><button type="button" data-open-schedule="true" class="px-4 py-2 rounded-full bg-[#5E8C71] hover:bg-[#2C4E3A] text-white text-xs font-semibold transition cursor-pointer">Join Now &rarr;</button><a href="/classes/" class="px-4 py-2 rounded-full bg-[#162E21] hover:bg-[#2C4E3A] text-white text-xs font-semibold transition">Explore All Classes &rarr;</a></div>',
        '</div>',
      '</div>'
    ].join("");
    document.body.appendChild(modal);

    modal.addEventListener("click", function(e) {
      var jump = e.target.closest("[data-jump-batch]");
      if (jump) {
        var bid = jump.getAttribute("data-jump-batch");
        modal.classList.add("hidden");
        modal.classList.remove("flex");
        if (typeof window.openScheduleModal === "function") {
          window.openScheduleModal(bid);
        }
        return;
      }
      if (e.target === modal || e.target.closest("#bmw-caltable-close")) {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
      }
    });
    return modal;
  }

  window.openCalendarTableModal = function() {
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (_) { window.scrollTo(0, 0); }
    var schedModal = document.getElementById("bmw-schedule-modal");
    if (schedModal) { schedModal.classList.add("hidden"); schedModal.classList.remove("flex"); }
    var modal = ensureCalendarTableModal();
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  };

  document.addEventListener("click", function(e) {
    var btn = e.target.closest("[data-open-calendar-table]");
    if (btn) {
      e.preventDefault();
      window.openCalendarTableModal();
    }
  });
})();
