import React from 'react';
import { motion } from 'framer-motion';

const NODES = [
  { id: 'edge', label: 'Firewall / Gateway', x: 80, y: 180, color: '#00D4FF' },
  { id: 'core', label: 'Core Switch · VLANs', x: 240, y: 180, color: '#0A2540' },
  { id: 'app', label: 'Application Server', x: 410, y: 90, color: '#0A2540' },
  { id: 'db', label: 'Encrypted Database', x: 410, y: 180, color: '#00D4FF' },
  { id: 'backup', label: 'Off-Site Backups', x: 410, y: 270, color: '#335C67' },
  { id: 'pos', label: 'Branch POS / LAN', x: 240, y: 64, color: '#335C67' },
  { id: 'admin', label: 'Admin & Monitoring', x: 240, y: 296, color: '#335C67' },
];

const EDGES = [
  { from: 'edge', to: 'core', delay: 0 },
  { from: 'core', to: 'pos', delay: 0.4 },
  { from: 'core', to: 'admin', delay: 0.9 },
  { from: 'core', to: 'app', delay: 0.2 },
  { from: 'core', to: 'db', delay: 0.7 },
  { from: 'core', to: 'backup', delay: 1.2 },
  { from: 'app', to: 'db', delay: 1.5 },
  { from: 'db', to: 'backup', delay: 1.8 },
];

function getNode(id: string) {
  return NODES.find((n) => n.id === id)!;
}

export const TopologyHero: React.FC<{ caption: string }> = ({ caption }) => {
  return (
    <div className="relative rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 overflow-hidden shadow-[0_1px_3px_rgba(10,37,64,0.04)]">
      <div className="absolute inset-0 bg-engineering-grid opacity-55 pointer-events-none" />
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3 mb-4">
        <span className="font-mono text-[11px] font-medium text-[#335C67] truncate">{caption}</span>
        <span className="font-mono text-[11px] font-semibold text-[#0A2540] whitespace-nowrap shrink-0">
          LAN · TLS · Backup
        </span>
      </div>

      <svg
        viewBox="0 0 520 350"
        className="relative z-10 w-full h-auto"
        role="img"
        aria-label="MRDATA TECH Network and System Topology Diagram"
      >
        {/* Connection paths & Electric Cyan data pulses */}
        {EDGES.map((edge) => {
          const a = getNode(edge.from);
          const b = getNode(edge.to);
          return (
            <g key={`${edge.from}-${edge.to}`}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#CBD5E1"
                strokeWidth="1.6"
              />
              <motion.circle
                r="3.2"
                fill="#00D4FF"
                stroke="#0A2540"
                strokeWidth="0.6"
                initial={{ cx: a.x, cy: a.y, opacity: 0 }}
                animate={{
                  cx: [a.x, b.x],
                  cy: [a.y, b.y],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2.8,
                  delay: edge.delay,
                  repeat: Infinity,
                  repeatDelay: 1.4,
                  ease: 'easeInOut',
                }}
              />
            </g>
          );
        })}

        {/* Perimeter ring centered directly on core switch */}
        <g transform="translate(240 180)">
          <motion.circle
            cx={0}
            cy={0}
            r={32}
            fill="none"
            stroke="#00D4FF"
            strokeOpacity="0.85"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            animate={{ rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          />
        </g>

        {/* Nodes */}
        {NODES.map((node, index) => {
          const isPrimary = node.id === 'core' || node.id === 'db';
          const labelY =
            node.id === 'core'
              ? node.y + 46
              : node.y < 100
                ? node.y - 22
                : node.y + 30;

          return (
            <g key={node.id}>
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={isPrimary ? 20 : 14}
                fill="#F8FAFC"
                stroke={node.color === '#00D4FF' ? '#0A2540' : node.color}
                strokeWidth={isPrimary ? 2 : 1.4}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 + index * 0.06 }}
              />
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={isPrimary ? 5 : 3.6}
                fill={node.color}
                animate={{ opacity: [0.65, 1, 0.65] }}
                transition={{
                  duration: 2.4,
                  delay: index * 0.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
              <text
                x={node.x}
                y={labelY}
                textAnchor="middle"
                fill="#0A2540"
                stroke="#FFFFFF"
                strokeWidth="4"
                strokeLinejoin="round"
                style={{ paintOrder: 'stroke' }}
                fontSize="10.5"
                fontWeight="500"
                fontFamily="JetBrains Mono, monospace"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="relative z-10 mt-4 pt-3 border-t border-[#E2E8F0] grid grid-cols-3 gap-3 text-left">
        <div>
          <p className="font-mono text-[10px] text-[#335C67]">Layer 01</p>
          <p className="text-xs font-semibold text-[#0A2540] mt-0.5">Offline POS & App</p>
        </div>
        <div>
          <p className="font-mono text-[10px] text-[#335C67]">Layer 02</p>
          <p className="text-xs font-semibold text-[#0A2540] mt-0.5">VLAN & Firewall</p>
        </div>
        <div>
          <p className="font-mono text-[10px] text-[#335C67]">Layer 03</p>
          <p className="text-xs font-semibold text-[#0A2540] mt-0.5">Backup & Recovery</p>
        </div>
      </div>
    </div>
  );
};
