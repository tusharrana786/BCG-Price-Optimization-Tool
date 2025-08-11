import { useForm } from 'react-hook-form';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';
import axiosClient from '../../lib/axiosClient';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

export function ForgotPasswordForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({
    mode: 'onChange'
  });

  const onSubmit = async (data: { email: string }) => {
    try {
      await axiosClient.post('/auth/forgetPassword', { email: data.email });
      toast('Reset link sent!', {
        description: 'Please check your email for further instructions.',
        style: { backgroundColor: '#16a34a', color: 'white' },
      });
    } catch (error: any) {
      toast('Failed to send reset link', {
        description: error.response?.data?.msg || 'An error occurred.',
        style: { backgroundColor: '#DC2626', color: 'white' },
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-md mx-auto">
      <div className="space-y-2">
        <Label htmlFor="email">Enter your registered email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            className={`pl-10 h-12 ${errors.email ? 'border-red-300' : ''}`}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Enter a valid email address',
              },
            })}
          />
        </div>
        {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:scale-100">
        {isSubmitting ? 'Sending...' : 'Send Reset Link'}
      </Button>
    </form>
  );
}
