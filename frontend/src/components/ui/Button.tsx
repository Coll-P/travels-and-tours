import type { ButtonHTMLAttributes } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-cynophel-green text-cynophel-navy hover:bg-cynophel-green-dark shadow-sm',
  secondary: 'bg-cynophel-navy text-white hover:bg-cynophel-navy-light shadow-sm',
  ghost: 'bg-transparent text-cynophel-navy hover:bg-cynophel-navy/8',
  outline:
    'border-2 border-cynophel-navy bg-transparent text-cynophel-navy hover:bg-cynophel-navy hover:text-white',
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
