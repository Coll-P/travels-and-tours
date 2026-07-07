import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-cynophel-navy">
        {label}
      </label>
      <input
        id={inputId}
        className={`w-full rounded-lg border border-cynophel-navy/15 bg-white px-4 py-2.5 text-sm text-cynophel-navy outline-none transition focus:border-cynophel-green focus:ring-2 focus:ring-cynophel-green/25 ${className}`}
        {...props}
      />
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  )
}
