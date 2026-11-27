import { useState } from 'react';
import { Link } from "react-router";
import { ArrowLeft, Gift, Copy, Check, Share2, Users, Trophy } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import { useSession } from '@/lib/auth/auth-client';
export default function ReferralPage() {
  const {
    data: session
  } = useSession();
  const [copied, setCopied] = useState(false);

  // Generate a deterministic referral code from user ID
  const userId = session?.user?.id ?? '';
  const referralCode = userId ? 'JW-' + userId.slice(0, 6).toUpperCase() : 'JW-XXXXXX';
  const referralLink = `${window.location.origin}/?ref=${referralCode}`;
  function copyLink() {
    navigator.clipboard.writeText(referralLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  function shareLink() {
    if (navigator.share) {
      navigator.share({
        title: 'Shop on Jewaco Electronics',
        text: `Use my referral link to shop on Jewaco Electronics and get a discount on your first order!`,
        url: referralLink
      });
    } else {
      copyLink();
    }
  }
  const HOW_IT_WORKS = [{
    icon: Share2,
    title: 'Share your link',
    desc: 'Send your unique referral link to friends and family.'
  }, {
    icon: Users,
    title: 'They sign up',
    desc: 'Your friend creates an account using your link.'
  }, {
    icon: Trophy,
    title: 'Both earn',
    desc: 'You earn ₦500 credit and they get ₦500 off their first order.'
  }];
  return <>
      <title>Referral Programme — Jewaco Electronics</title>
      <div className="app-shell pb-safe">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-14 flex items-center px-4 md:h-16 md:px-8">
          <Link to="/account" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-2">
            <Gift size={18} className="text-pink-500" />
            <h1 className="text-[16px] font-bold">Referral Programme</h1>
          </div>
        </header>

        <div className="px-4 py-6 md:px-8 md:py-8 max-w-xl space-y-5">

          {/* Hero card */}
          <div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl p-6 text-white text-center">
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <Gift size={28} className="text-white" />
            </div>
            <h2 className="text-[20px] font-black mb-1">Refer & Earn</h2>
            <p className="text-[13px] text-white/80">
              Invite friends to Jewaco. You both get <strong className="text-white">₦500</strong> credit.
            </p>
          </div>

          {/* Referral code card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <p className="text-[12px] text-muted-foreground mb-2 font-medium">Your referral code</p>
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
              <span className="flex-1 text-[18px] font-black text-primary tracking-widest">{referralCode}</span>
              <button onClick={copyLink} className="flex items-center gap-1.5 text-[12px] font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors">
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <p className="text-[12px] text-muted-foreground mt-3 mb-2 font-medium">Your referral link</p>
            <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2.5 border border-gray-200">
              <span className="flex-1 text-[11px] text-muted-foreground truncate font-mono">{referralLink}</span>
            </div>

            <div className="flex gap-2 mt-4">
              <button onClick={copyLink} className="flex-1 flex items-center justify-center gap-2 h-11 bg-primary text-white text-[13px] font-bold rounded-xl hover:bg-blue-700 transition-colors">
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
              <button onClick={shareLink} className="flex-1 flex items-center justify-center gap-2 h-11 bg-gray-100 text-foreground text-[13px] font-bold rounded-xl hover:bg-gray-200 transition-colors">
                <Share2 size={16} />
                Share
              </button>
            </div>
          </div>

          {/* How it works */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
              <h3 className="text-[13px] font-bold">How it works</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {HOW_IT_WORKS.map((step, i) => <div key={i} className="flex items-start gap-4 px-4 py-4">
                  <div className="w-9 h-9 rounded-xl bg-pink-50 flex items-center justify-center shrink-0">
                    <step.icon size={16} className="text-pink-500" />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-foreground">{step.title}</p>
                    <p className="text-[12px] text-muted-foreground mt-0.5">{step.desc}</p>
                  </div>
                </div>)}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl border border-gray-200 p-4 text-center">
              <p className="text-[24px] font-black text-pink-500">0</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Friends Referred</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-4 text-center">
              <p className="text-[24px] font-black text-green-600">₦0</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Credits Earned</p>
            </div>
          </div>

          {/* T&C note */}
          <p className="text-[11px] text-muted-foreground text-center px-4">
            Credits are applied to your wallet after your referred friend completes their first order. See{' '}
            <Link to="/terms" className="text-primary font-medium">Terms of Service</Link> for full details.
          </p>

        </div>

        <BottomNav />
      </div>
    </>;
}
