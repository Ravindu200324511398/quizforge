import React from 'react';

export default function StreakChip({ streak }) {
  if (!streak) return null;
  return (
    <div className="streak-chip" title={`${streak} day streak`}>
      <span className="streak-flame">🔥</span>
      {streak}
    </div>
  );
}
