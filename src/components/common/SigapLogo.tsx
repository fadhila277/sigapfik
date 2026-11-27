import React, { useState } from 'react';

interface SigapLogoProps {
  className?: string;
}

export const SigapLogo: React.FC<SigapLogoProps> = ({ className = 'w-9 h-9' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <svg
        viewBox="0 0 100 100"
        aria-label="Logo SIGAP FIK"
        className={`${className} rounded-xl shrink-0`}
      >
        <rect width="100" height="100" rx="22" fill="#005A00" />
        <path
          d="M28 74 V46 C28 32 37.8 23 50 23 C62.2 23 72 32 72 46 V74 Z"
          fill="#FFFFFF"
        />
        <path
          d="M39 74 V48 C39 40 43.8 35 50 35 C56.2 35 61 40 61 48 V74 Z"
          fill="#FFF200"
        />
        <rect x="23" y="74" width="54" height="6" rx="1" fill="#F24E00" />
      </svg>
    );
  }

  return (
    <img
      src="/assets/aistudio/image_028623d8.png"
      alt="Logo SIGAP FIK"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${className} rounded-xl object-cover shrink-0`}
    />
  );
};
