'use client';

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

export const PALETTE = ['#4c8dff', '#39c6d6', '#3fae8a', '#e0a458', '#d9695f', '#9b8cf0', '#6ea8fe', '#c8d3e1'];

type Row = Record<string, string | number>;

export function TrendChart({
  data, series, height = 280, stacked = false, unit = 'B',
}: { data: Row[]; series: { key: string; name: string }[]; height?: number; stacked?: boolean; unit?: string }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={PALETTE[i % PALETTE.length]} stopOpacity={0.35} />
                <stop offset="100%" stopColor={PALETTE[i % PALETTE.length]} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="#1b2634" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="year" tickLine={false} axisLine={{ stroke: '#1b2634' }} />
          <YAxis tickLine={false} axisLine={false} width={54} />
          <Tooltip
            contentStyle={{ background: '#0b1119', border: '1px solid #243244', borderRadius: 6, fontSize: 12 }}
            labelStyle={{ color: '#c8d3e1' }}
            formatter={(value: number, name: string) => [`$${value}${unit}`, name]}
          />
          {series.map((s, i) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={PALETTE[i % PALETTE.length]}
              strokeWidth={1.6}
              fill={`url(#grad-${s.key})`}
              stackId={stacked ? '1' : undefined}
              dot={false}
              activeDot={{ r: 3 }}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LineTrend({
  data, series, height = 280, unit = 'B',
}: { data: Row[]; series: { key: string; name: string }[]; height?: number; unit?: string }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="#1b2634" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="year" tickLine={false} axisLine={{ stroke: '#1b2634' }} />
          <YAxis tickLine={false} axisLine={false} width={54} />
          <Tooltip
            contentStyle={{ background: '#0b1119', border: '1px solid #243244', borderRadius: 6, fontSize: 12 }}
            formatter={(value: number, name: string) => [`$${value}${unit}`, name]}
          />
          <Legend wrapperStyle={{ fontSize: 11, color: '#7d8b9e' }} />
          {series.map((s, i) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={PALETTE[i % PALETTE.length]}
              strokeWidth={1.8}
              dot={false}
              activeDot={{ r: 3 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarRank({
  data, xKey = 'name', yKey = 'value', height = 300, unit = 'B', horizontal = true, color = '#4c8dff',
}: { data: Row[]; xKey?: string; yKey?: string; height?: number; unit?: string; horizontal?: boolean; color?: string }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 4, right: 16, left: horizontal ? 8 : -18, bottom: 0 }}>
          <CartesianGrid stroke="#1b2634" strokeDasharray="3 3" horizontal={!horizontal} vertical={horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey={xKey} tickLine={false} axisLine={false} width={132} />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} tickLine={false} axisLine={{ stroke: '#1b2634' }} />
              <YAxis tickLine={false} axisLine={false} width={54} />
            </>
          )}
          <Tooltip
            contentStyle={{ background: '#0b1119', border: '1px solid #243244', borderRadius: 6, fontSize: 12 }}
            formatter={(value: number) => [`$${value}${unit}`, 'Value']}
          />
          <Bar dataKey={yKey} fill={color} radius={[2, 2, 0, 0]} barSize={horizontal ? 12 : 22} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ShareDonut({
  data, height = 260,
}: { data: { name: string; value: number }[]; height?: number }) {
  const radius = Math.max(50, Math.min(height / 2 - 34, 96));
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <PieChart margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={Math.round(radius * 0.62)} outerRadius={radius} paddingAngle={2} stroke="#04060a" isAnimationActive={false}>
            {data.map((entry, i) => (
              <Cell key={entry.name} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#0b1119', border: '1px solid #243244', borderRadius: 6, fontSize: 12 }}
            formatter={(value: number, name: string) => [`${value}`, name]}
          />
          <Legend wrapperStyle={{ fontSize: 10, color: '#7d8b9e' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CompareBars({
  data, series, height = 300, unit = 'B',
}: { data: Row[]; series: { key: string; name: string }[]; height?: number; unit?: string }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="#1b2634" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#1b2634' }} />
          <YAxis tickLine={false} axisLine={false} width={54} />
          <Tooltip
            contentStyle={{ background: '#0b1119', border: '1px solid #243244', borderRadius: 6, fontSize: 12 }}
            formatter={(value: number, name: string) => [`${value}${unit}`, name]}
          />
          <Legend wrapperStyle={{ fontSize: 11, color: '#7d8b9e' }} />
          {series.map((s, i) => (
            <Bar key={s.key} dataKey={s.key} name={s.name} fill={PALETTE[i % PALETTE.length]} radius={[2, 2, 0, 0]} barSize={18} isAnimationActive={false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
