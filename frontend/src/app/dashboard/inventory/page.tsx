'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { authService } from '@/lib/authService';

interface InventoryItem {
  id: number;
  name: string;
  stockQuantity: number;
  unit: string;
  minThreshold: number;
  lastUpdated: string;
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const isAdmin = authService.isAdmin();
  const [formData, setFormData] = useState({
    name: '',
    stockQuantity: 0,
    unit: 'kg',
    minThreshold: 10,
  });

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await api.get('/inventory/all');
      setInventory(response.data);
    } catch (error) {
      console.error('Failed to fetch inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/inventory/update/${editingId}`, formData);
      } else {
        await api.post('/inventory/add', formData);
      }
      setShowModal(false);
      setFormData({ name: '', stockQuantity: 0, unit: 'kg', minThreshold: 10 });
      setEditingId(null);
      fetchInventory();
    } catch (error: any) {
      alert(error.message || 'Operation failed');
    }
  };

  const handleEdit = (item: InventoryItem) => {
    setFormData({
      name: item.name,
      stockQuantity: item.stockQuantity,
      unit: item.unit,
      minThreshold: item.minThreshold,
    });
    setEditingId(item.id);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this inventory item?')) {
      try {
        await api.delete(`/inventory/delete/${id}`);
        await fetchInventory();
      } catch (error: any) {
        alert(error.message || 'Delete failed');
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
          <p className="text-gray-500 mt-1">Track raw materials and ingredients</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchInventory}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          {isAdmin && (
            <button onClick={() => { setFormData({ name: '', stockQuantity: 0, unit: 'kg', minThreshold: 10 }); setEditingId(null); setShowModal(true); }} className="btn-primary">
              + Add Item
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Item Name</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Stock</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Min Threshold</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Last Updated</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const isLowStock = item.stockQuantity <= item.minThreshold;
                return (
                  <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{item.name}</td>
                    <td className="py-3 px-4">{item.stockQuantity} {item.unit}</td>
                    <td className="py-3 px-4">{item.minThreshold} {item.unit}</td>
                    <td className="py-3 px-4">
                      {isLowStock ? (
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded">Low Stock</span>
                      ) : (
                        <span className="px-2 py-1 bg-blue-600 text-white text-sm rounded">Available</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{new Date(item.lastUpdated).toLocaleDateString()}</td>
                    <td className="py-3 px-4 text-right">
                      {isAdmin ? (
                        <>
                          <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-800 mr-3">Edit</button>
                          <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800">
                            <svg className="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </>
                      ) : (
                        <span className="text-gray-400 text-sm">View only</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit' : 'Add'} Inventory Item</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Item Name</label>
                <input type="text" className="input-field" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
              </div>
              <div>
                <label className="label">Stock Quantity</label>
                <input type="number" step="0.1" className="input-field" value={formData.stockQuantity} onChange={(e) => setFormData({ ...formData, stockQuantity: parseFloat(e.target.value) })} required />
              </div>
              <div>
                <label className="label">Unit</label>
                <select className="input-field" value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} required>
                  <option value="kg">kg</option>
                  <option value="liters">liters</option>
                  <option value="pieces">pieces</option>
                </select>
              </div>
              <div>
                <label className="label">Minimum Threshold</label>
                <input type="number" step="0.1" className="input-field" value={formData.minThreshold} onChange={(e) => setFormData({ ...formData, minThreshold: parseFloat(e.target.value) })} required />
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
