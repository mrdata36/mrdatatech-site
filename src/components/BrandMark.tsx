import React from 'react';

interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'w-9 h-9',
}) => {
  return (
    <img
      src="/assets/aistudio/Gemini_Generated_Image_634d7670.png"
      alt=""
      aria-hidden="true"
      decoding="async"
      className={`${className} object-contain select-none shrink-0`}
    />
  );
};
