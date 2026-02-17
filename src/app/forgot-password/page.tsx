'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, ArrowRight, ArrowLeft, Shield, CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api';

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const email = watch('email');

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    try {
      await apiClient.post('/auth/password-reset/request', { email: data.email });
      setIsSubmitted(true);
      toast.success('If that email is registered, you will receive password reset instructions shortly.');
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to send reset instructions.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!email) return;
    setIsLoading(true);
    try {
      await apiClient.post('/auth/password-reset/request', { email });
      toast.success('If that email is registered, you will receive reset instructions again.');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to resend.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="hero-section"
        style={{
          background: `
            linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
            radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-800/15 via-transparent to-emerald-900/10"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Reset Your</span>
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                Password
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              {isSubmitted 
                ? "Check your email for password reset instructions"
                : "We'll send you instructions to reset your password securely"
              }
            </p>

            {/* Trust Indicators */}
            <div className="flex justify-center items-center gap-8 text-sm text-white">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-200" />
                <span>Secure Process</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-amber-200" />
                <span>Verified Email</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-200" />
                <span>Quick Recovery</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 overflow-hidden">
            {!isSubmitted ? (
              <>
                {/* Form Header */}
                <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-8 py-6 border-b border-emerald-500">
                  <h2 className="text-2xl font-bold text-white text-center">
                    Forgot Your Password?
                  </h2>
                  <p className="text-emerald-100 text-center mt-2">
                    Enter your email address and we'll send you reset instructions
                  </p>
                </div>

                {/* Form Content */}
                <div className="px-8 py-8">
                  <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
                    {/* Email */}
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-emerald-900 mb-2">
                        Email Address
                      </label>
                      <div className="relative">
                        <input
                          {...register('email')}
                          type="email"
                          autoComplete="email"
                          className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-emerald-900 shadow-sm placeholder-emerald-400"
                          placeholder="Enter your email address"
                        />
                        <Mail className="absolute left-3 top-3.5 h-5 w-5 text-amber-500" />
                      </div>
                      {errors.email && (
                        <p className="mt-1 text-sm text-amber-600">{errors.email.message}</p>
                      )}
                    </div>

                    {/* Submit button */}
                    <div className="pt-4">
                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
                        size="lg"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                            Sending Instructions...
                          </div>
                        ) : (
                          <div className="flex items-center justify-center">
                            Send Reset Instructions
                            <ArrowRight className="ml-2 w-5 h-5" />
                          </div>
                        )}
                      </Button>
                    </div>
                  </form>

                  {/* Back to login */}
                  <div className="mt-8 text-center">
                    <Link
                      href="/login"
                      className="inline-flex items-center text-sm font-medium text-emerald-700 hover:text-amber-600 transition-colors"
                    >
                      <ArrowLeft className="mr-2 w-4 h-4" />
                      Back to Sign In
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Success Header */}
                <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-8 py-6 border-b border-emerald-500">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <CheckCircle className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">
                      Check Your Email
                    </h2>
                    <p className="text-emerald-100 mt-2">
                      We've sent password reset instructions to your email
                    </p>
                  </div>
                </div>

                {/* Success Content */}
                <div className="px-8 py-8">
                  <div className="text-center space-y-6">
                    <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-100">
                      <h3 className="text-lg font-semibold text-emerald-900 mb-2">
                        What's Next?
                      </h3>
                      <div className="text-sm text-emerald-700 space-y-2">
                        <p>1. Check your email inbox (and spam folder)</p>
                        <p>2. Click the reset link in the email</p>
                        <p>3. Create your new password</p>
                        <p>4. Sign in with your new password</p>
                      </div>
                    </div>

                    <div className="text-sm text-emerald-700">
                      <p className="mb-4">
                        Didn't receive the email? Check your spam folder or try again.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full border-emerald-300 hover:border-amber-500 text-emerald-700 hover:text-amber-700 py-3 px-4 rounded-xl"
                        onClick={handleResendEmail}
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-600 mr-2"></div>
                            Resending...
                          </div>
                        ) : (
                          'Resend Email'
                        )}
                      </Button>
                    </div>

                    {/* Back to login */}
                    <div className="pt-4">
                      <Link
                        href="/login"
                        className="inline-flex items-center text-sm font-medium text-emerald-700 hover:text-amber-600 transition-colors"
                      >
                        <ArrowLeft className="mr-2 w-4 h-4" />
                        Back to Sign In
                      </Link>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Help Section */}
          <div className="mt-8 text-center">
            <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
              <h3 className="text-lg font-semibold text-emerald-900 mb-2">
                Need Help?
              </h3>
              <p className="text-sm text-emerald-700 mb-4">
                If you're having trouble resetting your password, our support team is here to help.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-emerald-700 hover:text-amber-600 transition-colors"
                >
                  Contact Support
                </Link>
                <span className="hidden sm:inline text-emerald-300">|</span>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-emerald-700 hover:text-amber-600 transition-colors"
                >
                  Create New Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}