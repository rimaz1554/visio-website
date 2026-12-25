import React from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface ForecastChartPoint {
  time: string;
  actual?: number | null;
  predicted?: number | null;
}

interface PredictionForecastChartProps {
  data: ForecastChartPoint[];
  warningThreshold: number;
  criticalThreshold: number;
  height?: number;
}

export const PredictionForecastChart: React.FC<PredictionForecastChartProps> = ({
  data,
  warningThreshold,
  criticalThreshold,
  height = 300,
}) => {
  return (
    <div className="visio-chart-container">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 14, right: 16, left: -14, bottom: 4 }}>
          <CartesianGrid stroke="#D4E0E9" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: '#52657D', fontSize: 11 }}
            axisLine={{ stroke: '#D4E0E9' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 120]}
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
            formatter={(val, name) => [`${val}%`, name === 'actual' ? 'Observed' : 'Estimated Forecast']}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: '#52657D' }}
            formatter={(value) => (value === 'actual' ? 'Observed Occupancy' : 'Predicted Trajectory (Dashed)')}
          />
          <ReferenceLine
            y={warningThreshold}
            stroke="#A15C05"
            strokeDasharray="4 4"
            label={{ value: `Warning (${warningThreshold}%)`, fill: '#A15C05', fontSize: 11, position: 'insideTopRight' }}
          />
          <ReferenceLine
            y={criticalThreshold}
            stroke="#C43242"
            strokeDasharray="4 4"
            label={{ value: `Critical (${criticalThreshold}%)`, fill: '#C43242', fontSize: 11, position: 'insideTopRight' }}
          />
          <Line
            type="monotone"
            dataKey="actual"
            stroke="#087E77"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: '#087E77' }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="predicted"
            stroke="#A15C05"
            strokeWidth={2.5}
            strokeDasharray="6 4"
            dot={{ r: 4, fill: '#A15C05', stroke: '#F4F8FC', strokeWidth: 1.5 }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
