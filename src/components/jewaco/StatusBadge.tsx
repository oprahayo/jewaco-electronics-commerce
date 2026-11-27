interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  // Order statuses
  pending_payment: { label: 'Pending Payment', className: 'bg-yellow-100 text-yellow-700' },
  awaiting_confirmation: { label: 'Awaiting Confirmation', className: 'bg-blue-100 text-blue-700' },
  paid: { label: 'Paid', className: 'bg-green-100 text-green-700' },
  processing: { label: 'Processing', className: 'bg-purple-100 text-purple-700' },
  packed: { label: 'Packed', className: 'bg-indigo-100 text-indigo-700' },
  shipped: { label: 'Shipped', className: 'bg-cyan-100 text-cyan-700' },
  delivered: { label: 'Delivered', className: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-700' },
  refunded: { label: 'Refunded', className: 'bg-gray-100 text-gray-700' },
  // Offer statuses
  submitted: { label: 'Submitted', className: 'bg-blue-100 text-blue-700' },
  pending_review: { label: 'Under Review', className: 'bg-yellow-100 text-yellow-700' },
  countered: { label: 'Countered', className: 'bg-purple-100 text-purple-700' },
  accepted: { label: 'Accepted', className: 'bg-green-100 text-green-700' },
  rejected: { label: 'Rejected', className: 'bg-red-100 text-red-700' },
  expired: { label: 'Expired', className: 'bg-gray-100 text-gray-600' },
  // Stock
  in_stock: { label: 'In Stock', className: 'bg-green-100 text-green-700' },
  low_stock: { label: 'Low Stock', className: 'bg-amber-100 text-amber-700' },
  out_of_stock: { label: 'Out of Stock', className: 'bg-red-100 text-red-700' },
  // Product request
  received: { label: 'Received', className: 'bg-blue-100 text-blue-700' },
  under_review: { label: 'Under Review', className: 'bg-yellow-100 text-yellow-700' },
  sourced: { label: 'Sourced', className: 'bg-green-100 text-green-700' },
  declined: { label: 'Declined', className: 'bg-red-100 text-red-700' },
  converted: { label: 'Listed', className: 'bg-purple-100 text-purple-700' },
};

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = STATUS_MAP[status] ?? { label: status, className: 'bg-gray-100 text-gray-600' };
  return (
    <span className={`inline-flex items-center rounded-full font-semibold ${config.className} ${size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-[12px] px-3 py-1'}`}>
      {config.label}
    </span>
  );
}
