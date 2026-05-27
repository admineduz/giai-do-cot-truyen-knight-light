// @ts-nocheck
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy } from 'lucide-react';

// --- Khởi tạo Tailwind trực tiếp qua CDN ---
const injectTailwind = () => {
  if (!document.getElementById('tailwind-cdn')) {
    const script = document.createElement('script');
    script.id = 'tailwind-cdn';
    script.src = 'https://cdn.tailwindcss.com';
    document.head.appendChild(script);
  }
};

// --- ICONS (Custom SVGs) ---
const Play = ({ size = 24, fill = 'none', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polygon points="5 3 19 12 5 21 5 3"></polygon>
  </svg>
);
const Star = ({ size = 24, fill = 'none', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);
const ChevronRight = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polyline points="9 18 15 12 9 6"></polyline>
  </svg>
);
const Volume2 = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
  </svg>
);
const RotateCcw = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polyline points="1 4 1 10 7 10"></polyline>
    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
  </svg>
);
const Shield = ({ size = 24, fill = 'none', className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
  </svg>
);

// --- AUDIO UTILS ---
const playSound = (type) => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === 'correct') {
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        1046.5,
        audioCtx.currentTime + 0.1
      );
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + 0.4
      );
      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + 0.4);
    } else if (type === 'wrong') {
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        100,
        audioCtx.currentTime + 0.2
      );
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + 0.2
      );
      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + 0.2);
    } else if (type === 'click') {
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + 0.1
      );
      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + 0.1);
    }
  } catch (e) {
    console.log('Audio API not supported');
  }
};

// --- ENGLISH ONLY NATIVE TTS ---
const speak = (text) => {
  if (!window.speechSynthesis) return;

  // Ngắt giọng cũ nếu bé bấm liên tục
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 1.0;
  utterance.pitch = 1.0; // Cao độ chuẩn, không bị méo tiếng

  const voices = window.speechSynthesis.getVoices();
  // Ưu tiên giọng nữ tiếng Anh
  const femaleVoice = voices.find(
    (v) =>
      v.lang.startsWith('en') &&
      (v.name.includes('Samantha') ||
        v.name.includes('Zira') ||
        v.name.includes('Female') ||
        v.name.includes('Google US English'))
  );

  if (femaleVoice) {
    utterance.voice = femaleVoice;
  }

  window.speechSynthesis.speak(utterance);
};

const fireConfetti = () => {
  const colors = ['#d4af37', '#fcd34d', '#fbbf24', '#ffffff', '#60a5fa'];
  for (let i = 0; i < 60; i++) {
    const confetti = document.createElement('div');
    confetti.className =
      'fixed w-2 h-4 rounded-sm z-[100] animate-fall opacity-80';
    confetti.style.left = Math.random() * 100 + 'vw';
    confetti.style.top = '-20px';
    confetti.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
    confetti.style.animationDuration = Math.random() * 2 + 1.5 + 's';
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 3500);
  }
};

// --- PORTRAIT SVGS FOR DIALOG (RPG STYLE) ---
const PortraitSilverKnight = () => (
  <svg
    viewBox="0 0 100 100"
    className="w-full h-full bg-gradient-to-br from-slate-600 to-slate-900 border-4 border-[#d4af37] rounded-lg shadow-inner"
  >
    <circle cx="50" cy="50" r="45" fill="#475569" />
    <path d="M25 80 C25 40, 75 40, 75 80 Z" fill="#94a3b8" />
    <path d="M30 40 C30 15, 70 15, 70 40 L70 70 L30 70 Z" fill="#cbd5e1" />
    <rect x="25" y="45" width="50" height="20" rx="3" fill="#64748b" />
    <rect x="35" y="50" width="10" height="5" fill="#0f172a" />
    <rect x="55" y="50" width="10" height="5" fill="#0f172a" />
    <path d="M50 20 Q30 -10 15 5 Q30 10 50 20 Z" fill="#22c55e" />
  </svg>
);

const PortraitGuard = () => (
  <svg
    viewBox="0 0 100 100"
    className="w-full h-full bg-gradient-to-br from-stone-600 to-stone-900 border-4 border-[#d4af37] rounded-lg shadow-inner"
  >
    <circle cx="50" cy="50" r="45" fill="#57534e" />
    <path d="M25 90 C25 50, 75 50, 75 90 Z" fill="#78716c" />
    <path d="M35 30 C35 15, 65 15, 65 30 L65 60 L35 60 Z" fill="#a8a29e" />
    <rect x="30" y="40" width="40" height="10" fill="#44403c" />
    <circle cx="40" cy="45" r="2" fill="#1c1917" />
    <circle cx="60" cy="45" r="2" fill="#1c1917" />
    <path d="M50 15 L50 30" stroke="#d6d3d1" strokeWidth="4" />
  </svg>
);

const PortraitGoldKnight = () => (
  <svg
    viewBox="0 0 100 100"
    className="w-full h-full bg-gradient-to-br from-yellow-700 to-yellow-950 border-4 border-[#d4af37] rounded-lg shadow-inner"
  >
    <circle cx="50" cy="50" r="45" fill="#ca8a04" />
    <path d="M15 90 C15 40, 85 40, 85 90 Z" fill="#eab308" />
    <path d="M25 35 C25 10, 75 10, 75 35 L75 65 L25 65 Z" fill="#fde047" />
    <rect x="20" y="45" width="60" height="20" rx="3" fill="#ca8a04" />
    <rect x="35" y="50" width="10" height="5" fill="#0f172a" />
    <rect x="55" y="50" width="10" height="5" fill="#0f172a" />
    <path d="M50 20 Q70 -10 85 5 Q70 10 50 20 Z" fill="#ef4444" />
  </svg>
);

const PortraitKing = () => (
  <svg
    viewBox="0 0 100 100"
    className="w-full h-full bg-gradient-to-br from-purple-800 to-indigo-950 border-4 border-[#d4af37] rounded-lg shadow-inner"
  >
    <circle cx="50" cy="50" r="45" fill="#581c87" />
    <path d="M25 90 C25 50, 75 50, 75 90 Z" fill="#7e22ce" />
    <circle cx="50" cy="55" r="20" fill="#fde047" />
    <path d="M35 55 Q50 85 65 55 Z" fill="#e5e7eb" />
    <path d="M30 40 L40 20 L50 35 L60 20 L70 40 Z" fill="#facc15" />
    <circle cx="45" cy="50" r="3" fill="#000" />
    <circle cx="55" cy="50" r="3" fill="#000" />
  </svg>
);

// --- SCENE SVGS (RPG ENHANCED) ---
const CastleBackground = () => (
  <svg
    width="100%"
    height="100%"
    preserveAspectRatio="none"
    viewBox="0 0 1000 600"
    className="absolute inset-0 z-0"
  >
    <defs>
      <linearGradient id="sky1" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#1e3a8a" />
        <stop offset="60%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#93c5fd" />
      </linearGradient>
      <pattern id="brick" width="40" height="40" patternUnits="userSpaceOnUse">
        <rect width="40" height="40" fill="#64748b" />
        <rect
          width="40"
          height="18"
          fill="#475569"
          stroke="#1e293b"
          strokeWidth="2"
        />
        <rect
          y="20"
          x="-20"
          width="40"
          height="18"
          fill="#475569"
          stroke="#1e293b"
          strokeWidth="2"
        />
        <rect
          y="20"
          x="20"
          width="40"
          height="18"
          fill="#475569"
          stroke="#1e293b"
          strokeWidth="2"
        />
      </pattern>
    </defs>
    <rect width="1000" height="600" fill="url(#sky1)" />
    <path
      d="M0 450 Q150 300 300 450 T700 350 T1000 450 L1000 600 L0 600 Z"
      fill="#0f172a"
      opacity="0.4"
    />
    <rect x="0" y="300" width="1000" height="300" fill="url(#brick)" />
    <rect x="0" y="260" width="120" height="60" fill="url(#brick)" />
    <rect x="180" y="260" width="120" height="60" fill="url(#brick)" />
    <rect x="360" y="260" width="120" height="60" fill="url(#brick)" />
    <rect x="540" y="260" width="120" height="60" fill="url(#brick)" />
    <rect x="720" y="260" width="120" height="60" fill="url(#brick)" />
    <rect x="900" y="260" width="120" height="60" fill="url(#brick)" />
    <rect
      x="350"
      y="350"
      width="300"
      height="250"
      fill="#451a03"
      rx="150"
      ry="150"
    />
    <rect x="350" y="450" width="300" height="150" fill="#451a03" />
    <path
      d="M400 350 L400 600 M450 350 L450 600 M500 350 L500 600 M550 350 L550 600 M600 350 L600 600"
      stroke="#290f01"
      strokeWidth="8"
    />
    <path
      d="M350 450 Q500 400 650 450"
      stroke="#78716c"
      strokeWidth="12"
      fill="none"
    />
    <path
      d="M350 550 Q500 500 650 550"
      stroke="#78716c"
      strokeWidth="12"
      fill="none"
    />
    <rect
      x="680"
      y="400"
      width="120"
      height="140"
      fill="#fef3c7"
      stroke="#78350f"
      strokeWidth="8"
      transform="rotate(-5 740 470)"
    />
    <line x1="740" y1="390" x2="740" y2="410" stroke="#000" strokeWidth="4" />
    <circle cx="740" cy="390" r="4" fill="#ef4444" />
    <text
      x="740"
      y="440"
      fontFamily="serif"
      fontSize="24"
      fontWeight="bold"
      fill="#78350f"
      textAnchor="middle"
      transform="rotate(-5 740 470)"
    >
      NOTICE
    </text>
    <line
      x1="700"
      y1="460"
      x2="780"
      y2="460"
      stroke="#b45309"
      strokeWidth="4"
      transform="rotate(-5 740 470)"
      strokeDasharray="10 5"
    />
    <line
      x1="700"
      y1="480"
      x2="760"
      y2="480"
      stroke="#b45309"
      strokeWidth="4"
      transform="rotate(-5 740 470)"
    />
    <line
      x1="700"
      y1="500"
      x2="770"
      y2="500"
      stroke="#b45309"
      strokeWidth="4"
      transform="rotate(-5 740 470)"
    />
  </svg>
);

const TentBackground = () => (
  <svg
    width="100%"
    height="100%"
    preserveAspectRatio="none"
    viewBox="0 0 1000 600"
    className="absolute inset-0 z-0"
  >
    <defs>
      <linearGradient id="sky2" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#bae6fd" />
      </linearGradient>
      <linearGradient id="grass" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#84cc16" />
        <stop offset="100%" stopColor="#4d7c0f" />
      </linearGradient>
    </defs>
    <rect width="1000" height="600" fill="url(#sky2)" />
    <path
      d="M0 400 Q250 350 500 400 T1000 400 L1000 600 L0 600 Z"
      fill="url(#grass)"
    />
    <polygon points="500,100 200,450 800,450" fill="#b91c1c" />
    <polygon points="500,100 300,450 400,450" fill="#facc15" />
    <polygon points="500,100 500,450 600,450" fill="#facc15" />
    <polygon points="500,100 700,450 800,450" fill="#facc15" />
    <polygon points="500,100 350,450 500,450" fill="#7f1d1d" />
    <polygon points="500,100 650,450 500,450" fill="#7f1d1d" />
    <line x1="500" y1="100" x2="500" y2="20" stroke="#451a03" strokeWidth="6" />
    <polygon points="500,20 600,40 500,60" fill="#ef4444" />
    <rect x="850" y="400" width="10" height="80" fill="#78350f" />
    <rect x="950" y="380" width="10" height="100" fill="#78350f" />
    <rect x="830" y="420" width="150" height="10" fill="#92400e" />
    <rect x="830" y="450" width="150" height="10" fill="#92400e" />
  </svg>
);

const TrackBackground = () => (
  <svg
    width="100%"
    height="100%"
    preserveAspectRatio="none"
    viewBox="0 0 1000 600"
    className="absolute inset-0 z-0"
  >
    <defs>
      <linearGradient id="sky3" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="50%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#fde047" />
      </linearGradient>
      <linearGradient id="mud" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#78350f" />
        <stop offset="100%" stopColor="#451a03" />
      </linearGradient>
    </defs>
    <rect width="1000" height="600" fill="url(#sky3)" />
    <rect
      x="0"
      y="300"
      width="1000"
      height="100"
      fill="#9a3412"
      opacity="0.6"
    />
    <path
      d="M0 300 L20 280 L40 300 L60 270 L80 300 L100 280 L120 300 ... Z"
      fill="#431407"
      opacity="0.5"
    />
    <rect x="0" y="380" width="1000" height="220" fill="url(#mud)" />
    <rect
      x="0"
      y="450"
      width="1000"
      height="30"
      fill="#f8fafc"
      stroke="#cbd5e1"
      strokeWidth="4"
    />
    <path d="M0 465 L1000 465" stroke="#ef4444" strokeWidth="10" />
    <rect
      x="600"
      y="520"
      width="80"
      height="8"
      fill="#475569"
      transform="rotate(15 600 520)"
    />
    <rect
      x="620"
      y="540"
      width="60"
      height="8"
      fill="#475569"
      transform="rotate(-20 620 540)"
    />
    <circle cx="700" cy="560" r="15" fill="#facc15" />
    <ellipse
      cx="680"
      cy="520"
      rx="10"
      ry="20"
      fill="#facc15"
      transform="rotate(45 680 520)"
    />
  </svg>
);

const TrophyBackground = () => (
  <svg
    width="100%"
    height="100%"
    preserveAspectRatio="none"
    viewBox="0 0 1000 600"
    className="absolute inset-0 z-0"
  >
    <defs>
      <linearGradient id="sky4" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#312e81" />
        <stop offset="100%" stopColor="#4c1d95" />
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fef08a" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1000" height="600" fill="url(#sky4)" />
    <circle cx="200" cy="150" r="2" fill="#fff" className="animate-pulse" />
    <circle cx="800" cy="100" r="3" fill="#fff" className="animate-pulse" />
    <circle cx="600" cy="200" r="2" fill="#fff" className="animate-pulse" />
    <circle cx="300" cy="250" r="1.5" fill="#fff" />
    <path d="M100 600 L300 400 L700 400 L900 600 Z" fill="#64748b" />
    <path d="M200 600 L350 450 L650 450 L800 600 Z" fill="#475569" />
    <path d="M400 600 L450 400 L550 400 L600 600 Z" fill="#dc2626" />
    <circle cx="500" cy="350" r="150" fill="url(#glow)" />
    <rect x="470" y="380" width="60" height="20" fill="#b45309" />
    <path d="M450 330 C450 380, 550 380, 550 330 Z" fill="#facc15" />
    <rect x="490" y="300" width="20" height="30" fill="#facc15" />
    <path d="M440 280 L560 280 L540 300 L460 300 Z" fill="#facc15" />
    <circle cx="500" cy="260" r="20" fill="#eab308" />
    <rect x="380" y="250" width="40" height="150" fill="#4c1d95" />
    <circle cx="400" cy="230" r="20" fill="#4c1d95" />
    <rect x="580" y="270" width="30" height="130" fill="#831843" />
    <circle cx="595" cy="250" r="15" fill="#831843" />
  </svg>
);

const SilverKnightSVG = ({ className }) => (
  <svg
    viewBox="0 0 100 120"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    style={{ filter: 'drop-shadow(0 10px 8px rgba(0,0,0,0.5))' }}
  >
    <g transform="translate(10, 10)">
      <rect x="30" y="45" width="30" height="40" rx="5" fill="#94a3b8" />
      <path d="M25 45 Q45 60 65 45 Z" fill="#64748b" />
      <rect x="40" y="45" width="10" height="15" fill="#1e293b" />
      <rect x="33" y="85" width="8" height="20" rx="2" fill="#94a3b8" />
      <rect x="49" y="85" width="8" height="20" rx="2" fill="#94a3b8" />
      <rect x="20" y="45" width="10" height="25" rx="3" fill="#94a3b8" />
      <rect x="60" y="45" width="10" height="25" rx="3" fill="#94a3b8" />
      <path d="M30 25 C30 10, 60 10, 60 25 L60 45 L30 45 Z" fill="#cbd5e1" />
      <path
        d="M35 15 Q45 5 55 15"
        stroke="#94a3b8"
        strokeWidth="2"
        fill="none"
      />
      <rect x="28" y="25" width="34" height="15" rx="2" fill="#64748b" />
      <rect x="35" y="28" width="8" height="4" fill="#0f172a" />
      <rect x="47" y="28" width="8" height="4" fill="#0f172a" />
      <path d="M45 10 Q30 -10 20 0 Q30 5 45 10 Z" fill="#22c55e" />
      <rect x="15" y="20" width="4" height="60" fill="#475569" />
      <polygon points="12,20 22,20 17,5" fill="#94a3b8" />
    </g>
  </svg>
);

const GoldKnightSVG = ({ className, pose = 'stand' }) => (
  <svg
    viewBox="0 0 100 120"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    style={{ filter: 'drop-shadow(0 10px 8px rgba(0,0,0,0.5))' }}
  >
    <g
      transform={
        pose === 'fall' ? 'translate(60, 110) rotate(-90)' : 'translate(10, 10)'
      }
    >
      <ellipse cx="45" cy="65" rx="25" ry="25" fill="#facc15" />
      <path d="M25 65 Q45 80 65 65 Z" fill="#ca8a04" />
      {pose !== 'fall' && (
        <rect x="33" y="90" width="8" height="15" rx="2" fill="#facc15" />
      )}
      {pose !== 'fall' && (
        <rect x="49" y="90" width="8" height="15" rx="2" fill="#facc15" />
      )}
      {pose === 'fall' && (
        <rect
          x="25"
          y="85"
          width="8"
          height="15"
          rx="2"
          fill="#facc15"
          transform="rotate(30 25 85)"
        />
      )}
      {pose === 'fall' && (
        <rect
          x="55"
          y="85"
          width="8"
          height="15"
          rx="2"
          fill="#facc15"
          transform="rotate(-30 55 85)"
        />
      )}
      <rect x="15" y="50" width="12" height="20" rx="4" fill="#facc15" />
      <rect x="63" y="50" width="12" height="20" rx="4" fill="#facc15" />
      <path d="M30 25 C30 10, 60 10, 60 25 L60 45 L30 45 Z" fill="#fde047" />
      {pose === 'fall' ? (
        <g>
          <rect x="32" y="28" width="26" height="15" fill="#fcd34d" />
          <path
            d="M35 38 Q45 32 55 38 Q50 42 45 42 Q40 42 35 38"
            fill="#451a03"
          />
          <circle cx="40" cy="33" r="2" fill="#000" />
          <circle cx="50" cy="33" r="2" fill="#000" />
        </g>
      ) : (
        <g>
          <rect x="28" y="25" width="34" height="15" rx="2" fill="#ca8a04" />
          <rect x="35" y="28" width="8" height="4" fill="#0f172a" />
          <rect x="47" y="28" width="8" height="4" fill="#0f172a" />
        </g>
      )}
      <path d="M45 10 Q60 -10 70 0 Q60 5 45 10 Z" fill="#ef4444" />
      <path d="M40 55 L50 65 L60 55 Z" fill="#ef4444" />
    </g>
  </svg>
);

// --- UI COMPONENTS ---
const RPGButton = ({
  onClick,
  children,
  className = '',
  disabled = false,
  active = false,
}) => (
  <button
    onClick={() => {
      if (!disabled) {
        playSound('click');
        onClick();
      }
    }}
    disabled={disabled}
    className={`relative group px-6 py-3 font-bold text-xl md:text-2xl tracking-wider rounded-lg transition-all duration-100 ${
      disabled
        ? 'opacity-50 cursor-not-allowed filter grayscale'
        : 'active:translate-y-2 active:shadow-none cursor-pointer'
    } ${className}`}
    style={{
      background: active
        ? 'linear-gradient(to bottom, #d97706, #92400e)'
        : 'linear-gradient(to bottom, #f59e0b, #b45309)',
      border: '2px solid #451a03',
      boxShadow: active
        ? 'none'
        : '0 6px 0 0 #451a03, 0 10px 15px -3px rgba(0, 0, 0, 0.5)',
      textShadow: '1px 2px 2px rgba(0,0,0,0.5)',
      color: '#fef3c7',
    }}
  >
    <div className="absolute inset-0 rounded-lg border border-[#fbbf24] opacity-50 pointer-events-none"></div>
    <div className="flex items-center justify-center gap-2 relative z-10">
      {children}
    </div>
  </button>
);

const RPGSpeakerButton = ({ onClick }) => (
  <button
    onClick={onClick}
    className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-b from-[#fbbf24] to-[#b45309] border-2 border-[#451a03] shadow-[0_4px_0_0_#451a03] active:translate-y-1 active:shadow-none transition-transform"
  >
    <Volume2 size={24} className="text-[#fef3c7]" />
  </button>
);

// --- PUZZLE COMPONENTS (RPG THEMED) ---
const ActionTimer = ({ duration, isActive, onTimeUp }) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev <= 0) {
          clearInterval(interval);
          onTimeUp();
          return 0;
        }
        return prev - 100 / (duration * 10);
      });
    }, 100);
    return () => clearInterval(interval);
  }, [duration, isActive, onTimeUp]);

  return (
    <div className="w-full h-4 bg-slate-900 rounded-full border-2 border-[#d4af37] overflow-hidden mb-6 shadow-inner relative">
      <div className="absolute inset-0 opacity-30 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PHBhdGggZD0iTTAgMGg0MHY0MEgweiIgZmlsbD0ibm9uZSIvPjxwb2x5Z29uIHBvaW50cz0iMCA0MCAyMCAwIDQwIDQwIiBmaWxsPSIjZmZmIi8+PC9zdmc+')] bg-repeat" />
      <div
        className={`h-full transition-all duration-100 ease-linear ${
          progress > 40
            ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
            : progress > 20
            ? 'bg-gradient-to-r from-yellow-600 to-yellow-400'
            : 'bg-gradient-to-r from-red-700 to-red-500'
        }`}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};

const ScrollPaper = ({ children, title }) => (
  <div className="w-full max-w-3xl mx-auto relative mt-8">
    <div className="h-8 md:h-12 w-[105%] -ml-[2.5%] bg-gradient-to-b from-[#e7d5a5] to-[#cba358] border-2 border-[#78350f] rounded-full shadow-[0_5px_15px_rgba(0,0,0,0.5)] flex items-center justify-center relative z-20">
      <div className="absolute left-0 w-6 h-6 md:w-10 md:h-10 bg-[#78350f] rounded-full -ml-3"></div>
      <div className="absolute right-0 w-6 h-6 md:w-10 md:h-10 bg-[#78350f] rounded-full -mr-3"></div>
      <span className="font-serif font-black text-xl md:text-2xl text-[#451a03] tracking-widest uppercase">
        {title}
      </span>
    </div>
    <div
      className="bg-[#f4e4bc] border-x-4 border-[#cba358] shadow-2xl relative z-10 px-6 py-10 md:px-12 md:py-12 min-h-[300px]"
      style={{
        backgroundImage: 'radial-gradient(#d4af37 0.5px, transparent 0.5px)',
        backgroundSize: '10px 10px',
      }}
    >
      {children}
    </div>
    <div className="h-8 md:h-12 w-[105%] -ml-[2.5%] bg-gradient-to-t from-[#e7d5a5] to-[#cba358] border-2 border-[#78350f] rounded-full shadow-[0_-5px_15px_rgba(0,0,0,0.3)] relative z-20">
      <div className="absolute left-0 w-6 h-6 md:w-10 md:h-10 bg-[#78350f] rounded-full -ml-3 mt-0.5 md:mt-1"></div>
      <div className="absolute right-0 w-6 h-6 md:w-10 md:h-10 bg-[#78350f] rounded-full -mr-3 mt-0.5 md:mt-1"></div>
    </div>
  </div>
);

const FillBlankPuzzle = ({ textParts, dropWord, options, onComplete }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [isFilled, setIsFilled] = useState(false);
  const [error, setError] = useState(false);

  const handleOptionTap = (opt) => {
    speak(opt);
    setSelectedOption(opt);
    setError(false);
  };

  const handleSlotTap = () => {
    if (!selectedOption) return;
    if (selectedOption === dropWord) {
      setIsFilled(true);
      playSound('correct');
      fireConfetti();
      setTimeout(onComplete, 2000);
    } else {
      playSound('wrong');
      setError(true);
      setTimeout(() => setError(false), 500);
      setSelectedOption(null);
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="flex flex-wrap items-end justify-center gap-3 mb-12 text-3xl md:text-5xl font-bold text-[#451a03] font-serif leading-relaxed text-center">
        <span>{textParts[0]}</span>
        <div
          onClick={handleSlotTap}
          className={`min-w-[120px] h-12 md:h-16 border-b-4 border-dashed cursor-pointer transition-all flex items-center justify-center pb-2 ${
            isFilled
              ? 'border-emerald-600 text-emerald-700'
              : error
              ? 'border-red-600 animate-[shake_0.5s_ease-in-out]'
              : selectedOption
              ? 'border-blue-600 bg-blue-900/10'
              : 'border-[#78350f]'
          }`}
        >
          {isFilled ? (
            dropWord
          ) : selectedOption && !error ? (
            <span className="opacity-50">{selectedOption}</span>
          ) : (
            '?'
          )}
        </div>
        <span>{textParts[1]}</span>
      </div>

      <div className="flex flex-wrap justify-center gap-4 w-full">
        {options.map((opt, i) => (
          <RPGButton
            key={i}
            onClick={() => handleOptionTap(opt)}
            active={selectedOption === opt}
            disabled={isFilled}
          >
            {opt}
          </RPGButton>
        ))}
      </div>
    </div>
  );
};

const SentenceBuilderPuzzle = ({ sentence, onComplete }) => {
  const originalWords = sentence.split(' ');
  const [shuffled] = useState(
    [...originalWords].sort(() => Math.random() - 0.5)
  );
  const [slots, setSlots] = useState(Array(originalWords.length).fill(null));
  const [available, setAvailable] = useState(
    shuffled.map((w, i) => ({ id: i, word: w }))
  );
  const [errorIdx, setErrorIdx] = useState(-1);

  const handleWordTap = (item) => {
    speak(item.word);
    const nextEmpty = slots.findIndex((s) => s === null);
    if (nextEmpty === -1) return;

    if (item.word !== originalWords[nextEmpty]) {
      playSound('wrong');
      setErrorIdx(nextEmpty);
      setTimeout(() => setErrorIdx(-1), 500);
      return;
    }

    playSound('correct');
    const newSlots = [...slots];
    newSlots[nextEmpty] = item;
    setSlots(newSlots);
    setAvailable(available.filter((a) => a.id !== item.id));

    if (newSlots.every((s) => s !== null)) {
      fireConfetti();
      setTimeout(onComplete, 2000);
    }
  };

  const handleSlotRemove = (index) => {
    if (!slots[index]) return;
    const item = slots[index];
    const newSlots = [...slots];
    newSlots[index] = null;
    setSlots(newSlots);
    setAvailable([...available, item]);
  };

  return (
    <div className="flex flex-col items-center w-full">
      <p className="text-[#78350f] mb-6 text-center font-bold text-lg md:text-xl italic">
        Hãy ghép các mảnh vỡ thành câu thần chú hoàn chỉnh!
      </p>

      <div className="flex flex-wrap justify-center gap-3 mb-10 min-h-[80px] p-4 bg-[#451a03]/10 rounded-lg border-2 border-[#78350f]/30 w-full shadow-inner">
        {slots.map((slot, i) => (
          <div
            key={i}
            onClick={() => handleSlotRemove(i)}
            className={`h-12 md:h-14 px-4 md:px-6 flex items-center justify-center text-xl md:text-2xl font-bold font-serif rounded transition-all ${
              slot
                ? 'bg-gradient-to-b from-emerald-500 to-emerald-700 text-white shadow-[0_4px_0_0_#064e3b] cursor-pointer border border-emerald-300'
                : errorIdx === i
                ? 'bg-red-500/20 border-2 border-red-600 border-dashed animate-[shake_0.5s_ease-in-out]'
                : 'bg-transparent border-2 border-[#78350f] border-dashed text-[#78350f]/50'
            }`}
          >
            {slot ? slot.word : i + 1}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {available.map((item) => (
          <RPGButton key={item.id} onClick={() => handleWordTap(item)}>
            {item.word}
          </RPGButton>
        ))}
      </div>
    </div>
  );
};

const MultiDropPuzzle = ({ drops, options, onComplete }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [filledDrops, setFilledDrops] = useState({});
  const [errorDrop, setErrorDrop] = useState(null);

  const handleOptionTap = (opt) => {
    speak(opt);
    setSelectedOption(opt);
  };

  const handleDropTap = (dropId, expected) => {
    if (!selectedOption) return;
    if (selectedOption === expected) {
      playSound('correct');
      const newFilled = { ...filledDrops, [dropId]: selectedOption };
      setFilledDrops(newFilled);
      setSelectedOption(null);
      if (Object.keys(newFilled).length === drops.length) {
        fireConfetti();
        setTimeout(onComplete, 2000);
      }
    } else {
      playSound('wrong');
      setErrorDrop(dropId);
      setTimeout(() => setErrorDrop(null), 500);
      setSelectedOption(null);
    }
  };

  const getAvailableOptions = () => {
    const used = Object.values(filledDrops);
    return options.filter((opt) => !used.includes(opt));
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-full bg-[#451a03]/5 rounded-lg p-6 border border-[#78350f]/30 mb-8 relative flex flex-col gap-6 shadow-inner font-serif">
        {drops.map((sentenceObj, sIdx) => (
          <div
            key={sIdx}
            className="flex flex-wrap items-end gap-3 text-2xl md:text-3xl font-bold text-[#451a03] leading-relaxed"
          >
            <span>{sentenceObj.pre}</span>
            <div
              onClick={() =>
                handleDropTap(sentenceObj.id, sentenceObj.expected)
              }
              className={`min-w-[100px] h-10 md:h-12 flex items-center justify-center border-b-4 border-dashed cursor-pointer transition-all pb-1 ${
                filledDrops[sentenceObj.id]
                  ? 'border-emerald-600 text-emerald-700'
                  : errorDrop === sentenceObj.id
                  ? 'border-red-600 animate-[shake_0.5s_ease-in-out]'
                  : selectedOption
                  ? 'border-blue-600 bg-blue-900/10'
                  : 'border-[#78350f]'
              }`}
            >
              {filledDrops[sentenceObj.id] ? (
                filledDrops[sentenceObj.id]
              ) : selectedOption && errorDrop !== sentenceObj.id ? (
                <span className="opacity-40">{selectedOption}</span>
              ) : (
                ''
              )}
            </div>
            <span>{sentenceObj.post}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {getAvailableOptions().map((opt, i) => (
          <RPGButton
            key={i}
            onClick={() => handleOptionTap(opt)}
            active={selectedOption === opt}
          >
            {opt}
          </RPGButton>
        ))}
      </div>
    </div>
  );
};

// --- MAIN GAME COMPONENT ---
export default function App() {
  const [isTailwindLoaded, setIsTailwindLoaded] = useState(false);
  const [gameState, setGameState] = useState('menu');
  const [level, setLevel] = useState(1);
  const [subState, setSubState] = useState('walkIn');
  const [stars, setStars] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [subPuzzleStep, setSubPuzzleStep] = useState(0);
  const [dialogIdx, setDialogIdx] = useState(0);

  useEffect(() => {
    injectTailwind();
    const timer = setTimeout(() => setIsTailwindLoaded(true), 200);

    if (window.speechSynthesis) window.speechSynthesis.getVoices();

    return () => clearTimeout(timer);
  }, []);

  const levels = {
    1: {
      bgElement: <CastleBackground />,
      obstacleSVG: null,
      dialogs: [
        {
          speaker: 'guard',
          text: 'Halt! You cannot enter the castle. Unless...',
          portrait: <PortraitGuard />,
        },
        {
          speaker: 'silver',
          text: 'Unless what, sir?',
          portrait: <PortraitSilverKnight />,
        },
        {
          speaker: 'guard',
          text: 'Unless you can read that sign!',
          portrait: <PortraitGuard />,
        },
      ],
      puzzleType: 'combo',
      puzzleTitle: 'Quest: Open the Castle Gate',
      puzzle1: {
        type: 'fillBlank',
        parts: ['A', 'is on the castle wall.'],
        drop: 'sign',
        options: ['sign', 'sighs', 'tent'],
      },
      puzzle2: { type: 'sentence', sentence: 'Jousting today- open to all!' },
    },
    2: {
      bgElement: <TentBackground />,
      obstacleSVG: (
        <GoldKnightSVG className="w-48 h-48 absolute bottom-[15%] right-[15%]" />
      ),
      dialogs: [
        {
          speaker: 'gold',
          text: 'Hahaha! Look at your rusty armor, little Silver Knight!',
          portrait: <PortraitGoldKnight />,
        },
        {
          speaker: 'silver',
          text: 'I am here for a fair joust. Do not be arrogant!',
          portrait: <PortraitSilverKnight />,
        },
        {
          speaker: 'gold',
          text: 'Try to match my rhyme then, or go home!',
          portrait: <PortraitGoldKnight />,
        },
      ],
      puzzleType: 'fillBlank',
      puzzleTitle: 'Quest: The Rhyme Battle',
      puzzle1: {
        parts: ['I am the best so I should', '.'],
        drop: 'win',
        options: ['win', 'lose', 'cry'],
      },
    },
    3: {
      bgElement: <TrackBackground />,
      obstacleSVG: (
        <GoldKnightSVG
          pose="fall"
          className="w-64 h-64 absolute bottom-[5%] right-[15%] drop-shadow-2xl"
        />
      ),
      dialogs: [
        {
          speaker: 'gold',
          text: 'Ouchhhh! My horse stopped suddenly... That hurts!',
          portrait: <PortraitGoldKnight />,
        },
        {
          speaker: 'silver',
          text: 'Oh no, he fell face down! Let me help with first aid.',
          portrait: <PortraitSilverKnight />,
        },
      ],
      puzzleType: 'multiDrop',
      puzzleTitle: 'Quest: First Aid for Gold Knight',
      puzzle1: {
        drops: [
          { id: 'd1', pre: 'I grazed my', expected: 'palm', post: ',' },
          { id: 'd2', pre: 'I bashed my', expected: 'thumb', post: '.' },
          { id: 'd3', pre: 'My', expected: 'wrists', post: 'are sore,' },
          { id: 'd4', pre: 'my', expected: 'toes', post: 'are numb.' },
        ],
        options: ['palm', 'thumb', 'wrists', 'toes'],
      },
    },
    4: {
      bgElement: <TrophyBackground />,
      obstacleSVG: null,
      dialogs: [
        {
          speaker: 'king',
          text: 'The tournament has ended! I am very impressed by your noble spirit.',
          portrait: <PortraitKing />,
        },
        {
          speaker: 'gold',
          text: 'You are indeed better than I thought. Congratulations!',
          portrait: <PortraitGoldKnight />,
        },
        {
          speaker: 'silver',
          text: 'Thank you everyone. I did my best!',
          portrait: <PortraitSilverKnight />,
        },
      ],
      puzzleType: 'sentence',
      puzzleTitle: 'Quest: The Award Ceremony',
      puzzle1: { sentence: 'The silver knight deserves the cup!' },
    },
  };

  const currentLevelData = levels[level];

  useEffect(() => {
    if (gameState === 'playing' && subState === 'walkIn') {
      const timer = setTimeout(() => {
        setSubState('dialog');
        setDialogIdx(0);
        speak(currentLevelData.dialogs[0].text);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [gameState, subState, level]);

  const handleDialogNext = () => {
    playSound('click');
    if (dialogIdx < currentLevelData.dialogs.length - 1) {
      setDialogIdx((d) => d + 1);
      speak(currentLevelData.dialogs[dialogIdx + 1].text);
    } else {
      setSubState('puzzle');
      setShowModal(true);
      setSubPuzzleStep(0);
    }
  };

  const handlePuzzleComplete = () => {
    setStars((s) => s + 50);

    if (currentLevelData.puzzleType === 'combo' && subPuzzleStep === 0) {
      setSubPuzzleStep(1);
      return;
    }

    setShowModal(false);
    setSubState('walkOut');

    setTimeout(() => {
      if (level < 4) {
        setLevel((l) => l + 1);
        setSubState('walkIn');
      } else {
        setGameState('end');
      }
    }, 2000);
  };

  const handleTimeUp = () => {
    speak('Time is up! Try again.');
    playSound('wrong');
  };

  const getKnightPosition = () => {
    switch (subState) {
      case 'walkIn':
        return '-left-48 translate-x-full transition-transform duration-[2s] ease-linear';
      case 'dialog':
        return 'left-[5%] md:left-[10%]';
      case 'puzzle':
        return 'left-[5%] md:left-[10%]';
      case 'walkOut':
        return 'left-[5%] md:left-[10%] translate-x-[150vw] transition-transform duration-[2.5s] ease-in';
      default:
        return 'left-0';
    }
  };

  if (!isTailwindLoaded) {
    return (
      <div
        style={{
          display: 'flex',
          height: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'sans-serif',
        }}
      >
        Loading UI...
      </div>
    );
  }

  if (gameState === 'menu') {
    return (
      <div className="w-full min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-serif">
        <CastleBackground />
        <div className="absolute inset-0 bg-black/60 z-0"></div>

        <div className="max-w-2xl w-full bg-[#1e293b]/90 backdrop-blur-md rounded-xl p-8 md:p-12 text-center shadow-[0_0_50px_rgba(0,0,0,0.8)] border-4 border-[#d4af37] relative z-10 flex flex-col items-center">
          <div className="relative mb-6">
            <Shield
              size={120}
              className="text-[#d4af37] drop-shadow-2xl"
              fill="#0f172a"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <SilverKnightSVG className="w-20 h-20 -mt-2 drop-shadow-lg" />
            </div>
          </div>

          <h1
            className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#fef08a] to-[#b45309] mb-4 tracking-wider"
            style={{ filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.8))' }}
          >
            KNIGHT FIGHT
          </h1>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-300 mb-10 tracking-[0.2em] uppercase">
            The Jousting Journey
          </h2>

          <RPGButton
            onClick={() => {
              setGameState('playing');
              setLevel(1);
              setSubState('walkIn');
              setStars(0);
            }}
            className="px-16 py-6 text-3xl"
          >
            <Play size={32} fill="currentColor" /> START
          </RPGButton>
        </div>
      </div>
    );
  }

  if (gameState === 'end') {
    return (
      <div className="w-full min-h-screen flex items-center justify-center p-4 relative font-serif">
        <TrophyBackground />
        <div className="absolute inset-0 bg-black/40 z-0"></div>

        <div className="max-w-2xl w-full bg-gradient-to-b from-[#4c1d95] to-[#312e81] rounded-xl p-10 text-center shadow-[0_0_80px_rgba(234,179,8,0.5)] border-4 border-[#facc15] relative z-10">
          <div className="text-8xl mb-8 animate-[bounce_2s_infinite]">🏆</div>
          <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 mb-4 tracking-widest drop-shadow-lg">
            VICTORY!
          </h1>
          <p className="text-2xl text-gray-300 mb-10 font-medium">
            The Silver Knight has won the Championship!
          </p>

          <div className="flex justify-center items-center gap-4 mb-12 bg-black/30 p-6 rounded-xl border border-yellow-500/50">
            <span className="text-gray-300 text-xl font-bold uppercase tracking-wider">
              Total EXP:
            </span>
            <div className="flex items-center gap-2">
              <Star size={40} className="text-[#facc15]" fill="currentColor" />
              <span className="text-5xl font-black text-[#facc15]">
                {stars}
              </span>
            </div>
          </div>

          <RPGButton
            onClick={() => setGameState('menu')}
            className="w-full md:w-auto px-12"
          >
            <RotateCcw size={28} /> PLAY AGAIN
          </RPGButton>
        </div>
      </div>
    );
  }

  const currentDialog = currentLevelData.dialogs?.[dialogIdx];

  return (
    <div className="w-full h-screen overflow-hidden relative font-sans select-none bg-black">
      {currentLevelData.bgElement}

      <div className="absolute top-0 left-0 w-full p-4 md:p-6 flex justify-between items-start z-40 pointer-events-none">
        <div className="flex items-center bg-[#1e293b]/90 border-2 border-[#d4af37] rounded-lg shadow-lg overflow-hidden backdrop-blur">
          <div className="w-16 h-16 bg-slate-800 flex items-center justify-center border-r-2 border-[#d4af37]">
            <Shield size={36} fill="#94a3b8" className="text-slate-400" />
          </div>
          <div className="px-4 py-2 flex flex-col">
            <span className="text-yellow-400 font-bold text-sm tracking-wider uppercase font-serif">
              Silver Knight
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-white font-black text-lg">LVL {level}</span>
              <div className="w-24 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-600">
                <div
                  className="h-full bg-blue-500"
                  style={{ width: `${(level / 4) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#1e293b]/90 border-2 border-[#d4af37] px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 backdrop-blur">
          <Star
            fill="#facc15"
            className="text-yellow-600 drop-shadow-md"
            size={32}
          />
          <span className="text-white font-black text-3xl font-serif">
            {stars}
          </span>
        </div>
      </div>

      {currentLevelData.obstacleSVG}

      <div
        className={`absolute bottom-[10%] md:bottom-[15%] ${getKnightPosition()} z-20`}
      >
        <SilverKnightSVG
          className={`w-40 h-40 md:w-56 md:h-56 ${
            subState === 'walkIn' || subState === 'walkOut'
              ? 'animate-[bounce_0.5s_infinite]'
              : ''
          }`}
        />
      </div>

      {subState === 'dialog' && currentDialog && (
        <div className="absolute bottom-4 md:bottom-8 left-1/2 transform -translate-x-1/2 w-[95%] md:w-[80%] max-w-5xl z-50">
          <div className="bg-gradient-to-r from-[#1e293b]/95 to-[#0f172a]/95 border-4 border-[#d4af37] rounded-xl shadow-[0_15px_40px_rgba(0,0,0,0.8)] p-4 md:p-6 flex flex-col md:flex-row gap-6 items-center backdrop-blur-md relative overflow-hidden">
            <div className="absolute top-0 left-0 w-4 h-4 border-b-2 border-r-2 border-[#d4af37]"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-b-2 border-l-2 border-[#d4af37]"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-t-2 border-r-2 border-[#d4af37]"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-t-2 border-l-2 border-[#d4af37]"></div>

            <div className="w-24 h-24 md:w-32 md:h-32 flex-shrink-0 relative">
              {currentDialog.portrait}
            </div>

            <div className="flex-1 w-full text-center md:text-left flex flex-col">
              <p className="text-yellow-400 font-serif text-lg md:text-xl font-bold uppercase tracking-wider mb-2">
                {currentDialog.speaker === 'silver'
                  ? 'Silver Knight'
                  : currentDialog.speaker === 'guard'
                  ? 'Castle Guard'
                  : currentDialog.speaker === 'king'
                  ? 'The King'
                  : 'Gold Knight'}
              </p>
              <p className="text-white text-xl md:text-3xl font-medium leading-relaxed drop-shadow-md">
                "{currentDialog.text}"
              </p>
            </div>

            <div className="flex-shrink-0 flex md:flex-col gap-3 w-full md:w-auto justify-end">
              <RPGSpeakerButton onClick={() => speak(currentDialog.text)} />
              <RPGButton
                onClick={handleDialogNext}
                className="flex-1 md:flex-none !py-3"
              >
                {dialogIdx < currentLevelData.dialogs.length - 1
                  ? 'NEXT'
                  : 'QUEST'}
              </RPGButton>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-screen overflow-y-auto pt-8 pb-8 scrollbar-hide">
            <ScrollPaper title={currentLevelData.puzzleTitle}>
              <div className="absolute top-4 right-4 md:top-8 md:right-8 z-30">
                <RPGSpeakerButton
                  onClick={() => speak(currentLevelData.puzzleTitle)}
                />
              </div>

              <div className="mb-8">
                <ActionTimer
                  duration={60}
                  isActive={showModal}
                  onTimeUp={handleTimeUp}
                />
              </div>

              {level === 1 && subPuzzleStep === 0 && (
                <FillBlankPuzzle
                  textParts={currentLevelData.puzzle1.parts}
                  dropWord={currentLevelData.puzzle1.drop}
                  options={currentLevelData.puzzle1.options}
                  onComplete={handlePuzzleComplete}
                />
              )}
              {level === 1 && subPuzzleStep === 1 && (
                <SentenceBuilderPuzzle
                  sentence={currentLevelData.puzzle2.sentence}
                  onComplete={handlePuzzleComplete}
                />
              )}

              {level === 2 && (
                <div className="flex flex-col items-center">
                  <div className="bg-[#451a03]/5 p-6 rounded-lg border border-[#78350f]/30 mb-8 text-center w-full relative shadow-inner">
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#78350f] text-[#fef3c7] text-sm md:text-base font-bold px-4 py-1 rounded-full uppercase tracking-widest border-2 border-[#d4af37]">
                      Gold Knight
                    </div>
                    <p className="font-bold text-[#451a03] text-2xl md:text-3xl font-serif">
                      "I am the best so I should{' '}
                      <span className="inline-block bg-[#facc15] text-[#78350f] px-3 border-b-4 border-[#b45309] rounded shadow-sm opacity-60">
                        ???
                      </span>
                      ."
                    </p>
                  </div>
                  <FillBlankPuzzle
                    textParts={['']}
                    dropWord={currentLevelData.puzzle1.drop}
                    options={currentLevelData.puzzle1.options}
                    onComplete={handlePuzzleComplete}
                  />
                </div>
              )}

              {level === 3 && (
                <MultiDropPuzzle
                  drops={currentLevelData.puzzle1.drops}
                  options={currentLevelData.puzzle1.options}
                  onComplete={handlePuzzleComplete}
                />
              )}

              {level === 4 && (
                <SentenceBuilderPuzzle
                  sentence={currentLevelData.puzzle1.sentence}
                  onComplete={handlePuzzleComplete}
                />
              )}
            </ScrollPaper>
          </div>
        </div>
      )}
    </div>
  );
}
