import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        // Check if user exists in profiles table
        const { data: userProfile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profileError && profileError.code !== 'PGRST116') {
          throw profileError;
        }

        if (!userProfile) {
          toast({
            title: "Error",
            description: "Usuario no encontrado en el sistema",
            variant: "destructive"
          });
          return;
        }

        toast({
          title: "¡Bienvenido!",
          description: `Hola ${userProfile.nombre_completo}`,
        });

        navigate('/discover');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast({
        title: "Error de autenticación",
        description: error.message || "Email o contraseña incorrectos",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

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
          ¡Bienvenid@ a tu nueva comunidad!
        </h1>
        
        <p className="text-muted-foreground">
          Accede con tu cuenta universitaria
        </p>
      </div>

      <form onSubmit={handleLogin} className="space-y-6">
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
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm text-muted-foreground">
            Contraseña
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 pr-12 rounded-lg border border-border bg-background"
              placeholder="........................"
              required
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

        <div className="flex items-center space-x-2">
          <Checkbox
            id="remember"
            checked={rememberMe}
            onCheckedChange={(checked) => setRememberMe(checked as boolean)}
          />
          <Label
            htmlFor="remember"
            className="text-sm text-muted-foreground cursor-pointer"
          >
            Remember me
          </Label>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-lg"
        >
          {isLoading ? 'Iniciando sesión...' : 'Login'}
        </Button>

        <div className="text-center space-y-2">
          <Link
            to="/forgot-password"
            className="text-sm text-blue-500 hover:text-blue-600 font-medium block"
          >
            ¿Olvidaste tu contraseña?
          </Link>
          
          <p className="text-muted-foreground text-sm">
            ¿No tienes una cuenta?{' '}
            <Link
              to="/signup"
              className="text-blue-500 hover:text-blue-600 font-medium"
            >
              Registrate
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Login;