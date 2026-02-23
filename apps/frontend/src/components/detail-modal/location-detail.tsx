import type { Location } from '../../types';

interface LocationDetailProps {
  location: Location;
  renderFieldRow: (label: string, value: string) => JSX.Element;
  renderListRow: (label: string, values?: string[]) => JSX.Element | null;
  t: (key: string) => string;
}

export function LocationDetail({ location, renderFieldRow, renderListRow, t }: LocationDetailProps) {
  return (
    <>
      {renderFieldRow(t('ui.type'), location.type)}
      {renderFieldRow(t('ui.description'), location.description || '-')}
      {location.openHours && (
        renderFieldRow(t('ui.hours'), `${location.openHours.start}:00 - ${location.openHours.end}:00`)
      )}
      {location.services && location.services.length > 0 && (
        renderFieldRow(t('ui.services'), location.services.join(', '))
      )}
      {renderListRow(t('ui.vibe'), location.vibeTags)}
      {renderListRow(t('world.visitors'), location.typicalVisitors)}
      {renderListRow(t('ui.highlights'), location.highlights)}
    </>
  );
}
