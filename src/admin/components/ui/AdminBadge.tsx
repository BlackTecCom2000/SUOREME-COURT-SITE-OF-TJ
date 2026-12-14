import React from 'react';

export type AdminBadgeVariant = 'draft' | 'pending' | 'pending_review' | 'approved' | 'rejected' | 'published' | 'scheduled' | 'archived' | 'new' | 'active' | 'inactive' | 'error' | 'role';

interface AdminBadgeProps {
  variant?: AdminBadgeVariant;
  label?: string;
  children?: React.ReactNode;
  size?: 'sm' | 'md';
}

export const AdminBadge: React.FC<AdminBadgeProps> = ({
  variant = 'draft',
  label,
  children,
  size = 'sm',
}) => {
  const content = label || children;

  const variantStyles = {
    // Neutral states read as text, not as a signal.
    draft: 'bg-theme-bg text-theme-textSec border-theme-border',
    archived: 'bg-theme-bg text-theme-textMuted border-theme-border',
    // Gold means "the court has work to do" — brand, not a status colour.
    pending: 'bg-theme-gold/15 text-theme-goldText border-theme-gold/30',
    pending_review: 'bg-theme-gold/15 text-theme-goldText border-theme-gold/30',
    role: 'bg-theme-gold/10 text-theme-goldText border-theme-gold/30 font-serif',
    // The four meanings. One set of tokens, both themes.
    approved: 'bg-status-success/15 text-status-success border-status-success/30',
    published: 'bg-status-success/15 text-status-success border-status-success/30',
    active: 'bg-status-success/15 text-status-success border-status-success/30',
    scheduled: 'bg-status-info/15 text-status-info border-status-info/30',
    new: 'bg-status-info/20 text-status-info border-status-info/40',
    rejected: 'bg-status-danger/15 text-status-danger border-status-danger/30',
    inactive: 'bg-status-danger/15 text-status-danger border-status-danger/30',
    error: 'bg-status-danger/20 text-status-danger border-status-danger/40',
  }[variant];

  const sizeStyles = {
    sm: 'text-2xs px-2 py-0.5 font-mono uppercase tracking-wider',
    md: 'text-xs px-2.5 py-1 font-mono uppercase tracking-wider',
  }[size];

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded-full border font-semibold select-none
        ${variantStyles}
        ${sizeStyles}
      `}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {content}
    </span>
  );
};
