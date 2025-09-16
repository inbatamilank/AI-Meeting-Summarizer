import React from 'react';

export function Input({ value, onChange, placeholder, className = '', disabled = false }: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`border rounded px-3 py-2 text-sm ${className}`}
      disabled={disabled}
    />
  );
}
