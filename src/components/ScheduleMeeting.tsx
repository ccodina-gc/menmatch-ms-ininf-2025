import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface ScheduleMeetingProps {
  studentId: string;
  mentorId: string;
  currentUserId: string;
}

interface ScheduledMeeting {
  id: string;
  scheduled_at: string;
  status: string;
  created_by: string;
}

const generateTimeSlots = () => {
  const slots = [];
  for (let hour = 9; hour <= 20; hour++) {
    for (let minute = 0; minute < 60; minute += 20) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      slots.push(time);
    }
  }
  return slots;
};

export const ScheduleMeeting: React.FC<ScheduleMeetingProps> = ({
  studentId,
  mentorId,
  currentUserId
}) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const [scheduledMeetings, setScheduledMeetings] = useState<ScheduledMeeting[]>([]);
  const [existingMeetings, setExistingMeetings] = useState<ScheduledMeeting[]>([]);

  const timeSlots = generateTimeSlots();

  useEffect(() => {
    if (open) {
      fetchScheduledMeetings();
    }
  }, [open]);

  const fetchScheduledMeetings = async () => {
    const { data, error } = await supabase
      .from('scheduled_meetings')
      .select('*')
      .eq('student_id', studentId)
      .eq('mentor_id', mentorId)
      .gte('scheduled_at', new Date().toISOString())
      .order('scheduled_at', { ascending: true });

    if (error) {
      console.error('Error fetching meetings:', error);
      return;
    }

    setExistingMeetings(data || []);
  };

  const isTimeSlotTaken = (date: Date, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const slotDateTime = new Date(date);
    slotDateTime.setHours(hours, minutes, 0, 0);

    return existingMeetings.some(meeting => {
      const meetingTime = new Date(meeting.scheduled_at);
      return Math.abs(meetingTime.getTime() - slotDateTime.getTime()) < 20 * 60 * 1000;
    });
  };

  const handleSchedule = async () => {
    if (!selectedDate || !selectedTime) {
      toast({
        title: "Error",
        description: "Por favor selecciona una fecha y hora",
        variant: "destructive"
      });
      return;
    }

    const [hours, minutes] = selectedTime.split(':').map(Number);
    const scheduledDateTime = new Date(selectedDate);
    scheduledDateTime.setHours(hours, minutes, 0, 0);

    if (scheduledDateTime < new Date()) {
      toast({
        title: "Error",
        description: "No puedes agendar en el pasado",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('scheduled_meetings')
        .insert({
          student_id: studentId,
          mentor_id: mentorId,
          scheduled_at: scheduledDateTime.toISOString(),
          created_by: currentUserId,
          status: 'pending'
        });

      if (error) throw error;

      toast({
        title: "¡Reunión agendada!",
        description: `Reunión programada para ${format(scheduledDateTime, "d 'de' MMMM 'a las' HH:mm", { locale: es })}`
      });

      setOpen(false);
      setSelectedDate(undefined);
      setSelectedTime(undefined);
      fetchScheduledMeetings();
    } catch (error) {
      console.error('Error scheduling meeting:', error);
      toast({
        title: "Error",
        description: "No se pudo agendar la reunión",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <CalendarIcon className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Agendar reunión (20 minutos)</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Existing meetings */}
          {existingMeetings.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">Reuniones programadas</h3>
              <div className="space-y-2">
                {existingMeetings.map((meeting) => (
                  <div
                    key={meeting.id}
                    className="p-3 bg-muted rounded-lg flex items-center gap-2"
                  >
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">
                      {format(new Date(meeting.scheduled_at), "d 'de' MMMM 'a las' HH:mm", { locale: es })}
                    </span>
                    <span className={cn(
                      "ml-auto text-xs px-2 py-1 rounded-full",
                      meeting.status === 'pending' && "bg-yellow-500/20 text-yellow-700",
                      meeting.status === 'confirmed' && "bg-green-500/20 text-green-700"
                    )}>
                      {meeting.status === 'pending' ? 'Pendiente' : 'Confirmada'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Calendar */}
          <div className="flex flex-col items-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
              initialFocus
              className="rounded-md border"
            />
          </div>

          {/* Time slots */}
          {selectedDate && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">
                Horarios disponibles para {format(selectedDate, "d 'de' MMMM", { locale: es })}
              </h3>
              <div className="grid grid-cols-4 gap-2 max-h-60 overflow-y-auto p-2">
                {timeSlots.map((time) => {
                  const isTaken = isTimeSlotTaken(selectedDate, time);
                  return (
                    <Button
                      key={time}
                      variant={selectedTime === time ? "default" : "outline"}
                      onClick={() => !isTaken && setSelectedTime(time)}
                      disabled={isTaken}
                      className={cn(
                        "text-sm",
                        isTaken && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      {time}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Schedule button */}
          <Button
            onClick={handleSchedule}
            disabled={!selectedDate || !selectedTime || isLoading}
            className="w-full"
          >
            {isLoading ? 'Agendando...' : 'Confirmar reunión'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
