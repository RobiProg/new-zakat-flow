import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowRight } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    setLoading(true);
    try {
      const user = await register(formData.name, formData.email, formData.password);
      if (user && user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-snow-canvas px-4 font-sans py-16">
      
      <Card className="w-full max-w-[420px] border-stone-divider shadow-xl rounded-2xl bg-white overflow-hidden">
        <CardHeader className="pt-8 pb-6 px-8 text-center bg-gradient-to-b from-lavender-wash/40 to-transparent">
          <div className="w-10 h-10 rounded-xl bg-royal-signal flex items-center justify-center text-white font-semibold text-xl mx-auto mb-4 select-none">
            r
          </div>
          <CardTitle className="text-[22px] font-semibold text-midnight-ink leading-tight">Create your account</CardTitle>
          <CardDescription className="text-slate-caption text-[14px] mt-1">
            Purify your wealth with secure obligation logs
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="px-8 py-2 flex flex-col gap-4">
            
            {error && (
              <div className="bg-coral-lost/10 border border-coral-lost/25 text-coral-lost text-[13px] rounded-xl p-3 flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-caption font-medium">Your Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Abdur Rahman"
                value={formData.name}
                onChange={handleChange}
                className="rounded-xl border-stone-divider"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-caption font-medium">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@company.com"
                value={formData.email}
                onChange={handleChange}
                className="rounded-xl border-stone-divider"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-caption font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                value={formData.password}
                onChange={handleChange}
                className="rounded-xl border-stone-divider"
                required
              />
            </div>

          </CardContent>

          <CardFooter className="flex flex-col gap-4 px-8 pb-8 pt-6">
            <Button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white font-medium text-[15px] py-3.5 h-auto border border-royal-signal gap-2"
            >
              {loading ? 'Creating account...' : 'Get started free'} <ArrowRight className="w-4 h-4" />
            </Button>
            
            <p className="text-center text-[13px] text-ash-helper mt-2">
              Already have an account?{' '}
              <Link to="/login" className="text-royal-signal hover:underline font-medium">
                Log in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>

    </div>
  );
};

export default Register;
