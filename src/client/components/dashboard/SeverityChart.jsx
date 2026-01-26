/**
 * Severity Chart Component
 *
 * Displays a breakdown of alerts by severity level.
 */

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

// Colorblind-friendly color palette
const SEVERITY_COLORS = {
  critical: '#991b1b', // Dark red
  high: '#c2410c',     // Orange
  medium: '#a16207',   // Amber
  low: '#1e40af',      // Blue
};

export function SeverityChart({ data }) {
  if (!data) {
    return (
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Alerts by Severity</h3>
        <div className="h-64 flex items-center justify-center text-gray-500">
          No data available
        </div>
      </div>
    );
  }

  const chartData = [
    { name: 'Critical', value: data.critical || 0, color: SEVERITY_COLORS.critical },
    { name: 'High', value: data.high || 0, color: SEVERITY_COLORS.high },
    { name: 'Medium', value: data.medium || 0, color: SEVERITY_COLORS.medium },
    { name: 'Low', value: data.low || 0, color: SEVERITY_COLORS.low },
  ].filter(item => item.value > 0);

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Alerts by Severity</h3>
        <div className="h-64 flex flex-col items-center justify-center text-gray-500">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="font-medium text-green-600">No open alerts!</p>
          <p className="text-sm">Your repository is secure</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="font-semibold text-gray-900 mb-4">Alerts by Severity</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
              label={({ name, value }) => `${name}: ${value}`}
              labelLine={false}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [value, name]}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
              }}
            />
            <Legend
              formatter={(value) => <span className="text-sm text-gray-600">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
