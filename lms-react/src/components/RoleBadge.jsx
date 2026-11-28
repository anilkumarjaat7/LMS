import { Shield, GraduationCap, User } from 'lucide-react';

const ROLE_STYLES = {
  ADMIN: {
    bg: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: Shield,
    label: 'ADMIN',
  },
  TEACHER: {
    bg: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: GraduationCap,
    label: 'TEACHER',
  },
  USER: {
    bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: User,
    label: 'USER',
  },
};

export default function RoleBadge({ role = 'USER', size = 'sm' }) {
  const normalized = String(role || 'USER').toUpperCase();
  const config = ROLE_STYLES[normalized] || ROLE_STYLES.USER;
  const Icon = config.icon;

  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-xs gap-1.5'
      : 'px-2.5 py-0.5 text-[11px] gap-1';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border ${config.bg} ${sizeClasses}`}
    >
      <Icon className={size === 'md' ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
      {config.label}
    </span>
  );
}
