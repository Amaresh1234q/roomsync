import React from 'react';

/**
 * Understated night-valley obsidian background atmosphere.
 * Pure black canvas with whisper-subtle cream/botanical radial depth and film grain.
 */
export const AmbientBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-black">
      {/* Subtle moonlight mist */}
      <div
        className="ambient-orb w-[700px] h-[700px] -top-[260px] -left-[220px]"
        style={{
          background: 'radial-gradient(circle, rgba(245, 239, 226, 0.045), transparent 70%)',
        }}
      />
      {/* Deep nocturnal botanical hint */}
      <div
        className="ambient-orb w-[600px] h-[600px] -bottom-[220px] -right-[180px]"
        style={{
          background: 'radial-gradient(circle, rgba(126, 184, 154, 0.03), transparent 70%)',
        }}
      />
      {/* Fine editorial grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};
