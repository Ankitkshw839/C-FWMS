'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { authService } from '@/lib/authService';

interface DayData {
  date: string;
  preparations: any[];
  consumptions: any[];
  wastes: any[];
  stats: {
    totalPrepared: number;
    totalConsumed: number;
    totalWaste: number;
    wastePercent: number;
    studentsServed: number;
  };
}

export default function HistoryPage() {
  const [historyData, setHistoryData] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const isAdmin = authService.isAdmin();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get('/reports/history-7-days');
      setHistoryData(response.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDay = async (date: string) => {
    if (confirm(`Are you sure you want to delete ALL data for ${new Date(date).toLocaleDateString()}?\n\nThis will delete:\n- All preparations\n- All consumptions\n- All waste logs\n\nThis action cannot be undone!`)) {
      try {
        setDeleting(true);
        await api.delete(`/reports/delete-day-data?date=${date}`);
        await fetchHistory();
        alert('Day data deleted successfully');
      } catch (error: any) {
        alert(error.message || 'Delete failed');
      } finally {
        setDeleting(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">7-Day History</h1>
          <p className="text-gray-500 mt-1">Detailed view of last 7 days operations</p>
        </div>
        <button
          onClick={fetchHistory}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {historyData.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-gray-500">No data available for the last 7 days</p>
        </div>
      )}

      {historyData.map((day, idx) => (
        <div key={idx} className="card">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {day.preparations.length} preparations • {day.consumptions.length} consumptions • {day.wastes.length} waste logs
              </p>
            </div>
            {isAdmin && (
              <button
                onClick={() => handleDeleteDay(day.date)}
                disabled={deleting}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete Day
              </button>
            )}
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-5 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Prepared</p>
              <p className="text-2xl font-bold text-gray-900">{day.stats.totalPrepared.toFixed(1)} kg</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Consumed</p>
              <p className="text-2xl font-bold text-gray-900">{day.stats.totalConsumed.toFixed(1)} kg</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Waste</p>
              <p className="text-2xl font-bold text-gray-900">{day.stats.totalWaste.toFixed(1)} kg</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Waste %</p>
              <p className="text-2xl font-bold text-gray-900">{day.stats.wastePercent.toFixed(1)}%</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Students</p>
              <p className="text-2xl font-bold text-gray-900">{day.stats.studentsServed}</p>
            </div>
          </div>

          {/* Detailed Tables */}
          <div className="space-y-6">
            {/* Preparations */}
            {day.preparations.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Preparations</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Meal</th>
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Item</th>
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Quantity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {day.preparations.map((prep: any) => (
                        <tr key={prep.id} className="border-b border-gray-100">
                          <td className="py-2 px-3">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">{prep.meal.mealType}</span>
                          </td>
                          <td className="py-2 px-3">{prep.itemName}</td>
                          <td className="py-2 px-3">{prep.quantityPrepared} {prep.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Consumptions */}
            {day.consumptions.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Consumptions</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Item</th>
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Consumed</th>
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Students</th>
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Efficiency</th>
                      </tr>
                    </thead>
                    <tbody>
                      {day.consumptions.map((cons: any) => (
                        <tr key={cons.id} className="border-b border-gray-100">
                          <td className="py-2 px-3">{cons.itemName}</td>
                          <td className="py-2 px-3">{cons.quantityConsumed} {cons.unit}</td>
                          <td className="py-2 px-3">{cons.studentsServed}</td>
                          <td className="py-2 px-3">
                            <span className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-700">
                              {cons.meal?.mealType || '-'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Wastes */}
            {day.wastes.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Waste Logs</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Item</th>
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Leftover</th>
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Waste %</th>
                        <th className="text-left py-2 px-3 font-semibold text-gray-700">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {day.wastes.map((waste: any) => (
                        <tr key={waste.id} className="border-b border-gray-100">
                          <td className="py-2 px-3">{waste.itemName}</td>
                          <td className="py-2 px-3">{waste.leftoverQuantity} {waste.unit}</td>
                          <td className="py-2 px-3">
                            <span className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-700">
                              {waste.meal?.mealType || '-'}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-gray-600">{waste.reason || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
