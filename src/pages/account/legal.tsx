import { Link } from "react-router";
import { ArrowLeft, FileText, Shield, HelpCircle, ChevronRight } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
const LINKS = [{
  icon: Shield,
  label: 'Privacy Policy',
  desc: 'How we collect, use, and protect your data',
  href: '/privacy',
  color: 'text-blue-500',
  bg: 'bg-blue-50'
}, {
  icon: FileText,
  label: 'Terms of Service',
  desc: 'Rules and conditions for using Jewaco',
  href: '/terms',
  color: 'text-purple-500',
  bg: 'bg-purple-50'
}, {
  icon: HelpCircle,
  label: 'FAQs',
  desc: 'Answers to common questions',
  href: '/faq',
  color: 'text-cyan-500',
  bg: 'bg-cyan-50'
}];
export default function LegalPage() {
  return <>
      <title>Legal & Policies — Jewaco Electronics</title>
      <div className="app-shell pb-safe">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-14 flex items-center px-4 md:h-16 md:px-8">
          <Link to="/account" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-gray-500" />
            <h1 className="text-[16px] font-bold">Legal & Policies</h1>
          </div>
        </header>

        <div className="px-4 py-6 md:px-8 md:py-8 max-w-xl space-y-3">
          {LINKS.map(link => <Link key={link.href} to={link.href} className="flex items-center gap-4 bg-white rounded-2xl border border-gray-200 p-4 hover:shadow-sm transition-shadow">
              <div className={`w-10 h-10 rounded-xl ${link.bg} flex items-center justify-center shrink-0`}>
                <link.icon size={18} className={link.color} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-bold text-foreground">{link.label}</p>
                <p className="text-[12px] text-muted-foreground mt-0.5">{link.desc}</p>
              </div>
              <ChevronRight size={16} className="text-muted-foreground shrink-0" />
            </Link>)}
        </div>

        <BottomNav />
      </div>
    </>;
}
