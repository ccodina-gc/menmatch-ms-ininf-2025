import React, { useState, useEffect } from 'react';
import { DiscoverHeader } from '@/components/DiscoverHeader';
import { MentorCard } from '@/components/MentorCard';
import { BottomNavigation } from '@/components/BottomNavigation';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';

interface Profile {
  id: string;
  nombre_completo: string;
  titulo: string | null;
  empresa: string | null;
  experiencia: string | null;
  sobre_mi: string | null;
  avatar_url: string | null;
}

const DEFAULT_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=";

const Discover: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<'estudiante' | 'mentor' | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchUserRoleAndProfiles();
  }, []);

  const fetchUserRoleAndProfiles = async () => {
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
      
      const role = userRoleData.role as 'estudiante' | 'mentor';
      setUserRole(role);

      // Determine which role to fetch based on current user's role
      const targetRole = role === 'estudiante' ? 'mentor' : 'estudiante';

      // Get all users with target role
      const { data: targetRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', targetRole);

      if (rolesError) throw rolesError;

      if (!targetRoles || targetRoles.length === 0) {
        setProfiles([]);
        return;
      }

      // Get existing connections to exclude from discover
      const { data: existingConnections } = await supabase
        .from('connections')
        .select('student_id, mentor_id')
        .or(`student_id.eq.${user.id},mentor_id.eq.${user.id}`);

      const connectedIds = new Set(
        existingConnections?.flatMap(conn => [conn.student_id, conn.mentor_id]) || []
      );

      // Get profiles, excluding current user and already connected profiles
      const targetIds = targetRoles
        .map(r => r.user_id)
        .filter(id => id !== user.id && !connectedIds.has(id));
      
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .in('id', targetIds);

      if (profilesError) throw profilesError;

      setProfiles(profilesData || []);
    } catch (error) {
      console.error('Error fetching profiles:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar los perfiles",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const currentProfile = profiles[currentIndex];
  
  const handleConnect = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Error",
          description: "Debes iniciar sesión",
          variant: "destructive"
        });
        return;
      }

      // Insert connection with correct order based on role
      const connectionData = userRole === 'estudiante' 
        ? { student_id: user.id, mentor_id: currentProfile.id, status: 'accepted' }
        : { student_id: currentProfile.id, mentor_id: user.id, status: 'accepted' };

      const { error } = await supabase
        .from('connections')
        .insert(connectionData);

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast({
            title: "Ya conectado",
            description: `Ya estás conectado con ${currentProfile.nombre_completo}`,
          });
        } else {
          throw error;
        }
      } else {
        const roleText = userRole === 'estudiante' ? 'mentor' : 'alumno';
        toast({
          title: "¡Conexión exitosa!",
          description: `Te has conectado con ${currentProfile.nombre_completo}`,
        });
      }
      
      nextProfile();
    } catch (error) {
      console.error('Error creating connection:', error);
      toast({
        title: "Error",
        description: "No se pudo crear la conexión",
        variant: "destructive"
      });
    }
  };
  
  const handleSkip = () => {
    nextProfile();
  };
  
  const nextProfile = () => {
    if (currentIndex < profiles.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      const roleText = userRole === 'estudiante' ? 'mentores' : 'alumnos';
      toast({
        title: `¡Has visto todos los ${roleText}!`,
        description: `No hay más ${roleText} disponibles en este momento.`,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="bg-muted w-full min-h-screen flex flex-col">
        <div className="max-w-2xl w-full mx-auto flex flex-col flex-1">
          <DiscoverHeader />
          <div className="flex-1 flex flex-col justify-center pb-6 px-4">
            <div className="bg-card rounded-3xl p-6 shadow-lg space-y-4">
              <Skeleton className="w-full h-64 rounded-2xl" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-20 w-full" />
              <div className="flex gap-4 pt-6">
                <Skeleton className="flex-1 h-12" />
                <Skeleton className="flex-1 h-12" />
              </div>
            </div>
          </div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (!currentProfile) {
    const roleText = userRole === 'estudiante' ? 'mentores' : 'alumnos';
    return (
      <div className="bg-muted w-full min-h-screen flex flex-col">
        <div className="max-w-2xl w-full mx-auto flex flex-col flex-1">
          <DiscoverHeader />
          <div className="flex-1 flex items-center justify-center px-4">
            <div className="text-center">
              <h2 className="text-xl font-bold text-foreground mb-2">
                ¡Has visto todos los {roleText}!
              </h2>
              <p className="text-muted-foreground">
                Vuelve más tarde para ver nuevos perfiles.
              </p>
            </div>
          </div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="bg-muted w-full min-h-screen flex flex-col">
      <div className="max-w-2xl w-full mx-auto flex flex-col flex-1">
        <DiscoverHeader />
        
        <div className="flex-1 flex flex-col justify-center pb-6">
          <MentorCard
            name={currentProfile.nombre_completo}
            title={currentProfile.titulo || "N/A"}
            company={currentProfile.empresa || "N/A"}
            experience={currentProfile.experiencia || "N/A"}
            bio={currentProfile.sobre_mi || "N/A"}
            imageUrl={currentProfile.avatar_url || `${DEFAULT_AVATAR}${currentProfile.id}`}
            onConnect={handleConnect}
            onSkip={handleSkip}
          />
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};

export default Discover;