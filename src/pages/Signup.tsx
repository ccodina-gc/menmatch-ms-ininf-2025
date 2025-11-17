import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const Signup: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nombreCompleto: '',
    rol: 'estudiante'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Error",
        description: "Las contraseñas no coinciden",
        variant: "destructive"
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: "Error", 
        description: "La contraseña debe tener al menos 6 caracteres",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      // Sign up with Supabase Auth - metadata will trigger profile creation
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            nombre_completo: formData.nombreCompleto,
            role: formData.rol
          }
        }
      });

      if (authError) throw authError;

      if (authData.user) {
        toast({
          title: "¡Registro exitoso!",
          description: "Tu cuenta ha sido creada correctamente.",
        });

        navigate('/login');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      toast({
        title: "Error en el registro",
        description: error.message || "Ocurrió un error durante el registro",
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
          Únete a nuestra comunidad
        </h1>
        
        <p className="text-muted-foreground">
          Crea tu cuenta para empezar
        </p>
      </div>

      <form onSubmit={handleSignup} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="nombreCompleto" className="text-sm text-muted-foreground">
            Nombre completo
          </Label>
          <Input
            id="nombreCompleto"
            name="nombreCompleto"
            type="text"
            value={formData.nombreCompleto}
            onChange={handleInputChange}
            className="w-full p-4 rounded-lg border border-border bg-background"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm text-muted-foreground">
            Email universitario
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            className="w-full p-4 rounded-lg border border-border bg-background"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="rol" className="text-sm text-muted-foreground">
            Rol
          </Label>
          <select
            id="rol"
            name="rol"
            value={formData.rol}
            onChange={handleInputChange}
            className="w-full p-4 rounded-lg border border-border bg-background text-foreground"
            required
          >
            <option value="estudiante">Estudiante</option>
            <option value="mentor">Mentor</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm text-muted-foreground">
            Contraseña
          </Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleInputChange}
              className="w-full p-4 pr-12 rounded-lg border border-border bg-background"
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

        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-sm text-muted-foreground">
            Confirmar contraseña
          </Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className="w-full p-4 pr-12 rounded-lg border border-border bg-background"
              required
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

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-lg"
        >
          {isLoading ? 'Creando cuenta...' : 'Registrarse'}
        </Button>

        <div className="text-center">
          <p className="text-muted-foreground text-sm">
            ¿Ya tienes una cuenta?{' '}
            <Link
              to="/login"
              className="text-blue-500 hover:text-blue-600 font-medium"
            >
              Login
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Signup;