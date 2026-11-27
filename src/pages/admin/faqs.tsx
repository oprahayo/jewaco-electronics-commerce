import { Link } from "react-router";
import { HelpCircle, ExternalLink } from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';
export default function AdminFAQsPage() {
  return <>
      <title>FAQs — Jewaco Admin</title>
      <AdminLayout title="FAQs" subtitle="Customer-facing FAQ management">
        <div className="px-4 py-6 md:px-6 max-w-xl space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle size={18} className="text-cyan-500" />
              <p className="text-[14px] font-bold">Customer-facing FAQs</p>
            </div>
            <p className="text-[13px] text-muted-foreground mb-4">
              The public FAQ page is available at <code className="bg-gray-100 px-1.5 py-0.5 rounded text-[12px]">/faq</code>. Edit the content directly in the source code at <code className="bg-gray-100 px-1.5 py-0.5 rounded text-[12px]">src/pages/faq.tsx</code>.
            </p>
            <Link to="/faq" target="_blank" className="inline-flex items-center gap-2 text-[13px] font-semibold text-primary bg-primary/10 px-4 py-2 rounded-xl hover:bg-primary/20 transition-colors">
              <ExternalLink size={14} />
              View Public FAQ Page
            </Link>
          </div>
        </div>
      </AdminLayout>
    </>;
}
