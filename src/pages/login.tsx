import { useState, FormEvent } from 'react';
import { Link, useNavigate, useLocation } from "react-router";
import { Eye, EyeOff, Mail, Lock, AlertCircle, ExternalLink } from 'lucide-react';
import { signIn, useSession } from '@/lib/auth/auth-client';
import { Navigate } from "react-router";
import Logo from '@/components/jewaco/Logo';
export default function LoginPage() {
  const {
    data: session,
    isPending
  } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as {
    from?: string;
  })?.from || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Already logged in → redirect
  if (!isPending && session) {
    return <Navigate to={from} replace />;
  }
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await signIn.email({
        email,
        password
      });
      if (result.error) {
        setError(result.error.message || 'Invalid email or password');
        return;
      }
      navigate(from, {
        replace: true
      });
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }
  return <>
      <title>Sign In — Jewaco Electronics</title>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px]">

          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <Link to="/" className="flex items-center mb-4">
              <Logo height={56} maxWidth={200} />
            </Link>
            <h1 className="text-[22px] font-black text-foreground">Welcome back</h1>
            <p className="text-[14px] text-muted-foreground mt-1">Sign in to your account</p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-xl border border-border p-8">

            {/* Error */}
            {error && <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-5">
                <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-[13px] text-red-700 font-medium">{error}</p>
              </div>}

            <form onSubmit={handleSubmit} className="space-y-4">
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
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="block text-[13px] font-semibold text-foreground">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-[12px] text-primary font-semibold hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required disabled={loading} placeholder="••••••••" className="w-full pl-10 pr-11 h-12 rounded-xl border border-border bg-muted/40 text-[14px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all disabled:opacity-60" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading} className="w-full h-13 bg-primary hover:bg-blue-700 text-white font-black text-[15px] rounded-2xl transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2" style={{
              height: 52
            }}>
                {loading ? <>
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </> : 'Sign In'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-white text-[12px] text-muted-foreground">New to Jewaco?</span>
              </div>
            </div>

            <Link to="/signup" className="block w-full h-12 border-2 border-primary text-primary font-bold text-[14px] rounded-2xl hover:bg-blue-50 transition-colors flex items-center justify-center">
              Create an account
            </Link>
          </div>

          <p className="text-center text-[12px] text-muted-foreground mt-6">
            By signing in, you agree to our{' '}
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
