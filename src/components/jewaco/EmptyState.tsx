import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from "react-router";
interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
}
export default function EmptyState({
  icon,
  title,
  description,
  action
}: EmptyStateProps) {
  return <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {icon && <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4 text-4xl">
          {icon}
        </div>}
      <h3 className="text-[16px] font-bold text-foreground mb-1">{title}</h3>
      {description && <p className="text-[13px] text-muted-foreground mb-5 max-w-xs">{description}</p>}
      {action && (action.href ? <Link to={action.href}>
            <Button className="bg-primary hover:bg-orange-600 rounded-xl px-6 h-11 text-[14px] font-semibold">
              {action.label}
            </Button>
          </Link> : <Button onClick={action.onClick} className="bg-primary hover:bg-orange-600 rounded-xl px-6 h-11 text-[14px] font-semibold">
            {action.label}
          </Button>)}
    </div>;
}
