export interface StatusBadgeProps {
  isOnline: boolean;
  showLabel?: boolean;
}

export function StatusBadge({ isOnline, showLabel = false }: StatusBadgeProps) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className="w-2 h-2 rounded-full"
        style={{
          backgroundColor: isOnline ? 'var(--color-accent-green)' : 'var(--color-text-muted)'
        }}
      />
      {showLabel && (
        <span
          className="text-xs"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {isOnline ? 'Online' : 'Offline'}
        </span>
      )}
    </div>
  );
}
