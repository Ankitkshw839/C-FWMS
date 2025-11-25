'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function ReportsPage() {
  const [topWasted, setTopWasted] = useState<any[]>([]);
  const [monthlyWaste, setMonthlyWaste] = useState<any>(null);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [mlPrediction, setMlPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  useEffect(() => {
    fetchReports();
  }, [selectedMonth]);

  const fetchReports = async () => {
    try {
      setRefreshing(true);
      const [wastedResp, monthlyResp, predictResp, mlResp] = await Promise.all([
        api.get('/reports/top-wasted-items?limit=5'),
        api.get(`/reports/monthly-waste?month=${selectedMonth}`),
        api.get('/reports/predict-demand'),
        api.get('/reports/ml-predictions')
      ]);
      setTopWasted(wastedResp.data);
      setMonthlyWaste(monthlyResp.data);
      setPredictions(predictResp.data.predictions);
      setMlPrediction(mlResp.data);
      setLastUpdated(new Date().toLocaleTimeString());
      console.log('📊 Reports Data Updated:', {
        monthlyWaste: monthlyResp.data.summary,
        mlPrediction: mlResp.data.prediction,
        topWasted: wastedResp.data.length
      });
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchReports();
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedMonth(e.target.value);
  };

  const handleCurrentMonth = () => {
    const now = new Date();
    setSelectedMonth(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const getMonthName = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-500 mt-1">
            ML-powered insights for {getMonthName(selectedMonth)}
            {lastUpdated && <span className="ml-2 text-xs">• Last updated: {lastUpdated}</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Month Selector */}
          <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2">
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <input
              type="month"
              value={selectedMonth}
              onChange={handleMonthChange}
              max={(() => {
                const now = new Date();
                return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
              })()}
              className="border-0 focus:ring-0 focus:outline-none text-gray-700 cursor-pointer"
            />
          </div>
          <button
            onClick={handleCurrentMonth}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Current Month
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <svg className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* ML Prediction Alert */}
      {mlPrediction && mlPrediction.prediction && (
        <div className={`card ${mlPrediction.prediction.tomorrowWastePercent > 15 ? 'bg-red-50 border-l-4 border-red-500' : mlPrediction.prediction.trend === 'decreasing' ? 'bg-green-50 border-l-4 border-green-500' : 'bg-blue-50 border-l-4 border-blue-500'}`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                Tomorrow's Waste Prediction
              </h3>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {mlPrediction.prediction.tomorrowWastePercent.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Trend: <span className={`font-semibold ${mlPrediction.prediction.trend === 'increasing' ? 'text-red-600' : mlPrediction.prediction.trend === 'decreasing' ? 'text-green-600' : 'text-blue-600'}`}>
                  {mlPrediction.prediction.trend.toUpperCase()}
                </span> • Confidence: {mlPrediction.prediction.confidence} (based on {mlPrediction.prediction.basedOnDays} days)
              </p>
            </div>
            <div className="ml-4">
              <span className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                mlPrediction.prediction.confidence === 'High' ? 'bg-blue-600 text-white' : 
                mlPrediction.prediction.confidence === 'Medium' ? 'bg-blue-400 text-white' : 
                'bg-blue-200 text-blue-800'
              }`}>
                {mlPrediction.prediction.confidence} Confidence
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Summary */}
      {monthlyWaste && (
        <>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm font-medium text-blue-800">
                  Monthly Summary: {monthlyWaste.month} • {monthlyWaste.summary.totalRecords} records
                </p>
              </div>
              <p className="text-xs text-blue-600">Updates automatically when you add data</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="card bg-white border-l-4 border-blue-500">
              <p className="text-sm text-gray-600">Total Waste This Month</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{monthlyWaste.summary.totalWaste.toFixed(2)} kg</p>
              <p className="text-xs text-gray-500 mt-1">Cumulative from {monthlyWaste.month}</p>
            </div>
            <div className="card bg-white border-l-4 border-blue-600">
              <p className="text-sm text-gray-600">Total Consumed</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{monthlyWaste.summary.totalConsumed.toFixed(2)} kg</p>
              <p className="text-xs text-gray-500 mt-1">Cumulative from {monthlyWaste.month}</p>
            </div>
            <div className="card bg-white border-l-4 border-blue-700">
              <p className="text-sm text-gray-600">Average Waste %</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{monthlyWaste.summary.avgWastePercent.toFixed(2)}%</p>
              <p className="text-xs text-gray-500 mt-1">Monthly average</p>
            </div>
          </div>
        </>
      )}

      {/* Waste Trend Chart */}
      {mlPrediction && mlPrediction.wasteHistory && mlPrediction.wasteHistory.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">14-Day Waste Trend (ML Analysis)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={mlPrediction.wasteHistory}>
              <defs>
                <linearGradient id="colorWaste" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} angle={-45} textAnchor="end" height={80} />
              <YAxis tick={{ fontSize: 12 }} label={{ value: 'Waste %', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Area type="monotone" dataKey="wastePercent" stroke="#3b82f6" fillOpacity={1} fill="url(#colorWaste)" name="Waste %" />
            </AreaChart>
          </ResponsiveContainer>
          <p className="text-sm text-gray-600 mt-2 text-center">
            Trend: <span className="font-semibold">{mlPrediction.prediction.trend}</span> • 
            Avg: {mlPrediction.insights.avgDailyWaste.toFixed(1)}%
          </p>
        </div>
      )}

      {/* Meal Performance & Top Wasted Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Meal Waste Analysis */}
        {mlPrediction && mlPrediction.mealWasteAnalysis && mlPrediction.mealWasteAnalysis.length > 0 && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Meal Type Performance</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mlPrediction.mealWasteAnalysis}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mealType" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgWastePercent" fill="#3b82f6" name="Avg Waste %" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="bg-green-50 p-2 rounded">
                <p className="text-xs text-gray-600">Best Performing</p>
                <p className="font-semibold text-green-700">{mlPrediction.insights.bestPerformingMeal}</p>
              </div>
              <div className="bg-red-50 p-2 rounded">
                <p className="text-xs text-gray-600">Needs Improvement</p>
                <p className="font-semibold text-red-700">{mlPrediction.insights.worstPerformingMeal}</p>
              </div>
            </div>
          </div>
        )}

        {/* Top Wasted Items */}
        {topWasted.length > 0 && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Top 5 Wasted Items</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topWasted}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="itemName" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" height={80} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="totalWaste" fill="#60a5fa" name="Total Waste (kg)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Optimal Preparation Recommendations */}
      {mlPrediction && mlPrediction.optimalPreparations && mlPrediction.optimalPreparations.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Optimal Preparation Quantities (Top 5 Items)</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Item Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Current Avg</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Recommended</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Buffer</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {mlPrediction.optimalPreparations.map((item: any, idx: number) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{item.itemName}</td>
                    <td className="py-3 px-4">{item.currentAvg} kg</td>
                    <td className="py-3 px-4 text-blue-600 font-semibold">{item.recommended} kg</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">{item.buffer}</span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {item.recommended > item.currentAvg ? 'Increase' : item.recommended < item.currentAvg ? 'Decrease' : 'Maintain'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Smart Recommendations */}
      {mlPrediction && mlPrediction.recommendations && mlPrediction.recommendations.length > 0 && (
        <div className="card bg-white border-l-4 border-blue-600">
          <div className="flex items-center mb-4">
            <svg className="w-6 h-6 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <h2 className="text-lg font-semibold text-gray-900">AI-Powered Recommendations</h2>
          </div>
          <div className="space-y-3">
            {mlPrediction.recommendations.map((rec: any, idx: number) => (
              <div key={idx} className={`p-4 rounded-lg ${
                rec.priority === 'high' ? 'bg-red-50 border-l-4 border-red-500' : 
                rec.priority === 'medium' ? 'bg-yellow-50 border-l-4 border-yellow-500' : 
                'bg-green-50 border-l-4 border-green-500'
              }`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-1 text-xs rounded font-semibold ${
                        rec.priority === 'high' ? 'bg-red-200 text-red-800' : 
                        rec.priority === 'medium' ? 'bg-yellow-200 text-yellow-800' : 
                        'bg-green-200 text-green-800'
                      }`}>
                        {rec.priority.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-600 font-medium">{rec.type.replace(/_/g, ' ').toUpperCase()}</span>
                    </div>
                    <p className="text-sm text-gray-800">{rec.message}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      <strong>Action:</strong> {rec.action}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Demand Predictions Table */}
      {predictions.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Tomorrow's Demand Predictions (7-Day Moving Average)</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Meal Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Item Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Predicted Quantity</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Based On</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {predictions.map((pred, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded">{pred.mealType}</span>
                    </td>
                    <td className="py-3 px-4">{pred.itemName}</td>
                    <td className="py-3 px-4 font-medium">{pred.predictedQuantity} {pred.unit}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{pred.basedOnDays} days</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-sm rounded ${
                        pred.confidence === 'High' ? 'bg-blue-600 text-white' : 
                        pred.confidence === 'Medium' ? 'bg-blue-400 text-white' : 
                        'bg-blue-200 text-blue-800'
                      }`}>
                        {pred.confidence}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* No Data Message */}
      {(!mlPrediction || mlPrediction.prediction.basedOnDays === 0) && (
        <div className="card text-center py-12">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="text-gray-600 text-lg">Not enough data for ML predictions</p>
          <p className="text-gray-500 text-sm mt-2">Start adding daily preparation, consumption, and waste data to enable AI-powered insights</p>
        </div>
      )}
    </div>
  );
}
