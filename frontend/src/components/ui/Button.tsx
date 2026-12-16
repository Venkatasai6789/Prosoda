import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  ...props
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'secondary':
        return 'secondary-button';
      case 'outline':
        return 'border border-slate-300 text-slate-700 hover:bg-slate-50';
      case 'ghost':
        return 'bg-transparent text-slate-600 hover:bg-slate-100';
      case 'primary':
      default:
        return 'primary-button';
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case 'sm':
        return 'text-xs py-1.5 px-3';
      case 'lg':
        return 'text-sm py-2.5 px-6';
      case 'md':
      default:
        return '';
    }
  };

  return (
    <button
      className={`${getVariantClass()} ${getSizeClass()} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
};

export default Button;
