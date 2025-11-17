import React from 'react';

interface CTAButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export const CTAButton: React.FC<CTAButtonProps> = ({ 
  children, 
  onClick,
  className = ""
}) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      // Default action - could navigate to next step
      console.log('Getting started...');
    }
  };

  return (
    <div className={`flex w-full text-base text-[rgba(247,250,252,1)] font-bold whitespace-nowrap text-center justify-center px-4 py-3 ${className}`}>
      <button
        onClick={handleClick}
        className="bg-[rgba(31,148,242,1)] flex min-w-[84px] min-h-12 w-[145px] max-w-[480px] items-center overflow-hidden justify-center px-5 rounded-3xl hover:bg-[rgba(31,148,242,0.9)] transition-colors focus:outline-none focus:ring-2 focus:ring-[rgba(31,148,242,1)] focus:ring-offset-2"
        aria-label="Get started with mentorship"
      >
        <div className="self-stretch w-[105px] overflow-hidden my-auto">
          {children}
        </div>
      </button>
    </div>
  );
};
