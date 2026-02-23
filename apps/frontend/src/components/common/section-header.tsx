export interface SectionHeaderProps {
  title: string;
  count?: number;
}

export function SectionHeader({ title, count }: SectionHeaderProps) {
  return (
    <h3 className="text-[1.1rem] font-bold pb-3 border-b mb-1" style={{ color: 'var(--color-text-primary)', borderColor: 'var(--color-border)' }}>
      {title}
      {count !== undefined && (
        <span className="ml-1.5 text-sm font-normal" style={{ color: 'var(--color-text-muted)' }}>
          ({count})
        </span>
      )}
    </h3>
  );
}
