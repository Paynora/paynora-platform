import { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface BaseProps {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  className?: string;
}

const styles = {
  primary: 'bg-gradient-to-r from-ice-500 to-cyan-500 text-white shadow-glow hover:opacity-90',
  secondary: 'border border-white/20 bg-white/5 text-white hover:bg-white/10',
  ghost: 'text-white/70 hover:text-white',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...rest
}: BaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-lg font-semibold transition ${styles[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  children,
  className = '',
}: BaseProps & { to: string }) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center justify-center rounded-lg font-semibold transition ${styles[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </Link>
  );
}
