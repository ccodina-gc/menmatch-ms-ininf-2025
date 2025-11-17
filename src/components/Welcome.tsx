import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HeroSection } from './HeroSection';
import { CTAButton } from './CTAButton';
import { BottomNavigation } from './BottomNavigation';

export const Welcome: React.FC = () => {
  const navigate = useNavigate();
  
  const handleGetStarted = () => {
    navigate('/discover');
  };

  return (
    <div className="bg-white w-full">
      <div className="max-w-2xl mx-auto">
        <div className="bg-[rgba(247,250,252,1)] min-h-screen w-full overflow-hidden">
          <main>
            <HeroSection />
            
            <div className="w-full mt-[132px]">
              <CTAButton onClick={handleGetStarted}>
                Comencemos
              </CTAButton>
              
              <BottomNavigation />
              
              <div className="bg-[rgba(247,250,252,1)] flex min-h-5 w-full" />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
