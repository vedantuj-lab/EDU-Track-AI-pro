import React, { useState } from 'react';
import { getInitials } from '../../utils/calculations';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

const GRADIENT_PALETTE = [
  'from-violet-600/80 to-indigo-700/80 text-white',
  'from-cyan-600/80 to-blue-700/80 text-white',
  'from-emerald-600/80 to-teal-700/80 text-white',
  'from-purple-600/80 to-fuchsia-700/80 text-white',
];

export const Avatar: React.FC<AvatarProps> = ({ src, name, size = 'md', className = '' }) => {
  const [failed, setFailed] = useState(false);
  const colorIdx =
    name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % GRADIENT_PALETTE.length;

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${SIZE_CLASSES[size]} rounded-xl object-cover border border-slate-200/80 dark:border-white/10 shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${SIZE_CLASSES[size]} rounded-xl bg-gradient-to-br ${GRADIENT_PALETTE[colorIdx]} flex items-center justify-center font-display font-semibold tracking-tight border border-slate-200/40 dark:border-white/15 shrink-0 select-none ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};
