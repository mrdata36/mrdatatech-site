import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

export const EASE_ENGINEERING: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const PageTransition: React.FC<{ children: React.ReactNode; routeKey: string }> = ({
  children,
  routeKey,
}) => {
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: EASE_ENGINEERING }}
    >
      {children}
    </motion.div>
  );
};

export const RevealBlock: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, delay, ease: EASE_ENGINEERING }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

/**
 * Hairline-bordered light card with subtle Electric Cyan mouse-tracking glow.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  onClick,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, active: false }))}
      onClick={onClick}
      className={`relative rounded-xl border border-[#E2E8F0] bg-white overflow-hidden transition-colors duration-200 hover:border-[#94A3B8] shadow-[0_1px_2px_rgba(10,37,64,0.03)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${coords.x}px ${coords.y}px, rgba(0, 212, 255, 0.10), transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

export const StatusLabel: React.FC<{ status: string }> = ({ status }) => {
  const colorMap: Record<string, string> = {
    Available: 'text-emerald-700',
    Completed: 'text-emerald-700',
    Verified: 'text-emerald-700',
    Active: 'text-emerald-700',
    Published: 'text-emerald-700',
    Delivered: 'text-sky-700',
    Resolved: 'text-emerald-700',
    Quoted: 'text-sky-700',
    'In Development': 'text-amber-700',
    'In Progress': 'text-amber-700',
    'Under Verification': 'text-sky-700',
    'Payment Submitted': 'text-amber-700',
    'Awaiting Payment': 'text-[#335C67]',
    Reviewed: 'text-[#0A2540]',
    Pending: 'text-amber-700',
    Open: 'text-amber-700',
    New: 'text-sky-700',
    Concept: 'text-[#335C67]',
    Draft: 'text-[#335C67]',
    Archived: 'text-[#64748B]',
    Closed: 'text-[#64748B]',
    Cancelled: 'text-[#64748B]',
    Expired: 'text-amber-700',
    Rejected: 'text-rose-700',
    Revoked: 'text-rose-700',
    Critical: 'text-rose-700',
    Urgent: 'text-amber-700',
    Normal: 'text-[#64748B]',
  };
  return (
    <span className={`font-mono text-[11px] font-semibold tracking-wide ${colorMap[status] ?? 'text-[#64748B]'}`}>
      {status}
    </span>
  );
};
