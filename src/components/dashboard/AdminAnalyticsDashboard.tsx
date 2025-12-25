"use client";

import { useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api-url";
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const timeWindows = [
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
];

export default function AdminAnalyticsDashboard() {
  const [window, setWindow] = useState('7d');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>({});

  useEffect(() => {
    fetchAnalytics();
  }, [window]);

  async function fetchAnalytics() {
    setLoading(true);
    // Replace with your actual API endpoint
    const res = await fetch(getApiUrl(`/admin/analytics?window=${window}`));
    const result = await res.json();
    setData(result);
    setLoading(false);
  }

  return (
    <div>
      <div className="flex gap-4 mb-6">
        <label className="font-semibold">Time Window:</label>
        <select value={window} onChange={e => setWindow(e.target.value)} className="border rounded px-3 py-2" title="Select time window">
          {timeWindows.map(tw => (
            <option key={tw.value} value={tw.value}>{tw.label}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded shadow">
          <div className="font-bold mb-2">Total Sales</div>
          <div className="text-xl font-bold text-emerald-700 mb-4">£{data.totalSales ?? '--'}</div>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <div className="font-bold mb-2">Sales by Metal Category</div>
          <Bar
            data={data.salesByCategory || { labels: [], datasets: [] }}
            options={{ responsive: true, plugins: { legend: { display: false }, title: { display: false } } }}
          />
        </div>
        <div className="bg-white p-6 rounded shadow">
          <div className="font-bold mb-2">Orders Placed</div>
          <Bar
            data={data.ordersByTime || { labels: [], datasets: [] }}
            options={{ responsive: true, plugins: { legend: { display: false }, title: { display: false } } }}
          />
        </div>
        <div className="bg-white p-6 rounded shadow">
          <div className="font-bold mb-2">Active Users</div>
          <Bar
            data={data.activeUsersByTime || { labels: [], datasets: [] }}
            options={{ responsive: true, plugins: { legend: { display: false }, title: { display: false } } }}
          />
        </div>
      </div>
    </div>
  );
}
