import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OccupancyTrendPoint } from '../../types';

interface OccupancyTrendChartProps {
  data: OccupancyTrendPoint[];
  warningThreshold?: number;
  criticalThreshold?: number;
  height?: number;
}

export const OccupancyTrendChart: React.FC<OccupancyTrendChartProps> = ({
  data,
  warningThreshold = 70,
  criticalThreshold = 90,
  height = 240,
}) => {
  return (
    <div className="visio-chart-container">
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 12, right: 14, left: -6, bottom: 4 }}>
          <defs>
            <linearGradient id="visioTrendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#087E77" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#087E77" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#D4E0E9" strokeDasharray="2 5" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: '#52657D', fontSize: 11 }}
            axisLine={{ stroke: '#D4E0E9' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, (max:number)=>Math.max(110,Math.ceil(max/10)*10)]}
            tick={{ fill: '#52657D', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            unit="%"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#F4F8FC',
              borderColor: '#D4E0E9',
              borderRadius: 8,
              color: '#14243B',
              fontSize: 12,
            }}
            formatter={(val) => [`${val}%`, 'Stabilised Occupancy']}
          />
          <ReferenceLine y={warningThreshold} stroke="#A15C05" strokeDasharray="4 4" />
          <ReferenceLine y={criticalThreshold} stroke="#C43242" strokeDasharray="4 4" />
          <Area
            type="monotone"
            dataKey="occupancy"
            stroke="#087E77"
            strokeWidth={2.2}
            fill="url(#visioTrendGrad)"
            activeDot={{ r: 5, fill: '#087E77', stroke: '#F4F8FC', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
