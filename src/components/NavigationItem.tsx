import React from 'react';

interface NavigationItemProps {
  icon: string;
  label: string;
  isActive?: boolean;
  onClick?: () => void;
}

export const NavigationItem: React.FC<NavigationItemProps> = ({ 
  icon, 
  label, 
  isActive = false,
  onClick 
}) => {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center flex-1 shrink basis-[0%] hover:opacity-80 transition-opacity"
    >
      <div className="flex min-h-8 w-6 items-center justify-center">
        <img
          src={icon}
          alt={`${label} icon`}
          className="aspect-[1] object-contain w-full self-stretch flex-1 shrink basis-[0%] my-auto"
        />
      </div>
      <div className={`text-xs font-medium whitespace-nowrap mt-1 ${
        isActive ? 'text-[rgba(13,20,28,1)]' : 'text-[rgba(74,120,156,1)]'
      }`}>
        {label}
      </div>
    </button>
  );
};
