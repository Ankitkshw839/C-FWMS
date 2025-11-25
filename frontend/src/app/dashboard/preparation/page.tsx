'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { getTodayDate } from '@/lib/utils';
import { authService } from '@/lib/authService';

interface Meal {
  id: number;
  mealType: string;
  timeSlot: string;
}

export default function PreparationPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [preparations, setPreparations] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const isAdmin = authService.isAdmin();
  const [formData, setFormData] = useState({
    mealId: 0,
    itemName: '',
    date: getTodayDate(),
    quantityPrepared: 0,
    unit: 'kg',
  });

  useEffect(() => {
    fetchMeals();
    fetchPreparations();
  }, [selectedDate]);

  const fetchMeals = async () => {
    try {
      const response = await api.get('/meals/types');
      setMeals(response.data);
    } catch (error) {
      console.error('Failed to fetch meals:', error);
    }
  };

  const fetchPreparations = async () => {
    try {
      setRefreshing(true);
      const response = await api.get(`/preparation/by-date?date=${selectedDate}`);
      setPreparations(response.data);
    } catch (error) {
      console.error('Failed to fetch preparations:', error);
      setPreparations([]);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/preparation/add', formData);
      setShowModal(false);
      setFormData({ mealId: 0, itemName: '', date: selectedDate, quantityPrepared: 0, unit: 'kg' });
      await fetchPreparations();
    } catch (error: any) {
      alert(error.message || 'Operation failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this preparation?')) {
      try {
        await api.delete(`/preparation/delete/${id}`);
        await fetchPreparations();
      } catch (error: any) {
        alert(error.message || 'Delete failed');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Daily Preparation</h1>
          <p className="text-gray-500 mt-1">Track daily food preparation</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchPreparations}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            <svg className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {refreshing ? 'Loading...' : 'Refresh'}
          </button>
          <button onClick={() => setShowModal(true)} className="btn-primary">+ Add Preparation</button>
        </div>
      </div>

      <div className="card">
        <div className="mb-4">
          <label className="label">Select Date</label>
          <input
            type="date"
            className="input-field max-w-xs"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Meal</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Item</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Quantity</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {preparations.map((prep) => (
                <tr key={prep.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded">{prep.meal.mealType}</span>
                  </td>
                  <td className="py-3 px-4">{prep.itemName}</td>
                  <td className="py-3 px-4">{prep.quantityPrepared} {prep.unit}</td>
                  <td className="py-3 px-4">{new Date(prep.date).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-right">
                    {isAdmin ? (
                      <button onClick={() => handleDelete(prep.id)} className="text-red-600 hover:text-red-800">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    ) : (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </td>
                </tr>
              ))}
              {preparations.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-500">No preparations found for this date</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add Preparation</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Meal</label>
                <select className="input-field" value={formData.mealId} onChange={(e) => setFormData({ ...formData, mealId: parseInt(e.target.value) })} required>
                  <option value={0}>Select Meal</option>
                  {meals.map(m => <option key={m.id} value={m.id}>{m.mealType} ({m.timeSlot})</option>)}
                </select>
              </div>
              <div>
                <label className="label">Item Name</label>
                <input type="text" className="input-field" value={formData.itemName} onChange={(e) => setFormData({ ...formData, itemName: e.target.value })} required />
              </div>
              <div>
                <label className="label">Date</label>
                <input type="date" className="input-field" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
              </div>
              <div>
                <label className="label">Quantity Prepared</label>
                <div className="flex space-x-2">
                  <input type="number" step="0.1" className="input-field" value={formData.quantityPrepared} onChange={(e) => setFormData({ ...formData, quantityPrepared: parseFloat(e.target.value) })} required />
                  <select className="input-field w-32" value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })}>
                    <option value="kg">kg</option>
                    <option value="liters">liters</option>
                    <option value="pieces">pieces</option>
                  </select>
                </div>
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
