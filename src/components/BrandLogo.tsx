import { useState } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  onDarkBg?: boolean;
}

export function BrandLogo({ size = 'md', onDarkBg = false }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  const boxClasses =
    size === 'sm'
      ? 'w-[78px] h-[35px] sm:w-[84px] sm:h-[38px]'
      : size === 'lg'
        ? 'w-[120px] h-[54px] sm:w-[132px] sm:h-[58px]'
        : 'w-[88px] h-[40px] sm:w-[108px] sm:h-[48px]';

  if (failed) {
    return (
      <span
        className={`font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 ${
          onDarkBg ? 'text-white' : 'text-slate-900'
        }`}
      >
        Kakuma Bridge
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 ${
        onDarkBg ? 'bg-white rounded-lg px-2 py-0.5 shadow-sm' : ''
      }`}
    >
      <span className={`relative block overflow-hidden ${boxClasses}`}>
        <img
          src="/assets/aistudio/Kakuma_b4b7f9bb.png"
          alt="Kakuma Bridge"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-center scale-[1.14]"
        />
      </span>
    </span>
  );
}
