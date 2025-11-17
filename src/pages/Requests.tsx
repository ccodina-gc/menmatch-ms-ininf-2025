import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { BottomNavigation } from '@/components/BottomNavigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Clock, Check, X, Calendar } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface ConnectionRequest {
  id: string;
  student_id: string;
  mentor_id: string;
  status: string;
  created_at: string;
  student_name: string;
}

interface MeetingRequest {
  id: string;
  student_id: string;
  mentor_id: string;
  scheduled_at: string;
  status: string;
  created_at: string;
  created_by: string;
  mentor_name: string;
  duration_minutes: number;
}

const Requests: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [connectionRequests, setConnectionRequests] = useState<ConnectionRequest[]>([]);
  const [meetingRequests, setMeetingRequests] = useState<MeetingRequest[]>([]);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/login');
        return;
      }
      setCurrentUserId(user.id);
      await fetchRequests(user.id);
    } catch (error) {
      console.error('Error checking auth:', error);
      navigate('/login');
    }
  };

  const fetchRequests = async (userId: string) => {
    setIsLoading(true);
    try {
      // Get user role
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();

      if (roleError) throw roleError;
      
      setUserRole(roleData.role);

      if (roleData.role === 'mentor') {
        // Mentors see meeting requests from students (all statuses)
        const { data: meetings, error } = await supabase
          .from('scheduled_meetings')
          .select('*')
          .eq('mentor_id', userId)
          .in('status', ['pending', 'confirmed', 'declined'])
          .order('scheduled_at', { ascending: false });

        if (error) throw error;

        // Fetch student names
        const requests: MeetingRequest[] = [];
        for (const meeting of meetings || []) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('nombre_completo')
            .eq('id', meeting.student_id)
            .single();

          requests.push({
            ...meeting,
            mentor_name: profile?.nombre_completo || 'Estudiante'
          });
        }

        setMeetingRequests(requests);
        setConnectionRequests([]);
      } else {
        // Students see meeting requests (all statuses)
        const { data: meetings, error } = await supabase
          .from('scheduled_meetings')
          .select('*')
          .eq('student_id', userId)
          .in('status', ['pending', 'confirmed', 'declined'])
          .order('scheduled_at', { ascending: false });

        if (error) throw error;

        // Fetch mentor names
        const requests: MeetingRequest[] = [];
        for (const meeting of meetings || []) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('nombre_completo')
            .eq('id', meeting.mentor_id)
            .single();

          requests.push({
            ...meeting,
            mentor_name: profile?.nombre_completo || 'Mentor'
          });
        }

        setMeetingRequests(requests);
        setConnectionRequests([]);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las solicitudes",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('connections')
        .update({ status: 'accepted' })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "¡Conexión aceptada!",
        description: "Ahora pueden chatear y programar reuniones"
      });

      if (currentUserId) {
        await fetchRequests(currentUserId);
      }
    } catch (error) {
      console.error('Error accepting request:', error);
      toast({
        title: "Error",
        description: "No se pudo aceptar la conexión",
        variant: "destructive"
      });
    }
  };

  const handleDecline = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('connections')
        .update({ status: 'declined' })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Conexión rechazada",
        description: "La solicitud ha sido rechazada"
      });

      if (currentUserId) {
        await fetchRequests(currentUserId);
      }
    } catch (error) {
      console.error('Error declining request:', error);
      toast({
        title: "Error",
        description: "No se pudo rechazar la conexión",
        variant: "destructive"
      });
    }
  };

  const handleConfirmMeeting = async (meetingId: string) => {
    try {
      const { error } = await supabase
        .from('scheduled_meetings')
        .update({ status: 'confirmed' })
        .eq('id', meetingId);

      if (error) throw error;

      toast({
        title: "¡Reunión confirmada!",
        description: "La reunión ha sido confirmada"
      });

      if (currentUserId) {
        await fetchRequests(currentUserId);
      }
    } catch (error) {
      console.error('Error confirming meeting:', error);
      toast({
        title: "Error",
        description: "No se pudo confirmar la reunión",
        variant: "destructive"
      });
    }
  };

  const handleDenyMeeting = async (meetingId: string) => {
    try {
      const { error } = await supabase
        .from('scheduled_meetings')
        .update({ status: 'declined' })
        .eq('id', meetingId);

      if (error) throw error;

      toast({
        title: "Reunión denegada",
        description: "La reunión ha sido denegada"
      });

      if (currentUserId) {
        await fetchRequests(currentUserId);
      }
    } catch (error) {
      console.error('Error denying meeting:', error);
      toast({
        title: "Error",
        description: "No se pudo denegar la reunión",
        variant: "destructive"
      });
    }
  };

  const isMeetingExpired = (scheduledAt: string) => {
    return new Date(scheduledAt) < new Date();
  };


  if (isLoading) {
    return (
      <div className="bg-background w-full min-h-screen flex flex-col">
        <div className="max-w-4xl w-full mx-auto flex-1 border-x border-border p-6">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </div>
        <BottomNavigation currentPage="Requests" />
      </div>
    );
  }

  return (
    <div className="bg-background w-full min-h-screen flex flex-col">
      <div className="max-w-4xl w-full mx-auto flex-1 border-x border-border">
        <div className="p-6 space-y-8">
          <h1 className="text-3xl font-bold text-foreground">
            Solicitudes de Reunión
          </h1>

          {meetingRequests.length === 0 ? (
            <div className="bg-muted rounded-lg p-6 text-center">
              <p className="text-muted-foreground">No tienes reuniones</p>
            </div>
          ) : (
            <div className="space-y-3">
              {meetingRequests.map((meeting) => {
                const isExpired = isMeetingExpired(meeting.scheduled_at);
                const isPending = meeting.status === 'pending';
                const isConfirmed = meeting.status === 'confirmed';
                const isDenied = meeting.status === 'declined';
                const displayName = userRole === 'mentor' ? meeting.mentor_name : meeting.mentor_name;
                
                return (
                  <div
                    key={meeting.id}
                    className={cn(
                      "bg-card border rounded-lg p-4 space-y-3",
                      isExpired && isPending ? "border-destructive/50 bg-destructive/5" : "border-border"
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">
                            {displayName}
                          </h3>
                          <span className={cn(
                            "text-xs px-2 py-1 rounded-full",
                            isPending && "bg-yellow-500/20 text-yellow-700",
                            isConfirmed && "bg-green-500/20 text-green-700",
                            isDenied && "bg-red-500/20 text-red-700"
                          )}>
                            {isPending && 'Pendiente'}
                            {isConfirmed && 'Confirmada'}
                            {isDenied && 'Denegada'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {format(new Date(meeting.scheduled_at), "d 'de' MMMM 'a las' HH:mm", { locale: es })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>{meeting.duration_minutes} minutos</span>
                        </div>
                        {isExpired && isPending && (
                          <div className="mt-2 text-sm font-medium text-destructive">
                            ⚠️ Esta reunión ha expirado
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {isPending && !isExpired && currentUserId !== meeting.created_by && (
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleConfirmMeeting(meeting.id)}
                          className="flex-1"
                          size="sm"
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Confirmar
                        </Button>
                        <Button
                          onClick={() => handleDenyMeeting(meeting.id)}
                          variant="outline"
                          className="flex-1"
                          size="sm"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Denegar
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <BottomNavigation currentPage="Requests" />
    </div>
  );
};

export default Requests;
