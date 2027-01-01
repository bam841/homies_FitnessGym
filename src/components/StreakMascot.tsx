import { useEffect, useRef, useState } from 'react';

/** A small celebratory streak mascot. It is purely presentational and never changes attendance data. */
export function StreakMascot() {
  const [celebrating, setCelebrating] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function celebrate() {
    window.clearTimeout(timer.current);
    setCelebrating(false);
    // Restart the short animation when activated repeatedly.
    requestAnimationFrame(() => setCelebrating(true));
    timer.current = window.setTimeout(() => setCelebrating(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={celebrate}
      aria-label="Celebrate your gym streak"
      title="Celebrate your gym streak"
      className={`streak-mascot shrink-0 w-24 h-24 rounded-md border border-outline-variant bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${celebrating ? 'is-celebrating' : ''}`}
    >
      <svg className="h-20 w-20 overflow-visible" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g className="mascot-sparkles">
          <path d="M14 18L16.5 11L19 18L26 20.5L19 23L16.5 30L14 23L7 20.5L14 18Z" fill="#B8F82E" />
          <path d="M78 14L80 9L82 14L87 16L82 18L80 23L78 18L73 16L78 14Z" fill="#B8F82E" />
          <circle cx="84" cy="40" r="3.5" fill="#D6FF89" />
          <circle cx="10" cy="46" r="3" fill="#D6FF89" />
        </g>
        <g className="mascot-body">
          <rect x="33" y="72" width="10" height="12" rx="5" fill="#F3F0EF" />
          <rect x="53" y="72" width="10" height="12" rx="5" fill="#F3F0EF" />
          <rect x="31" y="80" width="13" height="5" rx="2.5" fill="#B8F82E" />
          <rect x="52" y="80" width="13" height="5" rx="2.5" fill="#B8F82E" />
          <g className="mascot-arms-idle">
            <path d="M23 48C17 50 15 57 18 62" stroke="#F3F0EF" strokeWidth="6" strokeLinecap="round" />
            <path d="M73 48C79 50 81 57 78 62" stroke="#F3F0EF" strokeWidth="6" strokeLinecap="round" />
          </g>
          <g className="mascot-arms-happy">
            <path d="M24 46C15 39 13 30 17 24" stroke="#B8F82E" strokeWidth="6" strokeLinecap="round" />
            <path d="M72 46C81 39 83 30 79 24" stroke="#B8F82E" strokeWidth="6" strokeLinecap="round" />
          </g>
          <rect x="24" y="24" width="48" height="52" rx="18" fill="#F3F0EF" />
          <rect x="22" y="28" width="52" height="11" rx="5.5" fill="#B8F82E" />
          <path d="M71 33L82 28L79 36L71 35Z" fill="#B8F82E" />
          <circle cx="34" cy="54" r="3.5" fill="#FF5449" fillOpacity=".35" />
          <circle cx="62" cy="54" r="3.5" fill="#FF5449" fillOpacity=".35" />
          <g className="mascot-face-idle">
            <circle cx="39" cy="48" r="3.5" fill="#141414" /><circle cx="57" cy="48" r="3.5" fill="#141414" />
            <circle cx="40" cy="46.8" r="1.2" fill="#F3F0EF" /><circle cx="58" cy="46.8" r="1.2" fill="#F3F0EF" />
            <path d="M43 56C45.5 59 50.5 59 53 56" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
          </g>
          <g className="mascot-face-happy">
            <path d="M35 49C36.5 45.5 41.5 45.5 43 49" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
            <path d="M53 49C54.5 45.5 59.5 45.5 61 49" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
            <path d="M42 54C42 59.5 54 59.5 54 54H42Z" fill="#141414" />
            <path d="M45 57C47 58.2 49 58.2 51 57" stroke="#FF5449" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </button>
  );
}
