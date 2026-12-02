import { useId } from 'react';

import { cn } from '@/utils/cn';
import {
  areaUnder,
  CHART_HEIGHT,
  CHART_WIDTH,
  type ChartPoint,
  smoothLine,
  toChartPoints,
} from '@/utils/chart-geometry';
import { formatReaisWithCents } from '@/utils/formatReais';

import { balloonValueLabel, SALES_TEXT } from '../../seller-metrics.labels';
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
const GRID_LINES = [0.25, 0.5, 0.75];

const valueOf = (day: DayPoint, mode: ChartMode) =>
  mode === 'revenue' ? Number(day.revenue) : day.units;

function pointsOf(daily: DayPoint[], mode: ChartMode): ChartPoint[] {
  const values = daily.map((day) => valueOf(day, mode));
  return toChartPoints(values, Math.max(1, ...values) * HEADROOM);
}

function BestDayBalloon({ day, point }: { day: DayPoint; point: ChartPoint }) {
  const style = {
    left: `${(point.x / CHART_WIDTH) * PERCENT}%`,
    top: `${(point.y / CHART_HEIGHT) * PERCENT}%`,
  };
  const opensToLeft = point.x > CHART_WIDTH / 2;
  return (
    <p className={cn(styles.balloon, opensToLeft && styles.balloonLeft)} style={style}>
      <span>{SALES_TEXT.bestDayBalloon}</span>
      <strong>{balloonValueLabel(formatReaisWithCents(day.revenue), day.units)}</strong>
    </p>
  );
}

function GridLines() {
  return GRID_LINES.map((ratio) => (
    <line
      key={ratio}
      x1={0}
      x2={CHART_WIDTH}
      y1={CHART_HEIGHT * ratio}
      y2={CHART_HEIGHT * ratio}
      className={styles.grid}
    />
  ));
}

export function SalesPlot({ daily, mode, bestDate }: SalesPlotProps) {
  const fillId = useId();
  const points = pointsOf(daily, mode);
  const bestIndex = daily.findIndex(({ date }) => date === bestDate);
  const [bestDay, bestPoint] = [daily[bestIndex], points[bestIndex]];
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
        <GridLines />
        <path d={areaUnder(points)} fill={`url(#${fillId})`} />
        <path d={smoothLine(points)} className={styles.line} />
        {bestPoint && <circle cx={bestPoint.x} cy={bestPoint.y} r={6} className={styles.marker} />}
      </svg>
      {bestDay && bestPoint && <BestDayBalloon day={bestDay} point={bestPoint} />}
    </div>
  );
}
