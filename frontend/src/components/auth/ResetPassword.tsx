import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { toast } from 'sonner';
import axiosClient from '@/lib/axiosClient';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

type ResetFormData = {
  password: string;
  confirmPassword: string;
};

export function ResetPasswordForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<ResetFormData>({ mode: 'onChange' });

  const token = params.get('token'); // Extract token from query param

  const onSubmit = async (data: ResetFormData) => {
    if (!token) {
      toast('Invalid reset link', { style: { backgroundColor: '#DC2626', color: 'white' } });
      return;
    }

    setIsLoading(true);
    try {
      await axiosClient.post(
        '/auth/resetPassword',
        { password: data.password },
        { headers: { 'x-reset-token': token } }
      );

      toast('Password reset successful!', {
        style: { backgroundColor: '#16a34a', color: 'white' },
      });

      navigate('/login');
    } catch (error: any) {
      toast('Reset failed', {
        description: error.response?.data?.msg || 'An error occurred.',
        style: { backgroundColor: '#DC2626', color: 'white' },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const password = watch('password');
  const confirmPassword = watch('confirmPassword');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-md mx-auto">
      <div className="space-y-4">
        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password">New Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              className={`pl-10 pr-10 h-12 ${errors.password ? 'border-red-300' : ''}`}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Minimum 8 characters' },
                validate: {
                  hasUpper: v => /[A-Z]/.test(v) || 'Must include an uppercase letter',
                  hasLower: v => /[a-z]/.test(v) || 'Must include a lowercase letter',
                  hasNumber: v => /\d/.test(v) || 'Must include a number',
                },
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="••••••••"
              className={`pl-10 pr-10 h-12 ${errors.confirmPassword ? 'border-red-300' : ''}`}
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: value => value === password || 'Passwords do not match',
              })}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-sm text-red-600">{errors.confirmPassword.message}</p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        disabled={!isValid || isLoading}
        className="w-full h-12 bg-blue-600 text-white hover:bg-blue-700"
      >
        {isLoading ? 'Resetting...' : 'Reset Password'}
      </Button>
    </form>
  );
}
