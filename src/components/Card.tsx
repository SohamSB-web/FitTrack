import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
  gradient?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
  hover = false,
  gradient = false
}) => {
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  const hoverStyles = hover ? 'hover-lift cursor-pointer' : '';
  const gradientStyles = gradient ? 'bg-gradient-to-br from-white via-white to-blue-50/30' : 'bg-white';

  return (
    <div className={`${gradientStyles} rounded-2xl shadow-lg border border-gray-100/50 ${paddingStyles[padding]} ${hoverStyles} ${className} animate-fade-in backdrop-blur-sm`}>
      {children}
    </div>
  );
};
