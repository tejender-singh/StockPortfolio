import React from 'react';

interface StatCardProps {
  label: string;
  value: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value }) => (
  <div className="p-4 rounded-lg border border-zinc-100 bg-zinc-50">
    <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
      {label}
    </p>
    <p className="mt-1 text-lg font-semibold text-zinc-900">{value}</p>
  </div>
);
