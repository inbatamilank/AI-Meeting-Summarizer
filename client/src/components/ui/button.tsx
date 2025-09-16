import React from 'react';

export function Button({ children, onClick, type = 'button', disabled = false, className = '', variant = 'default' }: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
  variant?: 'default' | 'outline' | 'destructive';
}) {
  let variantClass = '';
  if (variant === 'outline') variantClass = 'border border-gray-400 bg-white text-gray-800';
  else if (variant === 'destructive') variantClass = 'bg-red-500 text-white';
  else variantClass = 'bg-blue-600 text-white';
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded px-4 py-2 text-sm font-medium ${variantClass} ${className}`}
    >
      {children}
    </button>
  );
}
