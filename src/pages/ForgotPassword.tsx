import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/reset-password`;
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });

      if (error) throw error;

      setEmailSent(true);
      toast({
        title: "Email enviado",
        description: "Revisa tu correo para restablecer tu contraseña",
      });
    } catch (error: any) {
      console.error('Reset password error:', error);
      toast({
        title: "Error",
        description: error.message || "No se pudo enviar el email de recuperación",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-background max-w-[480px] w-full mx-auto min-h-screen flex flex-col justify-center px-6">
      <div className="mb-6">
        <Link 
          to="/login" 
          className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver al login
        </Link>
      </div>

      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-foreground rounded-lg flex items-center justify-center">
            <GraduationCap className="w-10 h-10 text-background" />
            <div className="absolute w-3 h-3 bg-orange-500 rounded-full -ml-8 mt-6" />
          </div>
        </div>
        
        <p className="text-muted-foreground text-sm mb-6">Mentor Match</p>
        
        <h1 className="text-2xl font-bold text-foreground mb-2">
          ¿Olvidaste tu contraseña?
        </h1>
        
        <p className="text-muted-foreground">
          {emailSent 
            ? "Te hemos enviado un email con las instrucciones para restablecer tu contraseña"
            : "Ingresa tu email y te enviaremos instrucciones para recuperar tu cuenta"
          }
        </p>
      </div>

      {!emailSent ? (
        <form onSubmit={handleResetPassword} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm text-muted-foreground">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 rounded-lg border border-border bg-background"
              placeholder="tu@email.com"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-lg"
          >
            {isLoading ? 'Enviando...' : 'Enviar instrucciones'}
          </Button>

          <div className="text-center">
            <p className="text-muted-foreground text-sm">
              ¿Recordaste tu contraseña?{' '}
              <Link
                to="/login"
                className="text-blue-500 hover:text-blue-600 font-medium"
              >
                Iniciar sesión
              </Link>
            </p>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="bg-muted/50 border border-border rounded-lg p-4">
            <p className="text-sm text-foreground">
              <strong>Email enviado a:</strong> {email}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Si no lo encuentras, revisa tu carpeta de spam
            </p>
          </div>

          <Button
            onClick={() => navigate('/login')}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-lg"
          >
            Volver al login
          </Button>

          <div className="text-center">
            <button
              onClick={() => setEmailSent(false)}
              className="text-sm text-blue-500 hover:text-blue-600 font-medium"
            >
              Intentar con otro email
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ForgotPassword;
