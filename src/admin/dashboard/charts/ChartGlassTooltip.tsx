import React from 'react';

export interface TooltipPayloadEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
  payload?: Record<string, any>;
}

interface ChartGlassTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
  formatValue: (v: number) => string;
  showTotal?: boolean;
  totalLabel?: string;
  extraMetaRenderer?: (payloadItem: Record<string, any>) => React.ReactNode;
}

/**
 * Tooltip Glassmorphic reutilizable compatible con temas Claro y Oscuro.
 * Capa Visual pura (Dumb UI).
 */
export const ChartGlassTooltip: React.FC<ChartGlassTooltipProps> = ({
  active,
  payload,
  label,
  formatValue,
  showTotal = false,
  totalLabel = 'Total del mes',
  extraMetaRenderer,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const visibleItems = payload.filter((item) => item && item.value !== undefined);
  const sum = visibleItems.reduce((acc, item) => acc + (Number(item.value) || 0), 0);
  const firstPayload = visibleItems[0]?.payload;

  return (
    <div
      className="rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 shadow-[var(--sh-lg)]"
      style={{ minWidth: '195px', maxWidth: '280px' }}
    >
      {label && (
        <div
          className="mb-1.5 pb-1 text-xs font-bold tracking-wide text-[var(--text)]"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          {label}
        </div>
      )}

      <div className="grid grid-cols-1 gap-1.5 w-full">
        {visibleItems.map((entry, idx) => {
          const val = Number(entry.value) || 0;
          return (
            <div key={`${entry.dataKey || entry.name || idx}`} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: entry.color || 'var(--primary)' }}
                />
                <span className="truncate text-[var(--text-muted)]">{entry.name}</span>
              </div>
              <span className="shrink-0 font-dashboard font-bold tabular-nums text-[var(--text)]">
                {formatValue(val)}
              </span>
            </div>
          );
        })}
      </div>

      {showTotal && visibleItems.length > 1 && (
        <div
          className="mt-2 flex items-center justify-between pt-1.5 text-xs"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <span className="font-semibold text-[var(--text-muted)]">{totalLabel}</span>
          <span className="font-dashboard font-extrabold tabular-nums text-[var(--primary)]">
            {formatValue(sum)}
          </span>
        </div>
      )}

      {extraMetaRenderer && firstPayload && (
        <div
          className="mt-1.5 pt-1.5 text-[11px] text-[var(--text-muted)]"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          {extraMetaRenderer(firstPayload)}
        </div>
      )}
    </div>
  );
};
