import type { ReactNode } from 'react';

export interface ListCardProps {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  onClick?: () => void;
  children?: ReactNode;
  icon?: string; // SVG string
  iconSize?: number;
}

export function ListCard({ title, subtitle, badge, onClick, children, icon, iconSize = 24 }: ListCardProps) {
  return (
    <div
      className={`py-3 border-b transition-colors ${onClick ? 'cursor-pointer hover:bg-[var(--color-bg-secondary)]' : ''}`}
      style={{ borderColor: 'var(--color-border)' }}
      onClick={onClick}
    >
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center flex-1 min-w-0">
          {icon && (
            <div
              className="flex-shrink-0 mr-3 text-[var(--color-text-secondary)]"
              style={{ width: iconSize, height: iconSize }}
              dangerouslySetInnerHTML={{ __html: icon }}
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-[15px] leading-tight truncate" style={{ color: 'var(--color-text-primary)' }}>
              {title}
            </div>
            {subtitle && (
              <div className="text-[13px] mt-0.5 truncate" style={{ color: 'var(--color-text-muted)' }}>
                {subtitle}
              </div>
            )}
          </div>
        </div>
        {badge && <div className="ml-2 flex-shrink-0">{badge}</div>}
      </div>
      {children && (
        <div 
          className="mt-1.5 px-1" 
          style={{ paddingLeft: icon ? `calc(${iconSize}px + 0.75rem)` : '0.25rem' }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
