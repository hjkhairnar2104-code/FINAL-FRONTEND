/**
 * StarBackground — matches the dark navy + subtle grid-mesh + ambient glow
 * style shown in the CreateAssignment page reference screenshot.
 */
const StarBackground = () => (
  <>
    <style>{`
      @keyframes bgGlow {
        0%, 100% { opacity: 0.55; transform: scale(1); }
        50%       { opacity: 0.80; transform: scale(1.08); }
      }
    `}</style>

    {/* Fixed layer behind all page content */}
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: -10 }}
    >
      {/* ── 1. Deep navy base ──────────────────────────────────────────── */}
      <div
        className="absolute inset-0"
        style={{ background: '#0a0c1e' }}
      />

      {/* ── 2. Ambient glow — top-left indigo ──────────────────────────── */}
      <div
        className="absolute"
        style={{
          top: '-10%',
          left: '-10%',
          width: '55%',
          height: '55%',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(79,70,229,0.22) 0%, rgba(79,70,229,0.06) 55%, transparent 75%)',
          animation: 'bgGlow 8s ease-in-out infinite',
        }}
      />

      {/* ── 3. Ambient glow — bottom-right violet ───────────────────────── */}
      <div
        className="absolute"
        style={{
          bottom: '-12%',
          right: '-8%',
          width: '50%',
          height: '50%',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(124,58,237,0.18) 0%, rgba(124,58,237,0.04) 55%, transparent 75%)',
          animation: 'bgGlow 11s 2s ease-in-out infinite',
        }}
      />

      {/* ── 4. Faint blue-indigo centre haze ────────────────────────────── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(55,48,163,0.08) 0%, transparent 70%)',
        }}
      />

      {/* ── 5. Grid mesh ─────────────────────────────────────────────────── */}
      {/* Vertical lines */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(99,102,241,0.07) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      {/* Horizontal lines */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, rgba(99,102,241,0.07) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* ── 6. Top vignette to fade grid lines off at the very top ───────── */}
      <div
        className="absolute inset-x-0 top-0"
        style={{
          height: '28%',
          background:
            'linear-gradient(to bottom, #0a0c1e 0%, transparent 100%)',
        }}
      />

      {/* ── 7. Bottom vignette ───────────────────────────────────────────── */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: '25%',
          background:
            'linear-gradient(to top, #0a0c1e 0%, transparent 100%)',
        }}
      />
    </div>
  </>
);

export default StarBackground;
