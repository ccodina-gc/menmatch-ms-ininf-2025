import React, { useEffect, useState } from 'react';
import { MatchHeader } from '@/components/MatchHeader';
import { MatchList } from '@/components/MatchList';
import { BottomNavigation } from '@/components/BottomNavigation';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

interface Match {
  id: string;
  nombre_completo: string;
  titulo: string | null;
  empresa: string | null;
}

const Matches: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      setIsLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Error",
          description: "Debes iniciar sesión",
          variant: "destructive"
        });
        return;
      }

      // Get current user's role
      const { data: userRoleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle();

      if (roleError) throw roleError;
      
      if (!userRoleData) {
        toast({
          title: "Error",
          description: "No se encontró el rol del usuario",
          variant: "destructive"
        });
        return;
      }
      
      const role = userRoleData.role;
      setCurrentUserId(user.id);
      setUserRole(role);

      // Get connections based on role
      let profileIds: string[] = [];
      
      if (role === 'estudiante') {
        // Students see their mentors with accepted connections
        const { data: connections, error: connectionsError } = await supabase
          .from('connections')
          .select('mentor_id')
          .eq('student_id', user.id)
          .eq('status', 'accepted');

        if (connectionsError) throw connectionsError;
        profileIds = connections?.map(c => c.mentor_id) || [];
      } else {
        // Mentors see their students with accepted connections
        const { data: connections, error: connectionsError } = await supabase
          .from('connections')
          .select('student_id')
          .eq('mentor_id', user.id)
          .eq('status', 'accepted');

        if (connectionsError) throw connectionsError;
        profileIds = connections?.map(c => c.student_id) || [];
      }

      if (profileIds.length === 0) {
        setMatches([]);
        return;
      }

      // Get profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, nombre_completo, titulo, empresa')
        .in('id', profileIds);

      if (profilesError) throw profilesError;

      setMatches(profiles || []);
    } catch (error) {
      console.error('Error fetching matches:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las conexiones",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-background w-full min-h-screen flex flex-col">
        <div className="max-w-4xl w-full mx-auto flex flex-col flex-1">
          <MatchHeader />
          <div className="flex-1 px-4 py-4 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="py-4 border-b border-border">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="bg-background w-full min-h-screen flex flex-col">
      <div className="max-w-4xl w-full mx-auto flex flex-col flex-1">
        <MatchHeader />
        
        <div className="flex-1 px-4">
          {matches.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center px-6">
                <h2 className="text-xl font-bold text-foreground mb-2">
                  {userRole === 'mentor' 
                    ? 'Aún no hay alumnos que requieran tus mentorías'
                    : 'No tienes conexiones aún'}
                </h2>
                <p className="text-muted-foreground">
                  {userRole === 'mentor'
                    ? '¡Muchas gracias por participar de la comunidad!'
                    : 'Conecta con mentores en la página Discover'}
                </p>
              </div>
            </div>
          ) : (
            <MatchList matches={matches.map(m => ({
              id: m.id,
              name: m.nombre_completo,
              title: `${m.titulo || 'N/A'}${m.empresa ? ' @ ' + m.empresa : ''}`,
              studentId: userRole === 'estudiante' ? currentUserId! : m.id,
              mentorId: userRole === 'estudiante' ? m.id : currentUserId!
            }))} />
          )}
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};

export default Matches;