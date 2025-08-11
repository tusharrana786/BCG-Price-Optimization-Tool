import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axiosClient from '../../lib/axiosClient';
import { Button } from '../ui/button';
import { toast } from 'sonner';
import { HiCheckCircle, HiXCircle } from 'react-icons/hi';
import { FaSpinner } from 'react-icons/fa';

export function VerifyScreen() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const navigate = useNavigate();

  const token = searchParams.get('token');

  useEffect(() => {
    const verifyUser = async () => {
      if (!token) {
        setStatus('error');
        toast('Verification failed', {
          description: 'Invalid or missing token',
          style: { backgroundColor: '#DC2626', color: 'white' },
        });
        return;
      }

      try {
        await axiosClient.post('/account/verify/', null, {
          headers: {
            'Authorization': token,
            'Content-Type': undefined,
          },
        });

        setStatus('success');
        toast('Verification successful!', {
          style: { backgroundColor: '#16a34a', color: 'white' },
        });
      } catch (err: any) {
        setStatus('error');
        toast('Verification failed', {
          description: err.response?.data?.msg || 'Token invalid or expired',
          style: { backgroundColor: '#DC2626', color: 'white' },
        });
      }
    };

    verifyUser();
  }, [token]);

  return (
    <div className="max-w-md w-full mx-auto mt-20 px-6 py-10 bg-white shadow-xl rounded-lg text-center space-y-6">
      {status === 'verifying' && (
        <div className="flex items-center justify-center space-x-2">
          <FaSpinner className="w-5 h-5 animate-spin text-blue-500" />
          <span className="text-sm text-slate-700 font-medium">Verifying your account...</span>
        </div>
      )}

      {status === 'success' && (
        <>
          <HiCheckCircle className="w-12 h-12 text-green-600 mx-auto" />
          <h2 className="text-xl font-semibold text-green-600">Your account has been verified!</h2>
          <p className="text-sm text-slate-600">You can now log in with your credentials.</p>
          <Button
            onClick={() => navigate('/login')}
            className="w-full h-11 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg"
          >
            Go to Login
          </Button>
        </>
      )}

      {status === 'error' && (
        <>
          <HiXCircle className="w-12 h-12 text-red-600 mx-auto" />
          <h2 className="text-xl font-semibold text-red-600">Verification Failed</h2>
          <p className="text-sm text-slate-600">
            The verification link is invalid or has expired. Please try again.
          </p>
          <Button
            onClick={() => navigate('/')}
            className="w-full h-11 bg-gradient-to-r from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700 text-white rounded-lg"
          >
            Go to Home
          </Button>
        </>
      )}
    </div>
  );
}
