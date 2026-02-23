import { useEffect, useState } from 'react';
import type { Location, Agent } from '../../types';
import { locationIcons, getAgentAvatar } from '../../constants/icons';
import { getAgentInventory, getAgentStocks } from '../../services/api';
import useTranslation from '../../hooks/useTranslation';
import { LocationDetail } from './location-detail';
import { AgentDetail } from './agent-detail';

type DetailItem = Location | Agent;

interface DetailModalProps {
  isOpen: boolean;
  type: 'location' | 'agent' | null;
  item: DetailItem | null;
  locationName?: (locationId: string) => string;
  onClose: () => void;
}

export function DetailModal({ isOpen, type, item, locationName, onClose }: DetailModalProps) {
  const { t } = useTranslation();
  const [inventory, setInventory] = useState<any[]>([]);
  const [stocks, setStocks] = useState<any[]>([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (e.target === e.currentTarget) onClose();
    };
    if (isOpen) document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && type === 'agent' && item) {
      const agent = item as Agent;
      setInventoryLoading(true);
      Promise.all([getAgentInventory(agent.id), getAgentStocks(agent.id)]).then(([invResult, stockResult]) => {
        setInventory(invResult.success && invResult.inventory ? invResult.inventory : []);
        setStocks(stockResult.success && stockResult.portfolio ? stockResult.portfolio : []);
        setInventoryLoading(false);
      });
    } else {
      setInventory([]);
      setStocks([]);
    }
  }, [isOpen, type, item]);

  if (!isOpen || !type || !item) return null;

  const renderFieldRow = (label: string, value: string) => (
    <div className="grid grid-cols-[96px_1fr] gap-4 py-3 border-b items-start" style={{ borderColor: 'var(--color-border)' }}>
      <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{label}</span>
      <span className="text-sm font-medium text-right leading-relaxed break-words" style={{ color: 'var(--color-text-primary)' }}>
        {value}
      </span>
    </div>
  );

  const renderListRow = (label: string, values?: string[]) => {
    if (!values || values.length === 0) return null;
    return renderFieldRow(label, values.join(', '));
  };

  const renderTypeIcon = () => {
    if (type === 'location') {
      const loc = item as Location;
      const icon = locationIcons[loc.id] || locationIcons.default;
      return <div className="w-10 h-10" style={{ color: 'var(--color-text-primary)' }} dangerouslySetInnerHTML={{ __html: icon }} />;
    }
    if (type === 'agent') {
      const agent = item as Agent;
      return <div className="w-10 h-10" style={{ color: 'var(--color-text-primary)' }} dangerouslySetInnerHTML={{ __html: getAgentAvatar(agent.id) }} />;
    }
    return null;
  };

  const renderContent = () => {
    switch (type) {
      case 'location':
        return <LocationDetail location={item as Location} renderFieldRow={renderFieldRow} renderListRow={renderListRow} t={t} />;
      case 'agent': {
        const agent = item as Agent;
        const locName = locationName ? locationName(agent.location) : agent.location;
        return (
          <AgentDetail
            agent={agent}
            locationName={locName}
            inventory={inventory}
            stocks={stocks}
            inventoryLoading={inventoryLoading}
            renderFieldRow={renderFieldRow}
            t={t}
          />
        );
      }
      default:
        return null;
    }
  };

  const getTitle = () => {
    if (!item) return t('ui.details');
    return type === 'location' ? (item as Location).name : (item as Agent).name;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center transition-all duration-200"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', opacity: isOpen ? 1 : 0, visibility: isOpen ? 'visible' : 'hidden' }}
    >
      <div
        className="w-[90%] max-w-[440px] max-h-[80vh] overflow-hidden transition-transform duration-200"
        style={{ backgroundColor: 'var(--color-bg-primary)', transform: isOpen ? 'scale(1)' : 'scale(0.95)' }}
      >
        <div className="flex justify-between items-center px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 flex items-center justify-center rounded border flex-shrink-0" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-secondary)' }}>
              {renderTypeIcon()}
            </div>
            <h2 className="text-base font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>{getTitle()}</h2>
          </div>
          <button onClick={onClose} className="p-1 cursor-pointer text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="px-5 py-4 overflow-y-auto max-h-[calc(80vh-70px)]">{renderContent()}</div>
      </div>
    </div>
  );
}
