import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Dumbbell, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { api } from '../api/axios';

interface LoginProps {
  onLogin: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resizeCanvas();

    const particleCount = 125;
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3, // 🔹 Reduced from 0.7 to 0.3
      vy: (Math.random() - 0.5) * 0.3, // 🔹 Reduced from 0.7 to 0.3
      size: Math.random() * 2 + 1.5,
    }));

    const animate = () => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.1)');
      gradient.addColorStop(0.5, 'rgba(6, 182, 212, 0.1)');
      gradient.addColorStop(1, 'rgba(20, 184, 166, 0.1)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update & draw particles
      particlesRef.current.forEach((particle, i) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fill();

        particlesRef.current.forEach((other, j) => {
          if (i === j) return;
          const dx = other.x - particle.x;
          const dy = other.y - particle.y;
          const dist2 = Math.sqrt(dx * dx + dy * dy);

          if (dist2 < 100) {
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(6, 182, 212, ${(100 - dist2) / 300})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });
      });

      requestAnimationFrame(animate);
    };

    animate();

    window.addEventListener('resize', resizeCanvas);
    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post('/auth/login', {
        email,
        password
      });
      
      console.log('🚀 Login response:', response.data);
      console.log('🔒 Storing token and userId:', {
        token: response.data.token ? 'Present' : 'Missing',
        userId: response.data.userId
      });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userId', response.data.userId?.toString());
      
      // Verify storage
      console.log('✅ Verification after storage:', {
        storedToken: localStorage.getItem('token') ? 'Present' : 'Missing',
        storedUserId: localStorage.getItem('userId')
      });
      
      // Trigger first login achievements
      try {
        await api.post('/achievements/first-login');
      } catch (achievementError) {
        console.log('Achievement check failed (non-critical):', achievementError);
      }
      
      onLogin();
    } catch (error: any) {
      console.error('Login failed:', error.response?.data || error.message);
      alert(error.response?.data?.error || 'Login failed. Please try again.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', {
        email,
        password,
        name
      });
      
      alert('Registration successful! Please login.');
      setIsLogin(true);
      setPassword('');
    } catch (error: any) {
      console.error('Registration failed:', error.response?.data || error.message);
      alert(error.response?.data?.error || 'Registration failed. Please try again.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    if (isLogin) {
      handleLogin(e);
    } else {
      handleRegister(e);
    }
  };

  return (
    <div className="h-screen flex overflow-hidden relative bg-gradient-to-br from-slate-900 via-blue-900 to-cyan-900">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ background: 'transparent' }} />

      {/* Left Info Section */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10">
        <div
          className="relative z-10 flex flex-col items-center justify-center w-full p-8 text-white space-y-6"
          style={{ transform: 'translateX(70px)' }}
        >
          {/* Icon */}
          <div className="animate-slide-up">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-5 rounded-3xl shadow-2xl animate-pulse-slow">
              <Dumbbell size={65} className="text-white" />
            </div>
          </div>

          {/* Heading */}
          <h1
            className="text-5xl font-extrabold text-center animate-slide-up tracking-tight"
            style={{ animationDelay: '0.1s' }}
          >
            Welcome to FitTrack Pro
          </h1>

          {/* Subtext */}
          <p
            className="text-xl text-blue-100 text-center max-w-md leading-relaxed animate-slide-up"
            style={{ animationDelay: '0.2s' }}
          >
            Your ultimate fitness companion for tracking workouts, nutrition, and achieving your goals
          </p>

          {/* Stats Section */}
          <div
            className="grid grid-cols-3 gap-6 w-full max-w-xl animate-slide-up"
            style={{ animationDelay: '0.3s' }}
          >
            <div className="text-center p-5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="text-3xl font-bold mb-1 text-white">1000+</div>
              <div className="text-base text-blue-200">Users</div>
            </div>
            <div className="text-center p-5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="text-3xl font-bold mb-1 text-white">500+</div>
              <div className="text-base text-blue-200">Workouts</div>
            </div>
            <div className="text-center p-5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <div className="text-3xl font-bold mb-1 text-white">24/7</div>
              <div className="text-base text-blue-200">Support</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 relative z-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl animate-pulse-slow" />
        <div
          className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-teal-400/20 to-emerald-400/20 rounded-full blur-3xl animate-pulse-slow"
          style={{ animationDelay: '2s' }}
        />

        <div className="w-full max-w-md relative z-10 animate-scale-in">
          <div className="rounded-3xl p-8 shadow-2xl bg-white/10 backdrop-blur-md border border-white/20">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center bg-gradient-to-br from-blue-600 to-cyan-500 p-3 rounded-2xl shadow-lg mb-3">
                <Dumbbell className="text-white" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-1">
                {isLogin ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="text-white text-sm">
                {isLogin ? 'Sign in to continue your fitness journey' : 'Start your fitness transformation today'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {!isLogin && (
                <div className="relative flex flex-col space-y-1">
                  <label className="text-white text-sm">Full Name</label>
                  <Input
                    label=""
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="relative flex flex-col space-y-1">
                <label className="text-white text-sm">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    className="pl-9"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="relative flex flex-col space-y-1">
                <label className="text-white text-sm">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="pl-9 pr-9"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {isLogin && (
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center space-x-1 cursor-pointer">
                    <input type="checkbox" className="rounded border-white/50 text-blue-300 focus:ring-blue-200" />
                    <span className="text-white">Remember me</span>
                  </label>
                  <button type="button" className="text-blue-300 hover:text-blue-200 font-medium transition-colors">
                    Forgot password?
                  </button>
                </div>
              )}

              <Button
                type="submit"
                fullWidth
                size="md"
                className="mt-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold hover:from-blue-500 hover:to-cyan-400 transition-all"
              >
                {isLogin ? 'Sign In' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <p className="text-white text-sm">
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-blue-300 hover:text-blue-200 font-semibold transition-colors"
                >
                  {isLogin ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/20">
              <p className="text-center text-xs text-white mb-3">Or continue with</p>
              <div className="grid grid-cols-2 gap-3">
                {/* Google Button */}
                <button className="flex items-center justify-center px-3 py-2 border-2 border-white/20 rounded-xl hover:bg-white/10 transition-all">
                  <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span className="font-medium text-white text-sm">Google</span>
                </button>

                {/* Apple Login */}
                <button className="flex items-center justify-center px-3 py-2 border-2 border-white/20 rounded-xl hover:bg-white/10 transition-all">
                  <svg
                    className="w-4 h-4 mr-1 fill-white"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M16.365 1.43c0 1.14-.414 2.105-1.238 2.898-.992.95-2.184 1.26-3.425 1.18-.046-.205-.07-.43-.07-.667 0-1.03.408-2.02 1.175-2.802.808-.83 1.938-1.34 3.169-1.372.018.254.039.515.039.763zM20.61 16.68c-.478 1.14-.706 1.65-1.32 2.657-.857 1.385-2.067 3.106-3.577 3.12-1.338.013-1.732-.91-3.604-.898-1.871.012-2.315.918-3.652.905-1.51-.013-2.687-1.586-3.544-2.971-2.429-3.93-2.684-8.548-1.186-10.973 1.063-1.74 2.745-2.768 4.331-2.768 1.618 0 2.637.926 3.97.926 1.29 0 2.079-.93 3.956-.93 1.379 0 2.84.751 3.903 2.047-3.438 1.898-2.886 6.822.651 8.915z" />
                  </svg>
                  <span className="font-medium text-white text-sm">Apple</span>
                </button>
              </div>
            </div>

            <p className="text-center text-xs text-white mt-4">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div >
  );
};
