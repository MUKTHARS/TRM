'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, ArrowRight, ArrowLeft, CheckCircle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api';

const resetPasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be less than 128 characters')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  useEffect(() => {
    if (!token) {
      toast.error('Invalid or missing reset link. Please request a new password reset.');
    }
  }, [token]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      toast.error('Invalid or missing reset link.');
      return;
    }
    setIsLoading(true);
    try {
      await apiClient.post('/auth/password-reset/confirm', {
        token,
        newPassword: data.newPassword,
      });
      setIsSuccess(true);
      toast.success('Your password has been reset. You can now sign in.');
      setTimeout(() => router.push('/login'), 2000);
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to reset password. The link may have expired.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 p-8 max-w-md w-full text-center">
            <h2 className="text-xl font-bold text-emerald-900 mb-2">Invalid reset link</h2>
            <p className="text-emerald-700 mb-6">This link is invalid or has expired. Please request a new password reset.</p>
            <Link href="/forgot-password" className="text-amber-600 hover:text-amber-700 font-medium">
              Request new reset link
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (isSuccess) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 p-8 max-w-md w-full text-center">
            <div className="w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-bold text-emerald-900 mb-2">Password reset successful</h2>
            <p className="text-emerald-700 mb-6">Redirecting you to sign in...</p>
            <Link href="/login" className="inline-flex items-center text-emerald-700 hover:text-amber-600 font-medium">
              <ArrowRight className="mr-2 w-4 h-4" /> Go to sign in
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-8 py-6 border-b border-emerald-500">
              <h2 className="text-2xl font-bold text-white text-center">Set new password</h2>
              <p className="text-emerald-100 text-center mt-2">Enter your new password below</p>
            </div>
            <div className="px-8 py-8">
              <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-emerald-900 mb-2">
                    New password
                  </label>
                  <div className="relative">
                    <input
                      {...register('newPassword')}
                      type="password"
                      autoComplete="new-password"
                      className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-emerald-900"
                      placeholder="At least 8 characters, upper, lower, number"
                    />
                    <Lock className="absolute left-3 top-3.5 h-5 w-5 text-amber-500" />
                  </div>
                  {errors.newPassword && (
                    <p className="mt-1 text-sm text-amber-600">{errors.newPassword.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-emerald-900 mb-2">
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      {...register('confirmPassword')}
                      type="password"
                      autoComplete="new-password"
                      className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-emerald-900"
                      placeholder="Re-enter your new password"
                    />
                    <Lock className="absolute left-3 top-3.5 h-5 w-5 text-amber-500" />
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-amber-600">{errors.confirmPassword.message}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-emerald-700">
                  <Shield className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Use at least 8 characters with uppercase, lowercase and a number.</span>
                </div>
                <div className="pt-4">
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold py-4 px-6 rounded-xl"
                    size="lg"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center">
                        <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                        Resetting...
                      </span>
                    ) : (
                      <>Reset password <ArrowRight className="ml-2 w-5 h-5 inline" /></>
                    )}
                  </Button>
                </div>
              </form>
              <div className="mt-6 text-center">
                <Link href="/login" className="inline-flex items-center text-sm font-medium text-emerald-700 hover:text-amber-600">
                  <ArrowLeft className="mr-2 w-4 h-4" /> Back to sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
        </div>
      </MainLayout>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}
