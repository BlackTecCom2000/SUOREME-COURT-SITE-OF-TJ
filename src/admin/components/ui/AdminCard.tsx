import React from 'react';

interface AdminCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  hoverEffect?: boolean;
  /** Root element tag — 'div' (admin default) or 'section' (portal landmark). */
  as?: 'div' | 'section';
}

/**
 * One surface for the whole admin: the same liquid material the public
 * portal runs on, reading the same theme tokens. There is deliberately no
 * `dark:` branch and no local hex — the store projects the scheme onto the
 * document, so this card follows it automatically.
 */
export const AdminCard: React.FC<AdminCardProps> = ({
  title,
  subtitle,
  headerAction,
  children,
  hoverEffect = false,
  as: Tag = 'div',
  className = '',
  ...props
}) => {
  return (
    <Tag
      className={`
        relative rounded-2xl p-5 sm:p-6
        text-left
        text-theme-text surface border border-theme-border
        ${hoverEffect ? 'card-interactive' : ''}
        ${className}
      `}
      {...props}
    >
      {(title || subtitle || headerAction) && (
        <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-theme-border">
          <div className="min-w-0">
            {typeof title === 'string' ? (
              <h3 className="font-serif font-bold text-lg text-theme-text tracking-wide">{title}</h3>
            ) : (
              title
            )}
            {subtitle && (
              <p className="font-mono text-xs text-theme-textSec mt-0.5 tracking-wide">{subtitle}</p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
};
