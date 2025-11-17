import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { BottomNavigation } from '@/components/BottomNavigation';
import { LogoutButton } from '@/components/LogoutButton';
import { Badge } from '@/components/ui/badge';

interface Profile {
  id: string;
  nombre_completo: string | null;
  email: string;
  titulo: string | null;
  empresa: string | null;
  experiencia: string | null;
  sobre_mi: string | null;
  avatar_url: string | null;
}

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [userRole, setUserRole] = useState<'estudiante' | 'mentor' | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/login');
      return;
    }
    fetchProfile(session.user.id);
  };

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);

      // Obtener el rol del usuario
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();

      if (roleError) {
        console.error('Error fetching role:', roleError);
      } else {
        setUserRole(roleData.role);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          nombre_completo: profile.nombre_completo,
          titulo: profile.titulo,
          empresa: profile.empresa,
          experiencia: profile.experiencia,
          sobre_mi: profile.sobre_mi,
          avatar_url: profile.avatar_url,
        })
        .eq('id', profile.id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Perfil actualizado correctamente",
      });
      setIsEditing(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: keyof Profile, value: string) => {
    if (profile) {
      setProfile({ ...profile, [field]: value });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
          <Skeleton className="h-32 w-32 rounded-full mx-auto" />
          <Skeleton className="h-8 w-48 mx-auto" />
          <Skeleton className="h-64 w-full" />
        </div>
        <BottomNavigation currentPage="Profile" />
      </div>
    );
  }

  if (!profile) return null;

  const initials = profile.nombre_completo
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase() || '?';

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-2xl mx-auto p-4 md:p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-foreground">Mi Perfil</h1>
          <LogoutButton />
        </div>

        <Card>
          <CardHeader className="text-center">
            <Avatar className="h-32 w-32 mx-auto mb-4">
              <AvatarImage src={profile.avatar_url || undefined} alt={profile.nombre_completo || 'User'} />
              <AvatarFallback className="text-3xl">{initials}</AvatarFallback>
            </Avatar>
            <CardTitle>{profile.nombre_completo || 'Sin nombre'}</CardTitle>
            <CardDescription className="flex flex-col items-center gap-2">
              <span>{profile.email}</span>
              {userRole && (
                <Badge variant={userRole === 'mentor' ? 'default' : 'secondary'}>
                  {userRole === 'mentor' ? 'Mentor' : 'Alumno'}
                </Badge>
              )}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre_completo">Nombre Completo</Label>
                <Input
                  id="nombre_completo"
                  value={profile.nombre_completo || ''}
                  onChange={(e) => updateField('nombre_completo', e.target.value)}
                  disabled={!isEditing}
                  placeholder="Tu nombre completo"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="avatar_url">URL de Avatar</Label>
                <Input
                  id="avatar_url"
                  type="url"
                  value={profile.avatar_url || ''}
                  onChange={(e) => updateField('avatar_url', e.target.value)}
                  disabled={!isEditing}
                  placeholder="https://ejemplo.com/avatar.jpg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="titulo">Título</Label>
                <Input
                  id="titulo"
                  value={profile.titulo || ''}
                  onChange={(e) => updateField('titulo', e.target.value)}
                  disabled={!isEditing}
                  placeholder="Ej: Senior Software Engineer"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="empresa">Empresa</Label>
                <Input
                  id="empresa"
                  value={profile.empresa || ''}
                  onChange={(e) => updateField('empresa', e.target.value)}
                  disabled={!isEditing}
                  placeholder="Nombre de la empresa"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="experiencia">Experiencia</Label>
                <Textarea
                  id="experiencia"
                  value={profile.experiencia || ''}
                  onChange={(e) => updateField('experiencia', e.target.value)}
                  disabled={!isEditing}
                  placeholder="Describe tu experiencia profesional"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sobre_mi">Sobre Mí</Label>
                <Textarea
                  id="sobre_mi"
                  value={profile.sobre_mi || ''}
                  onChange={(e) => updateField('sobre_mi', e.target.value)}
                  disabled={!isEditing}
                  placeholder="Cuéntanos sobre ti"
                  rows={4}
                />
              </div>

              <div className="flex gap-3 pt-4">
                {isEditing ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        fetchProfile(profile.id);
                      }}
                      disabled={saving}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={saving} className="flex-1">
                      {saving ? 'Guardando...' : 'Guardar'}
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="w-full"
                  >
                    Editar Perfil
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation currentPage="Profile" />
    </div>
  );
};

export default Profile;