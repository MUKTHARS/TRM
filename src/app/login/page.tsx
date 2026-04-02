'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserRole } from '@/types';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart';
import { toast } from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading, error, clearError } = useAuthStore();
  const { mergeLocalCart } = useCartStore();

  // Get returnUrl from query parameters
  const returnUrl = searchParams.get('returnUrl');

  // Validate returnUrl to prevent open redirect vulnerabilities
  const isValidReturnUrl = (url: string | null): boolean => {
    if (!url) return false;
    // Only allow relative URLs (starting with /)
    if (!url.startsWith('/')) return false;
    // Prevent protocol-relative URLs (//example.com)
    if (url.startsWith('//')) return false;
    return true;
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      clearError();
      await login(data.email, data.password, data.rememberMe);
      
      // Merge guest cart with user cart after login
      await mergeLocalCart();
      
      toast.success('Welcome back to Titan Forge Metals!');

      // Check if there's a valid return URL first
      if (isValidReturnUrl(returnUrl)) {
        router.push(decodeURIComponent(returnUrl!));
        return;
      }

      // Fall back to role-based redirect
      const user = useAuthStore.getState().user;

      if (user?.roles.includes(UserRole.STAFF)) {
        router.push('/dashboard/orders');
      } else if (user?.roles.some(role => [UserRole.ADMIN, UserRole.MANAGER].includes(role))) {
        router.push('/dashboard');
      } else {
        router.push('/account/profile');
      }
    } catch (error) {
      // Error is handled by the store and displayed via toast
    }
  };

  return (
    <MainLayout>
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-500 border border-gray-100">
          <div className="p-8 sm:p-10 flex flex-col justify-center">
            <div className="mb-10">
              <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">Welcome Back</h1>
              <p className="text-gray-500 text-center">Please enter your details to sign in.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Email */}
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 ml-1">
                  Email Address
                </label>
                <div className="relative group/input">
                  <input
                    {...register('email')}
                    type="email"
                    autoComplete="email"
                    className="w-full px-5 py-3.5 pl-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300"
                    placeholder="Enter your email"
                  />
                  <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within/input:text-emerald-500 transition-colors" />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-500 ml-1 animate-in slide-in-from-left-2">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 ml-1">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative group/input">
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="w-full px-5 py-3.5 pl-12 pr-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300"
                    placeholder="Enter your password"
                  />
                  <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within/input:text-emerald-500 transition-colors" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-gray-400 hover:text-emerald-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-500 ml-1 animate-in slide-in-from-left-2">{errors.password.message}</p>
                )}
              </div>

              {/* Remember me */}
              <div className="flex items-center pt-1">
                <label className="flex items-center cursor-pointer group/check select-none">
                  <div className="relative flex items-center">
                    <input
                      {...register('rememberMe')}
                      type="checkbox"
                      className="peer sr-only"
                    />
                    <div className="w-5 h-5 border-2 border-gray-300 rounded bg-white peer-checked:bg-emerald-500 peer-checked:border-emerald-500 transition-all flex items-center justify-center">
                      <svg className="w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 12 12" fill="none">
                        <path d="M10 3L4.5 8.5L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <span className="ml-2.5 text-sm text-gray-600 group-hover/check:text-gray-900 transition-colors">
                      Remember me for 30 days
                    </span>
                  </div>
                </label>
              </div>

              {/* Error message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 animate-in shake">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {/* Submit button */}
              <Button
                type="submit"
                size="lg"
                className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:-translate-y-0.5 transition-all duration-300 rounded-xl py-6"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                {isLoading ? 'Signing in...' : 'Sign In'}
                {!isLoading && <ArrowRight className="ml-2 h-5 w-5" />}
              </Button>

              {/* Register link */}
              <div className="text-center pt-6 mt-6">
                <p className="text-sm text-gray-500">
                  Don't have an account?{' '}
                  <Link 
                    href={returnUrl ? `/register?returnUrl=${encodeURIComponent(returnUrl)}` : "/register"} 
                    className="text-emerald-600 hover:text-emerald-700 font-semibold transition-colors"
                  >
                    Create an account
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}