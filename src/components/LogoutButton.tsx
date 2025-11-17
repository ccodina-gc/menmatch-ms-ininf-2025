import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';

export const LogoutButton: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // In a real app, you would clear auth tokens, localStorage, etc.
    navigate('/login');
  };

  return (
    <button
      onClick={handleLogout}
      className="flex items-center justify-center w-10 h-10 hover:bg-muted rounded-full transition-colors"
      aria-label="Logout"
    >
      <LogOut className="w-5 h-5 text-muted-foreground hover:text-foreground" />
    </button>
  );
};