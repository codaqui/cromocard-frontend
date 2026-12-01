import { useId } from 'react';

import {
  areaUnder,
  CHART_HEIGHT,
  CHART_WIDTH,
  smoothLine,
  toChartPoints,
} from '@/utils/chart-geometry';
import { formatReaisWithCents } from '@/utils/formatReais';

import { SALES_TEXT } from '../../seller-metrics.labels';
import type { DayPoint } from '../../seller-metrics.types';
import styles from './SalesChart.module.css';

export type ChartMode = 'revenue' | 'units';

interface SalesPlotProps {
  daily: DayPoint[];
  mode: ChartMode;
  bestDate?: string;
}

const HEADROOM = 1.25;
const PERCENT = 100;

const valueOf = (day: DayPoint, mode: ChartMode) =>
  mode === 'revenue' ? Number(day.revenue) : day.units;

const valueLabel = (day: DayPoint, mode: ChartMode) =>
  mode === 'revenue' ? formatReaisWithCents(day.revenue) : `${day.units} un.`;

function BestDayBalloon({ daily, mode, bestDate }: SalesPlotProps) {
  const index = daily.findIndex(({ date }) => date === bestDate);
  const day = daily[index];
  if (!day) return null;
  const values = daily.map((item) => valueOf(item, mode));
  const point = toChartPoints(values, Math.max(1, ...values) * HEADROOM)[index];
  if (!point) return null;
  const style = {
    left: `${(point.x / CHART_WIDTH) * PERCENT}%`,
    top: `${(point.y / CHART_HEIGHT) * PERCENT}%`,
  };
  return (
    <p className={styles.balloon} style={style}>
      <span>{SALES_TEXT.bestDayBalloon}</span>
      <strong>{valueLabel(day, mode)}</strong>
    </p>
  );
}

export function SalesPlot({ daily, mode, bestDate }: SalesPlotProps) {
  const fillId = useId();
  const values = daily.map((day) => valueOf(day, mode));
  const points = toChartPoints(values, Math.max(1, ...values) * HEADROOM);
  const label = mode === 'revenue' ? SALES_TEXT.revenueMode : SALES_TEXT.unitsMode;

  return (
    <div className={styles.plot}>
      <svg role="img" aria-label={label} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}>
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={styles.fillStart} />
            <stop offset="1" className={styles.fillEnd} />
          </linearGradient>
        </defs>
        <path d={areaUnder(points)} fill={`url(#${fillId})`} />
        <path d={smoothLine(points)} className={styles.line} />
      </svg>
      <BestDayBalloon daily={daily} mode={mode} bestDate={bestDate} />
    </div>
  );
}
