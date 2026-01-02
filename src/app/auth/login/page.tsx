'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth';
import { toast } from 'react-hot-toast';


const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuthStore();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      rememberMe: false,
    },
  });

  // Watch for unverified email errors and redirect immediately
  React.useEffect(() => {
    if (error) {
      if (
        error.includes('not verified') ||
        error.includes('verify your email') ||
        error.includes('EMAIL_NOT_VERIFIED')
      ) {
        const email = getValues('email');
        if (email) {
          toast.error('Email not verified. Redirecting...');
          router.push(`/auth/verify-email?email=${encodeURIComponent(email)}`);
        }
      }
    }
  }, [error, router, getValues]);

  const onSubmit = async (data: LoginFormData) => {
    try {
      clearError();
      await login(data.email, data.password, data.rememberMe);

      // Get user from store after successful login
      const { user } = useAuthStore.getState();

      // Normalize roles to uppercase strings for consistent comparison
      const roles = (user?.roles || []).map(r => String(r).toUpperCase());

      // Determine redirect based on user role
      let redirectPath = '/account/dashboard'; // Default for customers

      if (roles.some(r => r === 'ADMIN' || r === 'MANAGER')) {
        redirectPath = '/dashboard'; // Admin/Manager dashboard
      } else if (roles.includes('STAFF')) {
        redirectPath = '/dashboard'; // Staff dashboard
      } else if (roles.includes('CUSTOMER')) {
        redirectPath = '/account/dashboard'; // Customer dashboard
      }

      // Show personalized welcome message
      const firstName = user?.firstName || 'User';
      const rolePrefix = roles.includes('ADMIN') ? 'Admin ' :
        roles.includes('MANAGER') ? 'Manager ' :
          roles.includes('STAFF') ? '' : '';
      toast.success(`Welcome back, ${rolePrefix}${firstName}!`);

      // Redirect to appropriate dashboard
      router.push(redirectPath);
    } catch (error: any) {
      alert(error)
      // Check if email verification is required
      console.log('Login Error Caught:', error);
      console.log('Error Code:', error.response?.data?.code);
      console.log('Error Message:', error.message);

      // Check code or message content (just in case code isn't propagated correctly)
      if (
        error.response?.data?.code === 'EMAIL_NOT_VERIFIED' ||
        error.response?.code === 'EMAIL_NOT_VERIFIED' ||
        error?.code === 'EMAIL_NOT_VERIFIED' ||
        error.message?.includes('not verified') ||
        error.response?.data?.message?.includes('not verified') ||
        error.response?.data?.message?.includes('verify your email')
      ) {
        toast.error('Email not verified. Redirecting to verification...');
        const emailToVerify = data.email;
        router.push(`/auth/verify-email?email=${encodeURIComponent(emailToVerify)}`);
        return;
      }
      // Other errors are handled by the store and displayed via toast
    }
  };

  if (error) {
    console.log('Render Error:', error);
    console.log('Render UnverifiedEmail:', unverifiedEmail);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center space-x-2 mb-8">
          <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">PM</span>
          </div>
          <span className="text-2xl font-bold text-emerald-900">
            Precious Metals
          </span>
        </Link>

        <div className="text-center">
          <h2 className="text-3xl font-bold text-emerald-900">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm text-emerald-700">
            Sign in to your account to continue trading
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-lg sm:px-10 border border-emerald-100">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Email */}
            <div>
              <label htmlFor="email" className="form-label text-emerald-800">
                Email address
              </label>
              <div className="relative">
                <input
                  {...register('email')}
                  type="email"
                  autoComplete="email"
                  className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                  placeholder="Enter your email"
                />
                <Mail className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
              </div>
              {errors.email && (
                <p className="form-error text-amber-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="form-label text-emerald-800">
                Password
              </label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="form-input pl-10 pr-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                  placeholder="Enter your password"
                />
                <Lock className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
                <button
                  type="button"
                  className="absolute right-3 top-2.5 text-amber-500 hover:text-amber-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="form-error text-amber-600">{errors.password.message}</p>
              )}
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  {...register('rememberMe')}
                  type="checkbox"
                  className="h-4 w-4 text-amber-500 focus:ring-amber-500 border-emerald-300 rounded"
                />
                <label htmlFor="rememberMe" className="ml-2 block text-sm text-emerald-800">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <Link
                  href="/auth/forgot-password"
                  className="font-medium text-amber-600 hover:text-amber-700"
                >
                  Forgot your password?
                </Link>
              </div>
            </div>

            {/* Error message */}
            {/* Error message */}
            {error && (
              <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
                <p className="text-sm text-amber-800">{error}</p>
              </div>
            )}

            {/* Verification Link - Shown when email is unverified */}
            {(unverifiedEmail || (error && (error.includes('not verified') || error.includes('verify your email')))) && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mt-4">
                <p className="text-sm text-blue-800 mb-2">
                  Your email needs verification to access your account.
                </p>
                <Link
                  href={`/auth/verify-email?email=${encodeURIComponent(unverifiedEmail || getValues('email'))}`}
                  className="text-sm font-bold text-blue-600 hover:text-blue-800 underline flex items-center"
                >
                  Click here to verify your email <ArrowRight className="ml-1 w-3 h-3" />
                </Link>
              </div>
            )}

            {/* Submit button */}
            <div>
              <Button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-600 text-white"
                size="lg"
                loading={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
                {!isLoading && <ArrowRight className="ml-2 w-4 h-4" />}
              </Button>
            </div>
          </form>

          {/* Divider */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-emerald-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-emerald-500">Or</span>
              </div>
            </div>
          </div>

          {/* Sign up link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-emerald-700">
              Don't have an account?{' '}
              <Link
                href="/auth/register"
                className="font-medium text-amber-600 hover:text-amber-700"
              >
                Sign up now
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}