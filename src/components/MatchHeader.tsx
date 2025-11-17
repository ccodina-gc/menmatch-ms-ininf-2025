import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { LogoutButton } from './LogoutButton';

export const MatchHeader: React.FC = () => {
  const navigate = useNavigate();

  const handleBackClick = () => {
    navigate(-1);
  };

  return (
    <header className="flex items-center justify-between p-4 pb-6 pt-12">
      <button 
        onClick={handleBackClick}
        className="flex items-center justify-center w-10 h-10 hover:bg-muted rounded-full transition-colors"
        aria-label="Go back"
      >
        <ChevronLeft className="w-6 h-6 text-foreground" />
      </button>
      
      <h1 className="text-2xl font-bold text-foreground">
        Matches
      </h1>
      
      <LogoutButton />
    </header>
  );
};