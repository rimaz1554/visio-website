import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface HeroBarPoint {
  time: string;
  actual?: number;
  predicted?: number;
}

interface HeroOccupancyChartProps {
  data: HeroBarPoint[];
  height?: number;
}

export const HeroOccupancyChart: React.FC<HeroOccupancyChartProps> = ({
  data,
  height = 148,
}) => {
  const normalized = data.map((d) => ({
    time: d.time,
    value: d.actual !== undefined ? d.actual : d.predicted ?? 0,
    isPredicted: d.predicted !== undefined && d.actual === undefined,
  }));

  return (
    <div className="visio-chart-container">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={normalized} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
          <CartesianGrid stroke="#D4E0E9" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: '#52657D', fontSize: 10 }}
            axisLine={{ stroke: '#D4E0E9' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: '#52657D', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: 'rgba(8, 126, 119, 0.06)' }}
            contentStyle={{
              backgroundColor: '#F4F8FC',
              borderColor: '#D4E0E9',
              borderRadius: 8,
              color: '#14243B',
              fontSize: 12,
            }}
            formatter={(val, _name, props) => {
              const isPred = (props?.payload as { isPredicted?: boolean })?.isPredicted;
              return [`${val}%`, isPred ? 'Predicted (Sim)' : 'Observed (Sim)'];
            }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={24}>
            {normalized.map((entry, idx) => (
              <Cell
                key={`cell-${idx}`}
                fill={
                  entry.isPredicted
                    ? 'rgba(8, 126, 119, 0.16)'
                    : entry.value >= 90
                      ? '#C43242'
                      : entry.value >= 70
                        ? '#A15C05'
                        : '#087E77'
                }
                stroke={entry.isPredicted ? '#087E77' : 'none'}
                strokeWidth={entry.isPredicted ? 1.5 : 0}
                strokeDasharray={entry.isPredicted ? '4 3' : undefined}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
