import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface MatchItemProps {
  name: string;
  title: string;
  studentId: string;
  mentorId: string;
}

export const MatchItem: React.FC<MatchItemProps> = ({ name, title, studentId, mentorId }) => {
  const navigate = useNavigate();

  const handleMessage = () => {
    navigate(`/messages?student=${studentId}&mentor=${mentorId}`);
  };

  return (
    <div className="flex items-center justify-between py-4 border-b border-border last:border-b-0">
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-foreground mb-1">
          {name}
        </h3>
        <p className="text-sm text-muted-foreground">
          {title}
        </p>
      </div>
      
      <Button
        onClick={handleMessage}
        variant="secondary"
        className="ml-4 px-6 py-2 rounded-full"
      >
        Message
      </Button>
    </div>
  );
};