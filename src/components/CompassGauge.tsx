import React from 'react';
import { motion } from 'motion/react';
import { degreesToCardinal, getWindIntensityInfo } from '../utils/wind';

interface CompassGaugeProps {
  direction: number; // 0-360 degrees (0 = North)
  speed: number;
  size?: 'sm' | 'md' | 'lg';
}

export const CompassGauge: React.FC<CompassGaugeProps> = ({
  direction,
  speed,
}) => {
  const cardinal = degreesToCardinal(direction);
  const intensity = getWindIntensityInfo(speed);

  return (
    <div
      id="wind-compass-gauge"
      className="relative flex items-center justify-center select-none py-6"
    >
      {/* Concentric Geometric Balance Outer Housing */}
      <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full border border-slate-800 flex items-center justify-center bg-slate-950/50 backdrop-blur-md shadow-2xl">
        {/* Thick geometric outer band */}
        <div className="absolute inset-0 rounded-full border-[12px] border-slate-900/60 pointer-events-none" />

        {/* Secondary inner geometric ring */}
        <div className="absolute inset-8 rounded-full border border-slate-800/80 pointer-events-none" />

        {/* Tertiary faint inner ring */}
        <div className="absolute inset-16 rounded-full border border-slate-800/40 pointer-events-none" />

        {/* North / South Cardinal Labels */}
        <div className="absolute inset-0 flex flex-col justify-between items-center py-4 text-[10px] font-bold tracking-widest pointer-events-none z-10">
          <span className="text-sky-400 font-mono">N</span>
          <span className="text-slate-500 font-mono">S</span>
        </div>

        {/* West / East Cardinal Labels */}
        <div className="absolute inset-0 flex justify-between items-center px-4 text-[10px] font-bold tracking-widest pointer-events-none z-10">
          <span className="text-slate-500 font-mono">W</span>
          <span className="text-slate-500 font-mono">E</span>
        </div>

        {/* Radial tick marks */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
        >
          {Array.from({ length: 36 }).map((_, i) => {
            const angle = (i * 360) / 36;
            const isCardinal = angle % 90 === 0;
            const isSubCardinal = angle % 45 === 0;
            const length = isCardinal ? 6 : isSubCardinal ? 4 : 2;
            const strokeColor = isCardinal ? '#38bdf8' : isSubCardinal ? '#94a3b8' : '#334155';
            return (
              <line
                key={i}
                x1="50"
                y1="2"
                x2="50"
                y2={2 + length}
                stroke={strokeColor}
                strokeWidth={isCardinal ? 1.5 : 0.75}
                strokeLinecap="round"
                transform={`rotate(${angle} 50 50)`}
              />
            );
          })}
        </svg>

        {/* Rotating Geometric Polygon Arrow Needle */}
        <motion.div
          className="relative z-20 w-32 h-32 flex items-center justify-center pointer-events-none"
          initial={false}
          animate={{ rotate: direction }}
          transition={{
            type: 'spring',
            stiffness: 65,
            damping: 14,
            mass: 0.8,
          }}
        >
          <svg width="120" height="120" viewBox="0 0 100 100" fill="none">
            {/* North Pointing Head (Origin of wind vector) */}
            <path
              d="M50 5L40 45H60L50 5Z"
              fill={intensity.hexColor || 'white'}
              className="transition-colors duration-500"
            />
            {/* South Pointing Tail */}
            <path d="M50 95L60 55H40L50 95Z" fill="#334155" />
            {/* Center Pivot Ring */}
            <circle
              cx="50"
              cy="50"
              r="6"
              fill="#0f172a"
              stroke="#e2e8f0"
              strokeWidth="2"
            />
          </svg>
        </motion.div>

        {/* Anchored Geometric Readout Box at Bottom */}
        <div className="absolute -bottom-5 bg-slate-900/95 border border-slate-700 px-5 py-2 rounded-xl text-center shadow-2xl z-30 backdrop-blur-md">
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono">
            Direction
          </p>
          <p className="text-base sm:text-lg font-bold text-white tracking-tight font-mono">
            {Math.round(direction)}° {cardinal}
          </p>
        </div>
      </div>
    </div>
  );
};
