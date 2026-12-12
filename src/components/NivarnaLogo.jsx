import React, { useId } from 'react';

/**
 * Official Nivarana multicolor woven brand logo (Design System v1.2).
 * Uses the standardized logo colours (#2E70DA, #F86450, #13AB6A, #F29D28)
 * unchanged across both Light Mode and True Black Dark Mode.
 */
export default function NivarnaLogo({ size = 36, className = '' }) {
  const filterId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      aria-label="Nivarana logo"
      className={className}
    >
      <defs>
        <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow
            dx="0"
            dy="1.2"
            stdDeviation="1.4"
            floodColor="#000000"
            floodOpacity="0.28"
          />
        </filter>
      </defs>

      {/* Outer woven loops */}
      <path
        d="M51 30 L47 26 C40 19 29 19 23 26 C18 32 18 41 24 47"
        stroke="#2E70DA"
        strokeWidth="11.5"
        strokeLinecap="round"
      />
      <path
        d="M53 26 C60 19 71 19 77 26 C83 33 83 43 76 50 L70 56"
        stroke="#F86450"
        strokeWidth="11.5"
        strokeLinecap="round"
      />
      <path
        d="M35 50 L25 60 C19 66 20 75 26 80"
        stroke="#F86450"
        strokeWidth="11.5"
        strokeLinecap="round"
      />
      <path
        d="M76 55 C82 61 82 71 76 77 C69 84 58 84 51 77 L46 72"
        stroke="#13AB6A"
        strokeWidth="11.5"
        strokeLinecap="round"
      />

      {/* Subtle fold depth creases */}
      <path
        d="M23 29 C21 35 22 41 26 45"
        stroke="#1B52B0"
        strokeWidth="11.5"
        strokeLinecap="butt"
        opacity="0.35"
      />
      <path
        d="M75 29 C79 34 79 41 75 46"
        stroke="#D04332"
        strokeWidth="11.5"
        strokeLinecap="butt"
        opacity="0.28"
      />
      <path
        d="M74 75 C69 80 61 80 56 76"
        stroke="#0C824F"
        strokeWidth="11.5"
        strokeLinecap="butt"
        opacity="0.32"
      />

      {/* Interlocking diagonal bars */}
      <path
        d="M37 46 L59 24"
        stroke="#F86450"
        strokeWidth="11.5"
        strokeLinecap="round"
        filter={`url(#${filterId})`}
      />
      <path
        d="M53 38 L76 61"
        stroke="#13AB6A"
        strokeWidth="11.5"
        strokeLinecap="round"
        filter={`url(#${filterId})`}
      />
      <path
        d="M24 41 L47 64"
        stroke="#2E70DA"
        strokeWidth="11.5"
        strokeLinecap="round"
        filter={`url(#${filterId})`}
      />
      <path
        d="M27 77 C33 83 42 83 49 76 L62 63"
        stroke="#F29D28"
        strokeWidth="11.5"
        strokeLinecap="round"
        filter={`url(#${filterId})`}
      />
      <path
        d="M29 78 C34 80 39 79 43 76"
        stroke="#CF7E10"
        strokeWidth="11.5"
        strokeLinecap="butt"
        opacity="0.28"
      />

      {/* Over/under ribbon lock seals */}
      <path
        d="M56 41 L74 59"
        stroke="#13AB6A"
        strokeWidth="11.5"
        strokeLinecap="round"
      />
      <path
        d="M44 39 L58 25"
        stroke="#F86450"
        strokeWidth="11.5"
        strokeLinecap="round"
      />
      <path
        d="M26 43 L44 61"
        stroke="#2E70DA"
        strokeWidth="11.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
