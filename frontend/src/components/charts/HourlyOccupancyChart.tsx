import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { HourlyPatternPoint } from '../../types';

interface HourlyOccupancyChartProps {
  data: HourlyPatternPoint[];
  warningThreshold?: number;
  criticalThreshold?: number;
  height?: number;
}

export const HourlyOccupancyChart: React.FC<HourlyOccupancyChartProps> = ({
  data,
  warningThreshold = 70,
  criticalThreshold = 90,
  height = 280,
}) => {
  return (
    <div className="visio-chart-container">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 14, right: 12, left: -6, bottom: 4 }}>
          <CartesianGrid stroke="#D4E0E9" strokeDasharray="2 5" vertical={false} />
          <XAxis
            dataKey="hour"
            tick={{ fill: '#52657D', fontSize: 12 }}
            axisLine={{ stroke: '#D4E0E9' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: '#52657D', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            unit="%"
          />
          <Tooltip
            cursor={{ fill: 'rgba(8, 126, 119, 0.05)' }}
            contentStyle={{
              backgroundColor: '#F4F8FC',
              borderColor: '#D4E0E9',
              borderRadius: 8,
              color: '#14243B',
              fontSize: 12,
            }}
            formatter={(val) => [`${val}%`, 'Typical Occupancy']}
          />
          <ReferenceLine
            y={warningThreshold}
            stroke="#A15C05"
            strokeDasharray="4 4"
            label={{ value: `Busy (${warningThreshold}%)`, fill: '#A15C05', fontSize: 11, position: 'insideTopRight' }}
          />
          <ReferenceLine
            y={criticalThreshold}
            stroke="#C43242"
            strokeDasharray="4 4"
            label={{ value: `Very busy (${criticalThreshold}%)`, fill: '#C43242', fontSize: 11, position: 'insideTopRight' }}
          />
          <Bar dataKey="occupancy" radius={[5, 5, 0, 0]} maxBarSize={36}>
            {data.map((entry, idx) => (
              <Cell
                key={`hour-bar-${idx}`}
                fill={
                  entry.occupancy >= criticalThreshold
                    ? '#C43242'
                    : entry.occupancy >= warningThreshold
                      ? '#A15C05'
                      : '#15803D'
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
