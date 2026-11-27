import { Link } from "react-router";
import { MessageSquare, ExternalLink } from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';
export default function AdminSupportPage() {
  return <>
      <title>Support Channels — Jewaco Admin</title>
      <AdminLayout title="Support Channels" subtitle="Manage customer support contact details">
        <div className="px-4 py-6 md:px-6 max-w-xl space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare size={18} className="text-green-500" />
              <p className="text-[14px] font-bold">Configure Support Channels</p>
            </div>
            <p className="text-[13px] text-muted-foreground mb-4">
              Support contact details (WhatsApp, phone, email) are managed from the Settings page.
            </p>
            <Link to="/admin/settings" className="inline-flex items-center gap-2 text-[13px] font-semibold text-primary bg-primary/10 px-4 py-2 rounded-xl hover:bg-primary/20 transition-colors">
              <ExternalLink size={14} />
              Go to Settings
            </Link>
          </div>
        </div>
      </AdminLayout>
    </>;
}
