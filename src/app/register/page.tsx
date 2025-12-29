'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, User, Phone, Calendar, ArrowRight, Shield, CheckCircle, Star, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { useAuthStore } from '@/store/auth';
import { toast } from 'react-hot-toast';

const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50, 'First name is too long'),
  lastName: z.string().min(1, 'Last name is required').max(50, 'Last name is too long'),
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/,
      'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'
    ),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  phoneNumber: z.string().optional(),
  dateOfBirth: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  zipCode: z.string().optional(),
  agreeToTerms: z.boolean().refine(val => val === true, {
    message: 'You must agree to the terms and conditions',
  }),
  subscribeNewsletter: z.boolean().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [step, setStep] = useState<'REGISTER' | 'OTP'>('REGISTER');
  const [emailForOTP, setEmailForOTP] = useState('');
  const [otp, setOtp] = useState('');

  const router = useRouter();
  const { register: registerUser, verifyOTP, resendOTP, isLoading, error, clearError } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      agreeToTerms: false,
      subscribeNewsletter: true,
    },
  });

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    try {
      clearError();
      await registerUser({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber || undefined,
        dateOfBirth: data.dateOfBirth || undefined,
        addressLine1: data.addressLine1 || undefined,
        addressLine2: data.addressLine2 || undefined,
        zipCode: data.zipCode || undefined,
      });
      console.log('User registered (no verification required), redirecting...');
      router.push('/account/profile');
    } catch (error: any) {
      if (error.requiresEmailVerification) {
        setEmailForOTP(data.email);
        setStep('OTP');
        toast.success(error.message || 'Please check your email for the OTP.');
      } else {
        // Error is handled by the store and displayed via toast
      }
    }
  };

  const onVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      await verifyOTP(emailForOTP, otp);
      toast.success('Email verified successfully!');
      router.push('/account/dashboard');
    } catch (error) {
      // Handled by store
    }
  };

  const onResendOTP = async () => {
    try {
      await resendOTP(emailForOTP);
      toast.success('OTP resent successfully');
    } catch (error) {
      // Handled by store
    }
  };

  const getPasswordStrength = (password: string) => {
    if (!password) return { strength: 0, label: '', color: '' };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength++;

    const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const colors = ['bg-red-400', 'bg-amber-400', 'bg-amber-500', 'bg-emerald-400', 'bg-emerald-600'];

    return {
      strength,
      label: labels[strength - 1] || '',
      color: colors[strength - 1] || '',
    };
  };

  const passwordStrength = getPasswordStrength(password || '');

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-emerald-900 mb-2">
              {step === 'REGISTER' ? 'Create Your Account' : 'Verify Your Email'}
            </h1>
            <p className="text-emerald-800">
              {step === 'REGISTER'
                ? 'Join BRM Metal to start trading precious metals'
                : `We've sent a verification code to ${emailForOTP}`}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 border border-emerald-100">
            {step === 'REGISTER' ? (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Name fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-emerald-900 mb-2">
                      First Name
                    </label>
                    <div className="relative">
                      <input
                        {...register('firstName')}
                        type="text"
                        autoComplete="given-name"
                        className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500"
                        placeholder="First name"
                      />
                      <User className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                    </div>
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-500">{errors.firstName.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-emerald-900 mb-2">
                      Last Name
                    </label>
                    <div className="relative">
                      <input
                        {...register('lastName')}
                        type="text"
                        autoComplete="family-name"
                        className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500"
                        placeholder="Last name"
                      />
                      <User className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                    </div>
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-500">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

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
                      className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500"
                      placeholder="Enter your email"
                    />
                    <Mail className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-emerald-900 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      {...register('password')}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      className="w-full px-4 py-3 pl-11 pr-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500"
                      placeholder="Create a password"
                    />
                    <Lock className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-emerald-500 hover:text-emerald-700"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
                  )}
                  {password && (
                    <div className="mt-2">
                      <div className="flex space-x-1 mb-1">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <div
                            key={level}
                            className={`h-2 flex-1 rounded ${level <= passwordStrength.strength
                                ? passwordStrength.color
                                : 'bg-emerald-100'
                              }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-emerald-700">{passwordStrength.label}</p>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-emerald-900 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      {...register('confirmPassword')}
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      className="w-full px-4 py-3 pl-11 pr-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500"
                      placeholder="Confirm your password"
                    />
                    <Lock className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-3.5 text-emerald-500 hover:text-emerald-700"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-500">{errors.confirmPassword.message}</p>
                  )}
                </div>

                {/* Phone Number and Date of Birth */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="phoneNumber" className="block text-sm font-medium text-emerald-900 mb-2">
                      Phone Number (Optional)
                    </label>
                    <div className="relative">
                      <input
                        {...register('phoneNumber')}
                        type="tel"
                        autoComplete="tel"
                        className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500"
                        placeholder="+1 (555) 123-4567"
                      />
                      <Phone className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                    </div>
                    {errors.phoneNumber && (
                      <p className="mt-1 text-sm text-red-500">{errors.phoneNumber.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="dateOfBirth" className="block text-sm font-medium text-emerald-900 mb-2">
                      Date of Birth (Optional)
                    </label>
                    <div className="relative">
                      <input
                        {...register('dateOfBirth')}
                        type="date"
                        className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500"
                      />
                      <Calendar className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                    </div>
                    {errors.dateOfBirth && (
                      <p className="mt-1 text-sm text-red-500">{errors.dateOfBirth.message}</p>
                    )}
                  </div>
                </div>

                {/* Address Line 1 */}
                <div>
                  <label htmlFor="addressLine1" className="block text-sm font-medium text-emerald-900 mb-2">
                    Address Line 1 (Optional)
                  </label>
                  <div className="relative">
                    <input
                      {...register('addressLine1')}
                      type="text"
                      autoComplete="street-address"
                      className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500"
                      placeholder="123 Main Street"
                    />
                    <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                  </div>
                  {errors.addressLine1 && (
                    <p className="mt-1 text-sm text-red-500">{errors.addressLine1.message}</p>
                  )}
                </div>

                {/* Address Line 2 and Zip Code */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="addressLine2" className="block text-sm font-medium text-emerald-900 mb-2">
                      Address Line 2 (Optional)
                    </label>
                    <div className="relative">
                      <input
                        {...register('addressLine2')}
                        type="text"
                        autoComplete="street-address"
                        className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500"
                        placeholder="Apartment, suite, etc. (optional)"
                      />
                      <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                    </div>
                    {errors.addressLine2 && (
                      <p className="mt-1 text-sm text-red-500">{errors.addressLine2.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="zipCode" className="block text-sm font-medium text-emerald-900 mb-2">
                      Zip Code (Optional)
                    </label>
                    <div className="relative">
                      <input
                        {...register('zipCode')}
                        type="text"
                        autoComplete="postal-code"
                        className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500"
                        placeholder="12345"
                      />
                      <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                    </div>
                    {errors.zipCode && (
                      <p className="mt-1 text-sm text-red-500">{errors.zipCode.message}</p>
                    )}
                  </div>
                </div>

                {/* Terms and Newsletter */}
                <div className="space-y-3">
                  <div className="flex items-start">
                    <input
                      {...register('agreeToTerms')}
                      type="checkbox"
                      className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-emerald-300 rounded"
                    />
                    <label htmlFor="agreeToTerms" className="ml-2 text-sm text-emerald-800">
                      I agree to the{' '}
                      <Link href="/legal/terms" className="text-emerald-700 hover:text-emerald-900 font-medium">
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link href="/legal/privacy" className="text-emerald-700 hover:text-emerald-900 font-medium">
                        Privacy Policy
                      </Link>
                    </label>
                  </div>
                  {errors.agreeToTerms && (
                    <p className="text-sm text-red-500">{errors.agreeToTerms.message}</p>
                  )}

                  <div className="flex items-start">
                    <input
                      {...register('subscribeNewsletter')}
                      type="checkbox"
                      className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-emerald-300 rounded"
                    />
                    <label htmlFor="subscribeNewsletter" className="ml-2 text-sm text-emerald-800">
                      Subscribe to our newsletter for updates and special offers
                    </label>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="lg"
                  style={{
                    backgroundColor: '#d4af37', // Gold
                    color: '#1a472a' // Emerald Green text
                  }}
                  className="w-full hover:bg-amber-500"
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

                {/* Login Link */}
                <div className="text-center">
                  <p className="text-sm text-emerald-800">
                    Already have an account?{' '}
                    <Link href="/login" className="text-emerald-700 hover:text-emerald-900 font-medium">
                      Sign in
                    </Link>
                  </p>
                </div>
              </form>
            ) : (
              // OTP Form
              <form onSubmit={onVerifyOTP} className="space-y-6">
                <div>
                  <label htmlFor="otp" className="block text-sm font-medium text-emerald-900 mb-2">
                    Verification Code
                  </label>
                  <div className="relative">
                    <input
                      id="otp"
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-emerald-900 shadow-sm placeholder-emerald-500 text-center tracking-widest text-2xl font-mono"
                      placeholder="000000"
                    />
                    <Shield className="absolute left-3 top-3.5 h-5 w-5 text-emerald-500" />
                  </div>
                  <p className="mt-2 text-sm text-emerald-600 text-center">
                    Please enter the 6-digit code sent to your email.
                  </p>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  style={{
                    backgroundColor: '#d4af37',
                    color: '#1a472a'
                  }}
                  className="w-full hover:bg-amber-500 transition-colors"
                  disabled={isLoading}
                >
                  {isLoading ? 'Verifying...' : 'Verify Email'}
                  <CheckCircle className="ml-2 h-5 w-5" />
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={onResendOTP}
                    className="text-sm text-emerald-700 hover:text-emerald-900 font-medium underline"
                    disabled={isLoading}
                  >
                    Resend Verification Code
                  </button>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setStep('REGISTER')}
                      className="text-xs text-gray-500 hover:text-gray-700"
                    >
                      Use a different email address
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}