import React from 'react';

export function Avatar({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center ${className}`}>
      {children}
    </div>
  );
}
