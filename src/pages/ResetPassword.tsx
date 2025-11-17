import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidToken, setIsValidToken] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Verificar si hay una sesión válida de recuperación
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsValidToken(true);
      } else {
        toast({
          title: "Enlace inválido o expirado",
          description: "Por favor solicita un nuevo enlace de recuperación",
          variant: "destructive"
        });
        setTimeout(() => navigate('/forgot-password'), 3000);
      }
    });
  }, [navigate, toast]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast({
        title: "Error",
        description: "Las contraseñas no coinciden",
        variant: "destructive"
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Error",
        description: "La contraseña debe tener al menos 6 caracteres",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) throw error;

      toast({
        title: "¡Contraseña actualizada!",
        description: "Tu contraseña ha sido restablecida correctamente",
      });

      // Redirigir al login después de 2 segundos
      setTimeout(() => navigate('/login'), 2000);
    } catch (error: any) {
      console.error('Reset password error:', error);
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar la contraseña",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isValidToken) {
    return (
      <div className="bg-background max-w-[480px] w-full mx-auto min-h-screen flex flex-col justify-center px-6">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-foreground rounded-lg flex items-center justify-center">
              <GraduationCap className="w-10 h-10 text-background" />
              <div className="absolute w-3 h-3 bg-orange-500 rounded-full -ml-8 mt-6" />
            </div>
          </div>
          <p className="text-muted-foreground">Verificando enlace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background max-w-[480px] w-full mx-auto min-h-screen flex flex-col justify-center px-6">
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-foreground rounded-lg flex items-center justify-center">
            <GraduationCap className="w-10 h-10 text-background" />
            <div className="absolute w-3 h-3 bg-orange-500 rounded-full -ml-8 mt-6" />
          </div>
        </div>
        
        <p className="text-muted-foreground text-sm mb-6">Mentor Match</p>
        
        <h1 className="text-2xl font-bold text-foreground mb-2">
          Restablecer contraseña
        </h1>
        
        <p className="text-muted-foreground">
          Ingresa tu nueva contraseña
        </p>
      </div>

      <form onSubmit={handleResetPassword} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm text-muted-foreground">
            Nueva Contraseña
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 pr-12 rounded-lg border border-border bg-background"
              placeholder="Mínimo 6 caracteres"
              required
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-sm text-muted-foreground">
            Confirmar Contraseña
          </Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-4 pr-12 rounded-lg border border-border bg-background"
              placeholder="Repite tu contraseña"
              required
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {password && confirmPassword && password !== confirmPassword && (
          <p className="text-sm text-destructive">Las contraseñas no coinciden</p>
        )}

        <Button
          type="submit"
          disabled={isLoading || password !== confirmPassword}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-lg"
        >
          {isLoading ? 'Actualizando...' : 'Restablecer contraseña'}
        </Button>
      </form>
    </div>
  );
};

export default ResetPassword;
