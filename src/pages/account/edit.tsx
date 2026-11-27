import { useState } from 'react';
import { Link } from "react-router";
import { ArrowLeft, User, Save, Loader2 } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import { useSession } from '@/lib/auth/auth-client';
export default function EditProfilePage() {
  const {
    data: session
  } = useSession();
  const [name, setName] = useState(session?.user?.name ?? '');
  const [email, setEmail] = useState(session?.user?.email ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    // Placeholder — BetterAuth profile update would go here
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }
  return <>
      <title>Edit Profile — Jewaco Electronics</title>
      <div className="app-shell pb-safe">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-14 flex items-center px-4 md:h-16 md:px-8">
          <Link to="/account" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-2">
            <User size={18} className="text-primary" />
            <h1 className="text-[16px] font-bold">Edit Profile</h1>
          </div>
        </header>

        <div className="px-4 py-6 md:px-8 max-w-xl">
          <form onSubmit={handleSave} className="space-y-4">
            {/* Avatar */}
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-white text-[24px] font-black">
                {name.slice(0, 2).toUpperCase() || 'JW'}
              </div>
              <p className="text-[12px] text-muted-foreground">Profile photo update coming soon</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-4 border-b border-gray-100">
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Full Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full text-[14px] font-medium text-foreground bg-transparent outline-none" placeholder="Your full name" />
              </div>
              <div className="px-4 py-4">
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full text-[14px] font-medium text-foreground bg-transparent outline-none" placeholder="your@email.com" />
              </div>
            </div>

            <button type="submit" disabled={saving} className="w-full h-12 bg-primary text-white text-[14px] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors disabled:opacity-60">
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              {saved ? 'Saved!' : saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>

        <BottomNav />
      </div>
    </>;
}
