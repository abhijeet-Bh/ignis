import { 
  Heart, 
  Send, 
  PhoneCall, 
  Users, 
  Award, 
  XCircle, 
  CheckCircle2 
} from 'lucide-react';

const statusConfig = {
  'Wishlist': { color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20', icon: Heart },
  'Applied': { color: 'text-accent-blue', bg: 'bg-accent-blue/10', border: 'border-accent-blue/20', icon: Send },
  'Screening': { color: 'text-accent-purple', bg: 'bg-accent-purple/10', border: 'border-accent-purple/20', icon: PhoneCall },
  'Interview': { color: 'text-accent-amber', bg: 'bg-accent-amber/10', border: 'border-accent-amber/20', icon: Users },
  'Offer': { color: 'text-accent-emerald', bg: 'bg-accent-emerald/10', border: 'border-accent-emerald/20', icon: Award },
  'Rejected': { color: 'text-accent-rose', bg: 'bg-accent-rose/10', border: 'border-accent-rose/20', icon: XCircle },
  'Accepted': { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: CheckCircle2 },
};

export default function StatusBadge({ status, className = '' }) {
  const config = statusConfig[status] || statusConfig['Wishlist'];
  const Icon = config.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${config.bg} ${config.color} ${config.border} ${className}`}>
      <Icon size={12} />
      <span>{status}</span>
    </div>
  );
}
