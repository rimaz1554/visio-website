import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DailyComparisonPoint } from '../../types';

interface DailyComparisonChartProps {
  data: DailyComparisonPoint[];
  height?: number;
}

export const DailyComparisonChart: React.FC<DailyComparisonChartProps> = ({
  data,
  height = 260,
}) => {
  return (
    <div className="visio-chart-container">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 4 }}>
          <CartesianGrid stroke="#D4E0E9" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="day"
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
            contentStyle={{
              backgroundColor: '#F4F8FC',
              borderColor: '#D4E0E9',
              borderRadius: 8,
              color: '#14243B',
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#52657D' }} />
          <Bar dataKey="averageOccupancy" name="Selected Range Avg (%)" fill="#087E77" radius={[4, 4, 0, 0]} maxBarSize={22} />
          <Bar dataKey="peakOccupancy" name="Peak Occupancy (%)" fill="#A15C05" radius={[4, 4, 0, 0]} maxBarSize={22} />
          <Bar dataKey="baselineOccupancy" name="Baseline Avg (%)" fill="#D4E0E9" radius={[4, 4, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

interface SeverityBreakdownItem {
  severity: string;
  count: number;
  color: string;
}

export const IncidentSeverityChart: React.FC<{
  data: SeverityBreakdownItem[];
  height?: number;
}> = ({ data, height = 220 }) => {
  return (
    <div className="visio-chart-container">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 18, left: 10, bottom: 4 }}>
          <CartesianGrid stroke="#D4E0E9" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: '#52657D', fontSize: 12 }}
            axisLine={{ stroke: '#D4E0E9' }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="severity"
            tick={{ fill: '#14243B', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={80}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#F4F8FC',
              borderColor: '#D4E0E9',
              borderRadius: 8,
              color: '#14243B',
              fontSize: 12,
            }}
          />
          <Bar dataKey="count" name="Incidents" radius={[0, 4, 4, 0]} maxBarSize={28}>
            {data.map((item, i) => (
              <Cell key={`sev-${i}`} fill={item.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
