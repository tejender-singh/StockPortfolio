import React from 'react';

interface StatCardProps {
  label: string;
  value: string;
  variant?: 'default' | 'profit' | 'loss';
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, variant = 'default' }) => {
  const valueClass = variant === 'profit' ? 'text-profit' : variant === 'loss' ? 'text-loss' : 'text-foreground';

  return (
    <div className="p-4 rounded-lg border border-foreground/10 bg-background">
      <p className="text-xs font-medium text-foreground/50 uppercase tracking-wider">
        {label}
      </p>
      <p className={`mt-1 text-lg font-semibold ${valueClass}`}>{value}</p>
    </div>
  );
};
