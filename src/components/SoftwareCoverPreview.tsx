import React, { useEffect, useState } from 'react';
import type { SoftwareProduct } from '../types';
import { SoftwareMockup } from './SoftwareMockup';

interface SoftwareCoverPreviewProps {
  product: SoftwareProduct;
  compact?: boolean;
  alt?: string;
}

/**
 * Displays the uploaded/configured screenshot cover image for a software product,
 * falling back seamlessly to the crisp engineering UI preview mockup if unset or broken.
 */
export const SoftwareCoverPreview: React.FC<SoftwareCoverPreviewProps> = ({
  product,
  compact = false,
  alt,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [product.coverImageUrl]);

  const src = product.coverImageUrl?.trim();
  const hasValidSrc =
    Boolean(src) &&
    !imgFailed &&
    (src!.startsWith('https://') ||
      src!.startsWith('http://') ||
      src!.startsWith('data:image/') ||
      src!.startsWith('/'));

  if (!hasValidSrc) {
    return <SoftwareMockup variant={product.previewVariant} compact={compact} />;
  }

  return (
    <div
      className={`rounded-lg border border-[#E2E8F0] bg-[#0F172A] overflow-hidden ${
        compact ? 'aspect-[16/10]' : 'aspect-[16/9]'
      }`}
    >
      <img
        src={src}
        alt={alt ?? `${product.name} screenshot preview`}
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover object-top"
      />
    </div>
  );
};
