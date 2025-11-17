import React from 'react';
import { LogoutButton } from './LogoutButton';

export const DiscoverHeader: React.FC = () => {
  return (
    <header className="flex items-center justify-between p-4 pb-6 pt-12">
      <div className="w-10 h-10" />
      
      <h1 className="text-2xl font-bold text-foreground">
        Discover
      </h1>
      
      <LogoutButton />
    </header>
  );
};