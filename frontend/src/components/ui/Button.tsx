import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost';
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
      case 'accent':
        return 'btn-prosoda-accent';
      case 'secondary':
        return 'btn-prosoda-secondary';
      case 'outline':
        return 'inline-flex items-center justify-center gap-1.5 rounded-[9px] border border-[#CDD9E8] bg-white text-[#1E293B] font-semibold hover:bg-[#F4F8FD] transition-colors cursor-pointer';
      case 'ghost':
        return 'inline-flex items-center justify-center gap-1.5 rounded-[9px] bg-transparent text-[#5C6F91] font-medium hover:text-[#1E293B] hover:bg-[#F4F8FD] transition-colors cursor-pointer';
      case 'primary':
      default:
        return 'btn-prosoda-primary';
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case 'sm':
        return 'text-[11.5px] h-8 px-3';
      case 'lg':
        return 'text-[13.5px] h-11 px-6';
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
