import React from 'react';
import { Button } from '@/components/ui/button';

interface MentorCardProps {
  name: string;
  title: string;
  company: string;
  experience: string;
  bio: string;
  imageUrl: string;
  onConnect: () => void;
  onSkip: () => void;
}

export const MentorCard: React.FC<MentorCardProps> = ({
  name,
  title,
  company,
  experience,
  bio,
  imageUrl,
  onConnect,
  onSkip
}) => {
  return (
    <div className="bg-card rounded-3xl p-6 mx-4 shadow-lg">
      <img
        src={imageUrl}
        alt={`${name} profile picture`}
        className="w-full h-64 object-cover rounded-2xl mb-6"
      />
      
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-1">{name}</h2>
          <p className="text-muted-foreground font-medium">{title} @ {company}</p>
        </div>
        
        <div>
          <h3 className="text-foreground font-bold mb-2">Experiencia:</h3>
          <p className="text-muted-foreground">{experience}</p>
        </div>
        
        <div>
          <h3 className="text-xl font-bold text-foreground mb-3">Sobre Mi</h3>
          <p className="text-foreground leading-relaxed">{bio}</p>
        </div>
        
        <div className="flex gap-4 pt-6">
          <Button
            onClick={onSkip}
            variant="outline"
            className="flex-1 h-12 text-base font-medium"
          >
            Siguiente
          </Button>
          <Button
            onClick={onConnect}
            className="flex-1 h-12 text-base font-bold bg-primary hover:bg-primary/90"
          >
            Conectar
          </Button>
        </div>
      </div>
    </div>
  );
};