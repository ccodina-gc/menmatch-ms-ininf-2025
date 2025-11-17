import React from 'react';
import { MatchItem } from './MatchItem';

interface Match {
  id: string;
  name: string;
  title: string;
  studentId: string;
  mentorId: string;
}

interface MatchListProps {
  matches: Match[];
}

export const MatchList: React.FC<MatchListProps> = ({ matches }) => {
  return (
    <div className="space-y-4 py-4">
      {matches.map((match) => (
        <MatchItem
          key={match.id}
          name={match.name}
          title={match.title}
          studentId={match.studentId}
          mentorId={match.mentorId}
        />
      ))}
    </div>
  );
};