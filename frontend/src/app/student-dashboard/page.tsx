'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

interface Student {
  id: number;
  name: string;
  studentId: string;
  email?: string;
  phone?: string;
}

interface Rating {
  id: number;
  dishName: string;
  rating: number;
  review?: string;
  photoUrl?: string;
  date: string;
  createdAt: string;
}

interface Complaint {
  id: number;
  subject: string;
  description: string;
  photoUrl?: string;
  status: string;
  response?: string;
  createdAt: string;
}

export default function StudentDashboard() {
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [activeTab, setActiveTab] = useState<'rate' | 'complain' | 'history'>('rate');
  const [loading, setLoading] = useState(false);

  // Rating Form State
  const [ratingForm, setRatingForm] = useState({
    dishName: '',
    rating: 5,
    review: '',
    photoUrl: ''
  });

  // Complaint Form State
  const [complaintForm, setComplaintForm] = useState({
    subject: '',
    description: '',
    photoUrl: ''
  });

  // History State
  const [myRatings, setMyRatings] = useState<Rating[]>([]);
  const [myComplaints, setMyComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('studentToken');
    const userData = localStorage.getItem('studentUser');

    if (!token || !userData) {
      router.push('/student-login');
      return;
    }

    try {
      const user = JSON.parse(userData);
      setStudent(user);
      loadHistory();
    } catch (error) {
      console.error('Failed to parse user data:', error);
      router.push('/student-login');
    }
  }, [router]);

  const loadHistory = async () => {
    try {
      const token = localStorage.getItem('studentToken');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [profileRes, complaintsRes] = await Promise.all([
        fetch('http://localhost:5000/api/students/profile', { headers }),
        fetch('http://localhost:5000/api/students/complaints/my', { headers })
      ]);

      const profileData = await profileRes.json();
      const complaintsData = await complaintsRes.json();

      if (profileData.success) {
        setMyRatings(profileData.data?.recentRatings || []);
      }
      if (complaintsData.success) {
        setMyComplaints(complaintsData.data?.complaints || []);
      }
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const handleRatingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('studentToken');
      const response = await fetch('http://localhost:5000/api/students/ratings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(ratingForm)
      });
      const data = await response.json();
      
      if (data.success) {
        alert('✅ Thank you for rating! Your feedback has been submitted.');
        
        // Reset form
        setRatingForm({
          dishName: '',
          rating: 5,
          review: '',
          photoUrl: ''
        });

        loadHistory();
      } else {
        alert('❌ Failed to submit rating: ' + data.message);
      }
    } catch (error: any) {
      alert('❌ Failed to submit rating: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('studentToken');
      const response = await fetch('http://localhost:5000/api/students/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(complaintForm)
      });
      const data = await response.json();
      
      if (data.success) {
        alert('✅ Your complaint has been submitted. We will look into it.');
        
        // Reset form
        setComplaintForm({
          subject: '',
          description: '',
          photoUrl: ''
        });

        loadHistory();
      } else {
        alert('❌ Failed to submit complaint: ' + data.message);
      }
    } catch (error: any) {
      alert('❌ Failed to submit complaint: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('studentToken');
    localStorage.removeItem('studentUser');
    router.push('/student-login');
  };

  if (!student) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-teal-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-lg font-bold">{student?.name?.charAt(0) || 'S'}</span>
                </div>
                <div>
                  <h1 className="text-xl font-normal text-gray-900">Student Portal</h1>
                  <p className="text-gray-600 text-xs">{student.name}</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-5 py-2 text-blue-600 hover:bg-blue-50 rounded font-medium text-sm transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-6">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('rate')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'rate'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span>Rate Food</span>
              </div>
            </button>
            <Link
              href="/student-dashboard/feed"
              className={`px-6 py-4 text-sm font-medium border-b-2 border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300 transition-colors`}
            >
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                  <path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
                </svg>
                <span>Community Feed</span>
              </div>
            </Link>
            <button
              onClick={() => setActiveTab('complain')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'complain'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span>Submit Complaint</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'history'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <span>My History</span>
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8 max-w-5xl">
        {/* Tab Content */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-8">
            {/* Rate Food Tab */}
            {activeTab === 'rate' && (
              <form onSubmit={handleRatingSubmit} className="space-y-6">
                <div>
                  <h3 className="text-2xl font-normal text-gray-900 mb-2">Rate Today's Food</h3>
                  <p className="text-gray-600 text-sm">Share your experience and help improve our canteen</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dish Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={ratingForm.dishName}
                    onChange={(e) => setRatingForm({ ...ratingForm, dishName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded hover:border-gray-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    placeholder="e.g., Dal Fry, Chicken Biryani, Paneer Butter Masala"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rating <span className="text-red-600">*</span>
                  </label>
                  <div className="flex items-center space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingForm({ ...ratingForm, rating: star })}
                        className="p-1 rounded hover:bg-gray-100 transition-colors"
                      >
                        <svg className={`w-8 h-8 ${star <= ratingForm.rating ? 'text-blue-600' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                    ))}
                    <span className="ml-4 text-sm text-gray-700">
                      {ratingForm.rating} out of 5
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Review (Optional)
                  </label>
                  <textarea
                    value={ratingForm.review}
                    onChange={(e) => setRatingForm({ ...ratingForm, review: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded hover:border-gray-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 resize-none"
                    rows={3}
                    placeholder="Tell us what you liked or what could be improved..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Photo (Optional)
                  </label>
                  <div className="flex items-center space-x-3">
                    <label className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded hover:border-gray-400 cursor-pointer transition-colors">
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm text-gray-700">Attach Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              const img = new Image();
                              img.onload = () => {
                                const canvas = document.createElement('canvas');
                                const ctx = canvas.getContext('2d');
                                
                                // Resize to max 800x800 while maintaining aspect ratio
                                let width = img.width;
                                let height = img.height;
                                const maxSize = 800;
                                
                                if (width > height && width > maxSize) {
                                  height = (height * maxSize) / width;
                                  width = maxSize;
                                } else if (height > maxSize) {
                                  width = (width * maxSize) / height;
                                  height = maxSize;
                                }
                                
                                canvas.width = width;
                                canvas.height = height;
                                ctx?.drawImage(img, 0, 0, width, height);
                                
                                // Compress to JPEG with 0.7 quality
                                const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
                                setRatingForm({ ...ratingForm, photoUrl: compressedBase64 });
                              };
                              img.src = reader.result as string;
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                    {ratingForm.photoUrl && (
                      <span className="text-sm text-green-600 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Photo attached
                      </span>
                    )}
                  </div>
                  {ratingForm.photoUrl && (
                    <div className="mt-3 w-64 h-64 mx-auto">
                      <img src={ratingForm.photoUrl} alt="Preview" className="w-full h-full object-cover rounded border border-gray-200" />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  {loading ? 'Submitting...' : 'Submit Rating'}
                </button>
              </form>
            )}

            {/* Submit Complaint Tab */}
            {activeTab === 'complain' && (
              <form onSubmit={handleComplaintSubmit} className="space-y-6">
                <div>
                  <h3 className="text-2xl font-normal text-gray-900 mb-2">Submit a Complaint</h3>
                  <p className="text-gray-600 text-sm">Report any issues with food quality, hygiene, or service</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={complaintForm.subject}
                    onChange={(e) => setComplaintForm({ ...complaintForm, subject: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded hover:border-gray-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    placeholder="e.g., Food quality issue, Hygiene concern"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    required
                    value={complaintForm.description}
                    onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded hover:border-gray-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 resize-none"
                    rows={5}
                    placeholder="Please describe the issue in detail..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Photo Evidence (Optional)
                  </label>
                  <div className="flex items-center space-x-3">
                    <label className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded hover:border-gray-400 cursor-pointer transition-colors">
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm text-gray-700">Attach Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              const img = new Image();
                              img.onload = () => {
                                const canvas = document.createElement('canvas');
                                const ctx = canvas.getContext('2d');
                                
                                // Resize to max 800x800 while maintaining aspect ratio
                                let width = img.width;
                                let height = img.height;
                                const maxSize = 800;
                                
                                if (width > height && width > maxSize) {
                                  height = (height * maxSize) / width;
                                  width = maxSize;
                                } else if (height > maxSize) {
                                  width = (width * maxSize) / height;
                                  height = maxSize;
                                }
                                
                                canvas.width = width;
                                canvas.height = height;
                                ctx?.drawImage(img, 0, 0, width, height);
                                
                                // Compress to JPEG with 0.7 quality
                                const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
                                setComplaintForm({ ...complaintForm, photoUrl: compressedBase64 });
                              };
                              img.src = reader.result as string;
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                    {complaintForm.photoUrl && (
                      <span className="text-sm text-green-600 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Photo attached
                      </span>
                    )}
                  </div>
                  {complaintForm.photoUrl && (
                    <div className="mt-3 w-64 h-64 mx-auto">
                      <img src={complaintForm.photoUrl} alt="Evidence Preview" className="w-full h-full object-cover rounded border border-gray-200" />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  {loading ? 'Submitting...' : 'Submit Complaint'}
                </button>
              </form>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <div className="space-y-8">
                {/* My Ratings */}
                <div>
                  <h3 className="text-2xl font-normal text-gray-900 mb-4">My Ratings</h3>
                  {myRatings.length === 0 ? (
                    <p className="text-gray-600 text-sm">You haven't rated any dishes yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {myRatings.map((rating) => (
                        <div key={rating.id} className="bg-white rounded border border-gray-200 p-4 hover:shadow-sm transition-shadow">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{rating.dishName}</h4>
                            <div className="flex">
                              {Array.from({ length: rating.rating }).map((_, i) => (
                                <svg key={i} className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </div>
                          </div>
                          {rating.review && <p className="text-gray-700 text-sm mb-2">{rating.review}</p>}
                          {rating.photoUrl && (
                            <div className="w-64 h-64 mx-auto mt-2">
                              <img src={rating.photoUrl} alt={rating.dishName} className="w-full h-full object-cover rounded" />
                            </div>
                          )}
                          <p className="text-gray-500 text-xs mt-2">
                            {new Date(rating.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* My Complaints */}
                <div>
                  <h3 className="text-2xl font-normal text-gray-900 mb-4">My Complaints</h3>
                  {myComplaints.length === 0 ? (
                    <p className="text-gray-600 text-sm">No complaints submitted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {myComplaints.map((complaint) => (
                        <div key={complaint.id} className="bg-white rounded border border-gray-200 p-4 hover:shadow-sm transition-shadow">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{complaint.subject}</h4>
                            <span className={`px-3 py-1 rounded text-xs font-medium ${
                              complaint.status === 'RESOLVED' ? 'bg-green-50 text-green-700 border border-green-200' :
                              complaint.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                              complaint.status === 'REJECTED' ? 'bg-red-50 text-red-700 border border-red-200' :
                              'bg-gray-50 text-gray-700 border border-gray-200'
                            }`}>
                              {complaint.status}
                            </span>
                          </div>
                          <p className="text-gray-700 text-sm mb-2">{complaint.description}</p>
                          {complaint.photoUrl && (
                            <div className="w-64 h-64 mx-auto mt-2">
                              <img src={complaint.photoUrl} alt="Complaint" className="w-full h-full object-cover rounded" />
                            </div>
                          )}
                          {complaint.response && (
                            <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                              <p className="text-gray-900 text-sm"><strong className="text-blue-600">Response:</strong> {complaint.response}</p>
                            </div>
                          )}
                          <p className="text-gray-500 text-xs mt-2">
                            {new Date(complaint.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
