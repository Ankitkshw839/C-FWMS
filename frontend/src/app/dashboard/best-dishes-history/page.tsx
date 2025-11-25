'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface DishData {
  date: string;
  dishes: any[];
  maxUpvotes: number;
}

export default function BestDishesHistoryPage() {
  const router = useRouter();
  const [historyData, setHistoryData] = useState<DishData[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchHistory();
  }, [dateRange]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/students/ratings/best-by-date?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}&limit=30`
      );
      const data = await response.json();
      
      if (data.success) {
        setHistoryData(data.data?.bestDishesByDate || []);
      }
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Best Dishes History</h1>
          <p className="text-gray-500 mt-1">View top-rated dishes by date based on student upvotes</p>
        </div>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 text-gray-600 hover:text-gray-900"
        >
          ← Back
        </button>
      </div>

      {/* Date Range Filter */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={fetchHistory}
            className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Apply Filter
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}

      {/* History List */}
      {!loading && historyData.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-gray-500">No data found for the selected date range</p>
        </div>
      )}

      {!loading && historyData.length > 0 && (
        <div className="space-y-6">
          {historyData.map((dayData) => (
            <div key={dayData.date} className="card">
              {/* Date Header */}
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">
                  {formatDate(dayData.date)}
                </h2>
                {dayData.maxUpvotes > 0 && (
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                    🏆 {dayData.maxUpvotes} upvotes
                  </span>
                )}
              </div>

              {/* Dishes for this date */}
              {dayData.maxUpvotes === 0 ? (
                <p className="text-gray-500 text-sm">No ratings with upvotes for this date</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {dayData.dishes.map((dish, index) => (
                    <div
                      key={dish.id}
                      className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4 border-l-4 border-purple-500"
                    >
                      {/* Photo */}
                      {dish.photoUrl && (
                        <div className="w-full h-40 mb-3">
                          <img
                            src={dish.photoUrl}
                            alt={dish.dishName}
                            className="w-full h-full object-cover rounded"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      )}

                      {/* Dish Info */}
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-gray-900 text-lg">{dish.dishName}</h3>
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <svg
                              key={i}
                              className={`w-4 h-4 ${i < dish.rating ? 'text-yellow-500' : 'text-gray-300'}`}
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                      </div>

                      {/* Vote Stats */}
                      <div className="flex items-center space-x-4 mb-2 bg-white/50 rounded px-3 py-2">
                        <div className="flex items-center space-x-1 text-blue-600">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                          </svg>
                          <span className="font-bold">{dish.upvotes}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-red-500">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                          <span className="font-bold">{dish.downvotes}</span>
                        </div>
                        <div className="ml-auto text-sm">
                          <span className="text-gray-600">{dish._count?.comments || 0} comments</span>
                        </div>
                      </div>

                      {/* Review */}
                      {dish.review && (
                        <p className="text-sm text-gray-700 italic line-clamp-2 mb-2">
                          "{dish.review}"
                        </p>
                      )}

                      {/* Student */}
                      {dish.student && (
                        <p className="text-xs text-gray-500">
                          by {dish.student.name} ({dish.student.studentId})
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
