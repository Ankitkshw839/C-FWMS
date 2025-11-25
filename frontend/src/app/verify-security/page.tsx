'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import api from '@/lib/api';

export default function VerifySecurityPage() {
  const [securityKey, setSecurityKey] = useState('');
  const [selectedRole, setSelectedRole] = useState<'ADMIN' | 'STAFF' | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);

    // Check if user has already verified security key
    const isVerified = localStorage.getItem('securityVerified');
    if (isVerified === 'true') {
      router.push('/dashboard');
    }
  }, [router]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedRole) {
      setError('Please select your role first');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/verify-security-key', {
        securityKey: securityKey.trim(),
        role: selectedRole
      });

      console.log('Verification response:', response);

      // api interceptor returns response.data, so check response.success directly
      if (response.success) {
        // Update user data with verified role
        const updatedUser = {
          ...user,
          role: selectedRole
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        // Mark as verified
        localStorage.setItem('securityVerified', 'true');
        
        console.log('Redirecting to dashboard...');
        
        // Force redirect
        window.location.href = '/dashboard';
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      setError(err.message || 'Invalid security key');
      setSecurityKey('');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('securityVerified');
    router.push('/login');
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen flex bg-black">
      {/* Left side - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <Image
          src="/img1.png"
          alt="Security"
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Right side - Security Key Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-black">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent mb-2">
              Security Verification
            </h1>
            <p className="text-gray-400">
              Welcome, <span className="text-white font-semibold">{user.name}</span>
            </p>
          </div>

          {/* Security Key Card */}
          <div className="bg-gray-900 rounded-2xl p-8 shadow-2xl border border-gray-800">
            <form onSubmit={handleVerify} className="space-y-6">
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3">
                  <p className="text-red-400 text-sm text-center">{error}</p>
                </div>
              )}

              {/* Role Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Select Your Role
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('ADMIN')}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      selectedRole === 'ADMIN'
                        ? 'border-cyan-400 bg-cyan-400/10 shadow-lg shadow-cyan-400/20'
                        : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex flex-col items-center space-y-2">
                      <svg className="w-8 h-8 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      <span className={`font-semibold ${selectedRole === 'ADMIN' ? 'text-cyan-400' : 'text-gray-400'}`}>
                        ADMIN
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('STAFF')}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      selectedRole === 'STAFF'
                        ? 'border-teal-400 bg-teal-400/10 shadow-lg shadow-teal-400/20'
                        : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex flex-col items-center space-y-2">
                      <svg className="w-8 h-8 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span className={`font-semibold ${selectedRole === 'STAFF' ? 'text-teal-400' : 'text-gray-400'}`}>
                        STAFF
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Security Key Input - Only show when role is selected */}
              {selectedRole && (
                <div className="animate-fadeIn">
                  <div className="bg-gradient-to-r from-cyan-400/10 to-teal-400/10 border border-cyan-400/30 rounded-lg p-4 mb-4">
                    <p className="text-sm text-gray-300 text-center">
                      Enter your {selectedRole === 'ADMIN' ? 'Administrator' : 'Staff'} security key to continue
                    </p>
                  </div>

                  <div>
                    <label htmlFor="securityKey" className="block text-sm font-medium text-gray-300 mb-2">
                      Security Key
                    </label>
                    <input
                      type="password"
                      id="securityKey"
                      value={securityKey}
                      onChange={(e) => setSecurityKey(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent text-center text-2xl tracking-widest"
                      placeholder="• • • • •"
                      required
                      maxLength={5}
                      autoFocus
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !selectedRole || securityKey.length === 0}
                className="w-full bg-gradient-to-r from-cyan-400 to-teal-400 text-gray-900 font-semibold py-3 rounded-lg hover:from-cyan-500 hover:to-teal-500 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </button>
            </form>

            {/* Help Text */}
            <div className="mt-6 pt-6 border-t border-gray-800">
              <p className="text-xs text-gray-500 text-center">
                Contact your system administrator if you don't have your security key
              </p>
            </div>
          </div>

          {/* Logout Option */}
          <div className="mt-6 text-center">
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-cyan-400 text-sm transition duration-200"
            >
              ← Logout and return to login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
