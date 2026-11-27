/**
 * AuthPromptModal
 * Shown when an unauthenticated user tries to perform an action that requires login.
 * Offers Login and Create Account buttons, then redirects back after auth.
 */
import { X, LogIn, UserPlus, Tag } from 'lucide-react';
import { useNavigate } from "react-router";
import { Button } from '@/components/ui/button';
import Logo from '@/components/jewaco/Logo';
interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** What the user was trying to do — shown in the message */
  action?: string;
  /** Path to return to after login/signup */
  returnTo?: string;
}
export default function AuthPromptModal({
  isOpen,
  onClose,
  action = 'place an offer',
  returnTo
}: AuthPromptModalProps) {
  const navigate = useNavigate();
  if (!isOpen) return null;
  const from = returnTo ?? window.location.pathname;
  const goLogin = () => {
    onClose();
    navigate('/login', {
      state: {
        from
      }
    });
  };
  const goSignup = () => {
    onClose();
    navigate('/signup', {
      state: {
        from
      }
    });
  };
  return <div className="fixed inset-0 z-[110] flex items-end justify-center">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div className="relative w-full max-w-[480px] bg-white rounded-t-3xl shadow-2xl slide-up">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
          <X size={18} className="text-gray-500" />
        </button>

        <div className="px-6 pb-8 pt-4 space-y-5">
          {/* Icon + heading */}
          <div className="flex flex-col items-center text-center gap-3 pt-2">
            <div className="relative">
              <Logo height={56} maxWidth={160} alt="Jewaco" />
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center">
                <Tag size={10} className="text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-[20px] font-black text-foreground mb-1">Sign in to continue</h2>
              <p className="text-[13px] text-muted-foreground leading-relaxed max-w-[260px]">
                You need an account to {action}. It only takes a minute to get started.
              </p>
            </div>
          </div>

          {/* Benefits */}
          <div className="bg-blue-50 rounded-2xl p-4 space-y-2">
            {['Negotiate prices on any product', 'Track your offers and orders', 'Save items to your wishlist', 'Faster checkout every time'].map(benefit => <div key={benefit} className="flex items-center gap-2.5">
                <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center shrink-0">
                  <span className="text-white text-[9px] font-bold">✓</span>
                </div>
                <span className="text-[12px] text-foreground font-medium">{benefit}</span>
              </div>)}
          </div>

          {/* CTA buttons */}
          <div className="space-y-2.5">
            <Button onClick={goLogin} className="w-full h-13 rounded-2xl text-[15px] font-black bg-primary hover:bg-blue-700 shadow-md" style={{
            height: 52
          }}>
              <LogIn size={18} className="mr-2" />
              Sign In to My Account
            </Button>
            <Button onClick={goSignup} variant="outline" className="w-full h-13 rounded-2xl text-[15px] font-bold border-2 border-primary text-primary hover:bg-blue-50" style={{
            height: 52
          }}>
              <UserPlus size={18} className="mr-2" />
              Create Free Account
            </Button>
          </div>

          <p className="text-center text-[11px] text-muted-foreground">
            By continuing, you agree to our{' '}
            <a href="/terms" className="text-primary underline">Terms</a>
            {' '}and{' '}
            <a href="/privacy" className="text-primary underline">Privacy Policy</a>
          </p>
        </div>

        {/* Safe area */}
        <div style={{
        height: 'env(safe-area-inset-bottom, 8px)'
      }} />
      </div>
    </div>;
}
