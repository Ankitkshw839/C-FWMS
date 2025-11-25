'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { getTodayDate } from '@/lib/utils';
import { authService } from '@/lib/authService';

export default function ConsumptionPage() {
  const [preparations, setPreparations] = useState<any[]>([]);
  const [consumptions, setConsumptions] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [showModal, setShowModal] = useState(false);
  const isAdmin = authService.isAdmin();
  const [formData, setFormData] = useState({
    prepId: 0,
    studentsServed: 0,
    quantityConsumed: 0,
    date: getTodayDate(),
  });

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    try {
      const [prepResp, consResp] = await Promise.all([
        api.get(`/preparation/by-date?date=${selectedDate}`),
        api.get(`/consumption/by-date?date=${selectedDate}`)
      ]);
      setPreparations(prepResp.data);
      setConsumptions(consResp.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/consumption/add', formData);
      setShowModal(false);
      setFormData({ prepId: 0, studentsServed: 0, quantityConsumed: 0, date: getTodayDate() });
      fetchData();
    } catch (error: any) {
      alert(error.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this consumption record?')) {
      try {
        await api.delete(`/consumption/delete/${id}`);
        await fetchData();
      } catch (error: any) {
        alert(error.message || 'Delete failed');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Daily Consumption</h1>
          <p className="text-gray-500 mt-1">Track food consumption and students served</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          <button onClick={() => setShowModal(true)} className="btn-primary">+ Add Consumption</button>
        </div>
      </div>

      <div className="card">
        <div className="mb-4">
          <label className="label">Select Date</label>
          <input type="date" className="input-field max-w-xs" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Item</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Prepared</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Consumed</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Students</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Efficiency</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {consumptions.map((cons) => {
                const efficiency = ((cons.quantityConsumed / cons.preparation.quantityPrepared) * 100).toFixed(1);
                return (
                  <tr key={cons.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{cons.preparation.itemName}</td>
                    <td className="py-3 px-4">{cons.preparation.quantityPrepared} {cons.preparation.unit}</td>
                    <td className="py-3 px-4">{cons.quantityConsumed} {cons.preparation.unit}</td>
                    <td className="py-3 px-4">{cons.studentsServed}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-sm rounded ${parseFloat(efficiency) > 90 ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                        {efficiency}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {isAdmin ? (
                        <button onClick={() => handleDelete(cons.id)} className="text-red-600 hover:text-red-800">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {consumptions.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-gray-500">No consumption data for this date</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add Consumption</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Preparation Item</label>
                <select className="input-field" value={formData.prepId} onChange={(e) => setFormData({ ...formData, prepId: parseInt(e.target.value) })} required>
                  <option value={0}>Select Item</option>
                  {preparations.map(p => <option key={p.id} value={p.id}>{p.itemName} - {p.meal.mealType} ({p.quantityPrepared} {p.unit})</option>)}
                </select>
              </div>
              <div>
                <label className="label">Students Served</label>
                <input type="number" className="input-field" value={formData.studentsServed} onChange={(e) => setFormData({ ...formData, studentsServed: parseInt(e.target.value) })} required />
              </div>
              <div>
                <label className="label">Quantity Consumed</label>
                <input type="number" step="0.1" className="input-field" value={formData.quantityConsumed} onChange={(e) => setFormData({ ...formData, quantityConsumed: parseFloat(e.target.value) })} required />
              </div>
              <div>
                <label className="label">Date</label>
                <input type="date" className="input-field" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="btn-primary flex-1">Save</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
