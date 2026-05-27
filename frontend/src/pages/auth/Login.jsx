import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardFooter, CardHeader } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { Lock, Mail } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const auth = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try { 
      const res = await axios.post(
        `${BASE_URL}/auth/login`,
        { email, password },
        { withCredentials: true }
      );

      const { id, accessToken, firstName, email: userEmail, roles } = res.data;


      // ✅ Save ALL roles in context — not just one
      auth.login(accessToken, {
        id,
        firstName,
        email: userEmail,
        roles   // ["ADMIN", "VENDOR"] — full array kept
      });

      // Priority-based navigation (uses local roleList, not stored role)
      if (roles.includes('ADMIN'))       navigate('/admin/dashboard');
      else if (roles.includes('VENDOR')) navigate('/vendor/dashboard');
      else                                  navigate('/');

    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 bg-muted/30">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back</h1>
          <p className="text-muted-foreground">Sign in to your account</p>
        </div>

        <Card className="border-0 shadow-xl shadow-primary/5">
          <CardHeader>
            <div className="flex gap-4 p-1 bg-secondary rounded-lg mb-4">
              <button className="flex-1 py-1.5 text-sm font-medium bg-background shadow rounded-md">User</button>
              <button className="flex-1 py-1.5 text-sm font-medium text-muted-foreground hover:bg-background/50 rounded-md transition-colors">Vendor</button>
              <button className="flex-1 py-1.5 text-sm font-medium text-muted-foreground hover:bg-background/50 rounded-md transition-colors">Admin</button>
            </div>
            {error && <div className="p-3 mb-4 text-sm text-red-500 bg-red-50 rounded-md border border-red-100">{error}</div>}
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="john@example.com"
                    className="pl-10"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    className="pl-10"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button type="submit" variant="gradient" className="w-full mt-6 h-12 text-base" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </CardContent>
          </form>
          <CardFooter className="flex justify-center border-t p-6 mt-2">
            <p className="text-sm text-muted-foreground">
              Don't have an account? <Link to="/register" className="text-primary font-medium hover:underline">Sign up</Link>
            </p>
          </CardFooter>
        </Card>

      </div>
    </div>
  );
};

export default Login;
