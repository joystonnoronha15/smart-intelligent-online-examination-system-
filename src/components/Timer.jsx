import React, { useState, useEffect, useRef } from 'react';

export default function Timer({ durationSeconds, onTimeUp }) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const intervalRef = useRef(null);

  useEffect(() => {
    setRemaining(durationSeconds);
  }, [durationSeconds]);

  useEffect(() => {
    if (remaining <= 0) {
      onTimeUp?.();
      return;
    }
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          onTimeUp?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    const parts = [];
    if (h > 0) parts.push(String(h).padStart(2, '0'));
    parts.push(String(m).padStart(2, '0'));
    parts.push(String(s).padStart(2, '0'));
    return parts.join(':');
  };

  const isCritical = remaining <= 60;
  const isWarning = remaining <= 300 && remaining > 60;
  const progress = (remaining / durationSeconds) * 100;

  return (
    <div className={`card p-4 flex flex-col items-center gap-2 transition-all duration-300 ${
      isCritical ? 'border-red-500/40 bg-red-500/5' : isWarning ? 'border-yellow-500/40 bg-yellow-500/5' : ''
    }`}>
      {/* Icon */}
      <div className={`text-2xl ${isCritical ? 'text-red-400' : isWarning ? 'text-yellow-400' : 'text-blue-400'}`}>
        ⏱
      </div>

      {/* Time Display */}
      <div className={`font-mono text-3xl font-black tracking-wider ${
        isCritical ? 'timer-critical text-red-400' : isWarning ? 'text-yellow-400' : 'text-white'
      }`}>
        {formatTime(remaining)}
      </div>

      <p className={`text-xs font-medium ${isCritical ? 'text-red-400' : isWarning ? 'text-yellow-400' : 'text-gray-500'}`}>
        {isCritical ? '⚠ Time almost up!' : isWarning ? 'Running low on time' : 'Time Remaining'}
      </p>

      {/* Progress bar */}
      <div className="w-full bg-dark-700 rounded-full h-1.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            isCritical ? 'bg-red-500' : isWarning ? 'bg-yellow-500' : 'bg-blue-500'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
