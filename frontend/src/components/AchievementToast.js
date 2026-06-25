import React, { useEffect, useState } from 'react';

export default function AchievementToast({ achievement, onDismiss }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!achievement) return;
    setVisible(true);
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onDismiss && onDismiss(), 300);
    }, 3200);
    return () => clearTimeout(t);
  }, [achievement, onDismiss]);

  if (!achievement) return null;

  return (
    <div
      style={{
        position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 9998,
        transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s',
        transform: visible ? 'translateX(0)' : 'translateX(120%)',
        opacity: visible ? 1 : 0,
      }}
    >
      <div
        className="card stamp-animate"
        style={{
          display: 'flex', alignItems: 'center', gap: '0.9rem',
          padding: '1rem 1.4rem', maxWidth: 320,
          border: '3px solid var(--zest-dark)',
          background: 'var(--bg-raised)',
        }}
      >
        <div style={{ fontSize: '2rem', transform: 'rotate(-6deg)' }}>{achievement.icon}</div>
        <div>
          <div className="badge badge-zest" style={{ marginBottom: '0.35rem' }}>Achievement unlocked</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1rem' }}>{achievement.label}</div>
        </div>
      </div>
    </div>
  );
}
