import type { Agent } from '../../types';
import type { AgentInventoryItem, AgentStockHolding } from '../../services/api';

interface AgentDetailProps {
  agent: Agent;
  locationName: string;
  inventory: AgentInventoryItem[];
  stocks: AgentStockHolding[];
  inventoryLoading: boolean;
  renderFieldRow: (label: string, value: string) => JSX.Element;
  t: (key: string) => string;
}

export function AgentDetail({
  agent,
  locationName,
  inventory,
  stocks,
  inventoryLoading,
  renderFieldRow,
  t,
}: AgentDetailProps) {
  return (
    <>
      {renderFieldRow(t('ui.id'), agent.id)}
      {renderFieldRow(t('agent.location'), locationName)}
      {renderFieldRow(t('ui.gold'), String(agent.balance || 0))}

      <div className="py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{t('economy.stocks')}</span>
      </div>

      {inventoryLoading ? (
        <div className="py-4 text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {t('common.loading')}
        </div>
      ) : stocks.length === 0 ? (
        <div className="py-4 text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {t('ui.noStocks')}
        </div>
      ) : (
        <div className="py-2 space-y-2">
          {stocks.map((stock) => {
            const pl = stock.profitLoss ?? 0;
            const plPct = stock.profitLossPercent ?? 0;
            const price = stock.currentPrice ?? 0;
            const qty = stock.quantity ?? 0;
            const val = stock.currentValue ?? 0;
            const positive = pl >= 0;
            return (
              <div
                key={stock.stockId}
                className="flex justify-between items-center p-2 rounded"
                style={{ backgroundColor: 'var(--color-bg-secondary)' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate" style={{ color: 'var(--color-text-primary)' }}>
                      {stock.stockName || stock.stockId}
                    </span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        color: positive ? '#22c55e' : '#ef4444',
                        backgroundColor: positive ? '#22c55e20' : '#ef444420'
                      }}
                    >
                      {positive ? '+' : ''}{plPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                    ${price} x {qty} = ${val}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 ml-2">
                  <span
                    className="text-sm font-medium"
                    style={{ color: positive ? '#22c55e' : '#ef4444' }}
                  >
                    {positive ? '+' : ''}${pl}
                  </span>
                </div>
              </div>
            );
          })}
          <div
            className="flex justify-between items-center p-2 mt-2 rounded"
            style={{
              backgroundColor: 'var(--color-bg-secondary)',
              border: '1px solid var(--color-border)'
            }}
          >
            <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{t('ui.totalValue')}</span>
            <span className="text-sm font-bold" style={{ color: 'var(--color-accent)' }}>
              ${stocks.reduce((sum, s) => sum + (s.currentValue ?? 0), 0)}
            </span>
          </div>
        </div>
      )}

      <div className="py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{t('agent.inventory')}</span>
      </div>

      {inventoryLoading ? (
        <div className="py-4 text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {t('common.loading')}
        </div>
      ) : inventory.length === 0 ? (
        <div className="py-4 text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {t('ui.noItems')}
        </div>
      ) : (
        <div className="py-2 space-y-2">
          {inventory.map((inv) => {
            const price = inv.price ?? 0;
            const qty = inv.quantity ?? 0;
            return (
              <div
                key={inv.itemId}
                className="flex justify-between items-center p-2 rounded"
                style={{ backgroundColor: 'var(--color-bg-secondary)' }}
              >
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium truncate block" style={{ color: 'var(--color-text-primary)' }}>
                    {inv.name || inv.itemId}
                  </span>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{inv.description || ''}</div>
                </div>
                <div className="flex flex-col items-end gap-1 ml-2">
                  <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>x{qty}</span>
                  <span className="text-xs" style={{ color: 'var(--color-accent)' }}>${price * qty}</span>
                </div>
              </div>
            );
          })}
          <div
            className="flex justify-between items-center p-2 mt-2 rounded"
            style={{ backgroundColor: 'var(--color-accent)', color: 'white' }}
          >
            <span className="text-sm font-medium">{t('ui.totalValue')}</span>
            <span className="text-sm font-bold">
              ${inventory.reduce((sum, inv) => sum + (inv.price ?? 0) * (inv.quantity ?? 0), 0)}
            </span>
          </div>
        </div>
      )}
    </>
  );
}
