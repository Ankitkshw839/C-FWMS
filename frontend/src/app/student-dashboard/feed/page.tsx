"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Student {
  id: number;
  name: string;
  studentId: string;
}

interface Vote {
  studentId: number;
  voteType: 'UPVOTE' | 'DOWNVOTE';
}

interface Comment {
  id: number;
  comment: string;
  createdAt: string;
  student: {
    name: string;
    studentId: string;
  };
}

interface Rating {
  id: number;
  dishName: string;
  rating: number;
  review: string | null;
  photoUrl: string | null;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  student: Student;
  votes: Vote[];
  comments: Comment[];
  _count: {
    votes: number;
    comments: number;
  };
}

export default function PublicFeedPage() {
  const router = useRouter();
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [commentText, setCommentText] = useState<{ [key: number]: string }>({});
  const [showComments, setShowComments] = useState<{ [key: number]: boolean }>({});
  const [currentStudentId, setCurrentStudentId] = useState<number | null>(null);

  useEffect(() => {
    // Get current student info from token
    const token = localStorage.getItem('studentToken');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setCurrentStudentId(payload.id);
      } catch (error) {
        console.error('Failed to parse token:', error);
      }
    }
    
    fetchFeed();
  }, [page]);

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/students/feed?page=${page}&limit=10`);
      const data = await response.json();
      
      if (data.success) {
        setRatings(data.data.ratings);
        setTotalPages(data.data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Failed to fetch feed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (ratingId: number, voteType: 'UPVOTE' | 'DOWNVOTE') => {
    const token = localStorage.getItem('studentToken');
    if (!token) {
      alert('Please login to vote');
      router.push('/student-login');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/students/ratings/${ratingId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ voteType })
      });

      const data = await response.json();
      
      if (data.success) {
        // Update the rating in the local state
        setRatings(prev => prev.map(r => 
          r.id === ratingId 
            ? { ...r, upvotes: data.data.rating.upvotes, downvotes: data.data.rating.downvotes }
            : r
        ));
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Vote failed:', error);
      alert('Failed to vote');
    }
  };

  const handleAddComment = async (ratingId: number) => {
    const token = localStorage.getItem('studentToken');
    if (!token) {
      alert('Please login to comment');
      router.push('/student-login');
      return;
    }

    const comment = commentText[ratingId]?.trim();
    if (!comment) return;

    try {
      const response = await fetch(`http://localhost:5000/api/students/ratings/${ratingId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ comment })
      });

      const data = await response.json();
      
      if (data.success) {
        // Refresh feed to get updated comments
        await fetchFeed();
        setCommentText(prev => ({ ...prev, [ratingId]: '' }));
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Comment failed:', error);
      alert('Failed to add comment');
    }
  };

  const getUserVote = (rating: Rating): 'UPVOTE' | 'DOWNVOTE' | null => {
    if (!currentStudentId) return null;
    const vote = rating.votes.find(v => v.studentId === currentStudentId);
    return vote ? vote.voteType : null;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading && ratings.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-700 text-lg">Loading feed...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-normal text-gray-900">Community Feed</h1>
              <p className="text-gray-600 text-sm">See what everyone is saying about the food</p>
            </div>
            <Link
              href="/student-dashboard"
              className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded font-medium text-sm transition-colors"
            >
              Back to Portal
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Feed */}
        <div className="space-y-4">
          {ratings.map((rating) => {
            const userVote = getUserVote(rating);
            const netVotes = rating.upvotes - rating.downvotes;

            return (
              <div key={rating.id} className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                      {rating.student.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-gray-900 font-medium">{rating.student.name}</div>
                      <div className="text-gray-600 text-sm">{rating.student.studentId} • {formatDate(rating.createdAt)}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`w-4 h-4 ${i < rating.rating ? 'text-blue-600' : 'text-gray-300'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>

                {/* Dish Name */}
                <h3 className="text-xl font-medium text-gray-900 mb-2">{rating.dishName}</h3>

                {/* Review */}
                {rating.review && (
                  <p className="text-gray-700 mb-4">{rating.review}</p>
                )}

                {/* Photo */}
                {rating.photoUrl && (
                  <div className="w-full max-w-md mx-auto aspect-square mb-4">
                    <img
                      src={rating.photoUrl}
                      alt={rating.dishName}
                      className="w-full h-full object-cover rounded"
                    />
                  </div>
                )}

                {/* Vote & Comment Bar */}
                <div className="flex items-center space-x-6 py-4 border-t border-gray-200">
                  {/* Upvote */}
                  <button
                    onClick={() => handleVote(rating.id, 'UPVOTE')}
                    className={`flex items-center space-x-2 ${
                      userVote === 'UPVOTE' ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
                    } transition`}
                  >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium">{rating.upvotes}</span>
                  </button>

                  {/* Downvote */}
                  <button
                    onClick={() => handleVote(rating.id, 'DOWNVOTE')}
                    className={`flex items-center space-x-2 ${
                      userVote === 'DOWNVOTE' ? 'text-red-600' : 'text-gray-600 hover:text-red-600'
                    } transition`}
                  >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium">{rating.downvotes}</span>
                  </button>

                  {/* Net Score */}
                  <div className={`text-sm font-medium ${netVotes > 0 ? 'text-green-600' : netVotes < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                    {netVotes > 0 ? '+' : ''}{netVotes}
                  </div>

                  {/* Comments Toggle */}
                  <button
                    onClick={() => setShowComments(prev => ({ ...prev, [rating.id]: !prev[rating.id] }))}
                    className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition ml-auto"
                  >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium">{rating.comments.length}</span>
                  </button>
                </div>

                {/* Comments Section */}
                {showComments[rating.id] && (
                  <div className="mt-4 space-y-4 border-t border-gray-200 pt-4">
                    {/* Add Comment */}
                    <div className="flex space-x-3">
                      <input
                        type="text"
                        value={commentText[rating.id] || ''}
                        onChange={(e) => setCommentText(prev => ({ ...prev, [rating.id]: e.target.value }))}
                        placeholder="Add a comment..."
                        className="flex-1 border border-gray-300 rounded px-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleAddComment(rating.id);
                          }
                        }}
                      />
                      <button
                        onClick={() => handleAddComment(rating.id)}
                        className="bg-blue-600 text-white px-6 py-2 rounded font-medium hover:bg-blue-700 transition"
                      >
                        Post
                      </button>
                    </div>

                    {/* Comment List */}
                    {rating.comments.map((comment) => (
                      <div key={comment.id} className="flex space-x-3 bg-gray-50 rounded p-3 border border-gray-200">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {comment.student.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-gray-900 font-medium text-sm">{comment.student.name}</span>
                            <span className="text-gray-600 text-xs">{formatDate(comment.createdAt)}</span>
                          </div>
                          <p className="text-gray-700 text-sm">{comment.comment}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center space-x-4 mt-8">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              Previous
            </button>
            <span className="text-gray-700 font-medium">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
