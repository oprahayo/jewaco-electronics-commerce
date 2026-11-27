import { useState, FormEvent } from 'react';
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import { signUp, useSession } from '@/lib/auth/auth-client';
import { Navigate } from "react-router";
import Logo from '@/components/jewaco/Logo';
function PasswordStrength({
  password
}: {
  password: string;
}) {
  const checks = [{
    label: 'At least 8 characters',
    ok: password.length >= 8
  }, {
    label: 'One uppercase letter',
    ok: /[A-Z]/.test(password)
  }, {
    label: 'One number',
    ok: /[0-9]/.test(password)
  }, {
    label: 'One special character',
    ok: /[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/`~]/.test(password)
  }];
  const passed = checks.filter(c => c.ok).length;
  const strength = passed === 0 ? 0 : passed <= 2 ? 1 : passed === 3 ? 2 : 3;
  const colors = ['bg-gray-200', 'bg-red-400', 'bg-amber-400', 'bg-green-500'];
  const labels = ['', 'Weak', 'Fair', 'Strong'];
  if (!password) return null;
  return <div className="mt-2 space-y-2">
      <div className="flex gap-1">
        {[1, 2, 3].map(i => <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= strength ? colors[strength] : 'bg-gray-200'}`} />)}
        <span className={`text-[11px] font-semibold ml-1 ${strength === 3 ? 'text-green-600' : strength === 2 ? 'text-amber-600' : 'text-red-500'}`}>
          {labels[strength]}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1">
        {checks.map(c => <div key={c.label} className={`flex items-center gap-1 text-[11px] ${c.ok ? 'text-green-600' : 'text-muted-foreground'}`}>
            <CheckCircle2 size={11} className={c.ok ? 'text-green-500' : 'text-gray-300'} />
            {c.label}
          </div>)}
      </div>
    </div>;
}
export default function SignupPage() {
  const {
    data: session,
    isPending
  } = useSession();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  if (!isPending && session) {
    return <Navigate to="/" replace />;
  }
  function validatePassword(pwd: string): string | null {
    if (pwd.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(pwd)) return 'Password must contain at least one uppercase letter';
    if (!/[0-9]/.test(pwd)) return 'Password must contain at least one number';
    if (!/[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/`~]/.test(pwd)) return 'Password must contain at least one special character';
    return null;
  }
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const pwdError = validatePassword(password);
    if (pwdError) {
      setError(pwdError);
      return;
    }
    setLoading(true);
    try {
      const result = await signUp.email({
        email,
        password,
        name: name.trim() || email.split('@')[0]
      });
      if (result.error) {
        setError(result.error.message || 'Could not create account');
        return;
      }
      navigate('/', {
        replace: true
      });
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }
  return <>
      <title>Create Account — Jewaco Electronics</title>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px]">

          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <Link to="/" className="flex items-center mb-4">
              <Logo height={56} maxWidth={200} />
            </Link>
            <h1 className="text-[22px] font-black text-foreground">Create your account</h1>
            <p className="text-[14px] text-muted-foreground mt-1">Join thousands of happy customers</p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-xl border border-border p-8">

            {error && <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-5">
                <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-[13px] text-red-700 font-medium">{error}</p>
              </div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-[13px] font-semibold text-foreground mb-1.5">
                  Full name
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input id="name" type="text" value={name} onChange={e => setName(e.target.value)} disabled={loading} placeholder="Adebayo Okonkwo" className="w-full pl-10 pr-4 h-12 rounded-xl border border-border bg-muted/40 text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all disabled:opacity-60" />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-[13px] font-semibold text-foreground mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required disabled={loading} placeholder="you@example.com" className="w-full pl-10 pr-4 h-12 rounded-xl border border-border bg-muted/40 text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all disabled:opacity-60" />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-[13px] font-semibold text-foreground mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required disabled={loading} placeholder="Create a strong password" className="w-full pl-10 pr-11 h-12 rounded-xl border border-border bg-muted/40 text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all disabled:opacity-60" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <PasswordStrength password={password} />
              </div>

              <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-blue-700 text-white font-black text-[15px] rounded-2xl transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2" style={{
              height: 52
            }}>
                {loading ? <>
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </> : 'Create Account'}
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-white text-[12px] text-muted-foreground">Already have an account?</span>
              </div>
            </div>

            <Link to="/login" className="block w-full h-12 border-2 border-primary text-primary font-bold text-[14px] rounded-2xl hover:bg-blue-50 transition-colors flex items-center justify-center">
              Sign in instead
            </Link>
          </div>

          <p className="text-center text-[12px] text-muted-foreground mt-6">
            By creating an account, you agree to our{' '}
            <Link to="/account/legal" className="text-primary hover:underline">Terms & Privacy Policy</Link>
          </p>

          {/* Developer Credit */}
          <div className="mt-8 pt-6 border-t border-border/50 text-center">
            <a href="https://share.google/oPD6z15a6Gyjvc3pU" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-primary transition-colors group">
              <span>Developed by</span>
              <span className="font-bold text-primary">iWORKS GLOBAL</span>
              <ExternalLink size={10} className="opacity-50 group-hover:opacity-100 transition-opacity" />
            </a>
          </div>
        </div>
      </div>
    </>;
}
