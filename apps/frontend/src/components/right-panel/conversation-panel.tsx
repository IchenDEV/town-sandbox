import { useMemo, useCallback } from 'react';
import type { Message } from '../../types';
import { getAgentAvatar } from '../../constants/icons';
import useTranslation from '../../hooks/useTranslation';

interface ConversationPanelProps {
  messages?: Message[];
}

export function ConversationPanel({ messages = [] }: ConversationPanelProps) {
  const { t } = useTranslation();

  const timeAgo = useCallback((timestamp: number): string => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return t('ui.timeAgoSeconds', { n: seconds });
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return t('ui.timeAgoMinutes', { n: minutes });
    const hours = Math.floor(minutes / 60);
    return t('ui.timeAgoHours', { n: hours });
  }, [t]);

  const sorted = useMemo(
    () => [...(messages || [])]
      .filter((msg) => msg && msg.from && msg.content != null)
      .sort((a, b) => b.timestamp - a.timestamp),
    [messages]
  );

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
        {sorted.length === 0 ? (
          <div className="py-3 text-[var(--color-text-muted)] italic text-[13px]">{t('ui.noConversations')}</div>
        ) : (
          <div className="flex flex-col">
            {sorted.map((msg, index) => {
              const isBroadcast = !msg.to;
              const avatar = getAgentAvatar(msg.from);

              return (
                <div
                  key={msg.id || `${msg.timestamp}-${index}`}
                  className="py-2.5 border-b text-[13px] leading-normal"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className="flex-shrink-0 mt-0.5"
                      style={{ width: 24, height: 24 }}
                      dangerouslySetInnerHTML={{ __html: avatar }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="font-bold text-[13px]" style={{ color: 'var(--color-text-primary)' }}>
                          {msg.fromName}
                        </span>
                        {isBroadcast ? (
                          <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 font-semibold"
                            style={{ color: 'var(--color-accent-gold)', border: '1px solid var(--color-accent-gold)', lineHeight: 1 }}>
                            {t('ui.broadcast')}
                          </span>
                        ) : (
                          <>
                            <span style={{ color: 'var(--color-text-muted)' }}>&rarr;</span>
                            <span className="font-bold text-[13px]" style={{ color: 'var(--color-text-primary)' }}>
                              {msg.toName}
                            </span>
                          </>
                        )}
                        <span className="text-[10px] ml-auto flex-shrink-0" style={{ color: 'var(--color-text-muted)' }}>
                          {timeAgo(msg.timestamp)}
                        </span>
                      </div>
                      <p className="mt-1" style={{ color: 'var(--color-text-secondary)', fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>
                        &ldquo;{msg.content}&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
