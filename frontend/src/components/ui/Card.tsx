import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = true,
}) => {
  return (
    <div className={`ingot-card ${padding ? 'p-5' : 'p-0'} ${className}`}>
      {children}
    </div>
  );
};

export default Card;
