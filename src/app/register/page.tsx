'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, User, Phone, Calendar, ArrowRight, Shield, CheckCircle, MapPin, Loader2, Globe, ShieldCheck, Award } from 'lucide-react';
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
    const colors = ['bg-red-500', 'bg-orange-500', 'bg-amber-400', 'bg-emerald-400', 'bg-emerald-500'];

    return {
      strength,
      label: labels[strength - 1] || '',
      color: colors[strength - 1] || '',
    };
  };

  const passwordStrength = getPasswordStrength(password || '');

  return (
    <MainLayout>
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">

        <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row animate-in fade-in zoom-in-95 duration-500 border border-gray-100">

          {/* Left Side - Content/Hero (Join Us benefits) */}
          <div className="lg:w-5/12 bg-gradient-to-br from-emerald-900 to-emerald-950 p-12 text-white flex flex-col justify-between relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm">
                  <Shield className="w-6 h-6 text-amber-400" />
                </div>
                <span className="font-semibold tracking-wide text-emerald-100/90">BRM METAL</span>
              </div>

              <h2 className="text-4xl font-bold mb-6 leading-tight">
                Join the Elite <span className="text-amber-400">Traders</span>
              </h2>
              <p className="text-emerald-100/80 text-lg leading-relaxed mb-10">
                Create your free account today and start trading with confidence in the world's most secure market.
              </p>

              <div className="space-y-8">
                <div className="flex items-center gap-4">
                  <div className="bg-emerald-800/50 p-3 rounded-full shrink-0">
                    <Globe className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Global Market Access</h3>
                    <p className="text-sm text-emerald-200/70">Trade instantly on international markets.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-emerald-800/50 p-3 rounded-full shrink-0">
                    <Award className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Certified Quality</h3>
                    <p className="text-sm text-emerald-200/70">100% verified purity on all metals.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-emerald-800/50 p-3 rounded-full shrink-0">
                    <ShieldCheck className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Insured Storage</h3>
                    <p className="text-sm text-emerald-200/70">Secure vaults with full insurance coverage.</p>
                  </div>
                </div>
              </div>
            </div>


          </div>


          {/* Right Side - Register Form */}
          <div className="lg:w-7/12 p-8 sm:p-12 bg-white overflow-y-auto max-h-[90vh] custom-scrollbar">
            <div className="max-w-xl mx-auto w-full">
              <div className="mb-8 text-center lg:text-left">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {step === 'REGISTER' ? 'Create Account' : 'Verify Your Email'}
                </h1>
                <p className="text-gray-500">
                  {step === 'REGISTER'
                    ? 'Fill in your details to get started.'
                    : `We've sent a code to ${emailForOTP}`
                  }
                </p>
              </div>

              {step === 'REGISTER' ? (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  {/* Name fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 ml-1">
                        First Name
                      </label>
                      <div className="relative group/input">
                        <input
                          {...register('firstName')}
                          type="text"
                          autoComplete="given-name"
                          className="w-full px-5 py-3.5 pl-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300"
                          placeholder="First name"
                        />
                        <User className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within/input:text-emerald-500 transition-colors" />
                      </div>
                      {errors.firstName && (
                        <p className="text-sm text-red-500 ml-1">{errors.firstName.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 ml-1">
                        Last Name
                      </label>
                      <div className="relative group/input">
                        <input
                          {...register('lastName')}
                          type="text"
                          autoComplete="family-name"
                          className="w-full px-5 py-3.5 pl-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300"
                          placeholder="Last name"
                        />
                        <User className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within/input:text-emerald-500 transition-colors" />
                      </div>
                      {errors.lastName && (
                        <p className="text-sm text-red-500 ml-1">{errors.lastName.message}</p>
                      )}
                    </div>
                  </div>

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
                      <p className="text-sm text-red-500 ml-1">{errors.email.message}</p>
                    )}
                  </div>

                  {/* Password */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label htmlFor="password" className="block text-sm font-medium text-gray-700 ml-1">
                        Password
                      </label>
                      <div className="relative group/input">
                        <input
                          {...register('password')}
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          className="w-full px-5 py-3.5 pl-12 pr-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300"
                          placeholder="Create password"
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
                        <p className="text-sm text-red-500 ml-1">{errors.password.message}</p>
                      )}
                      {password && (
                        <div className="mt-2 ml-1">
                          <div className="flex space-x-1 mb-1 max-w-[200px]">
                            {[1, 2, 3, 4, 5].map((level) => (
                              <div
                                key={level}
                                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${level <= passwordStrength.strength
                                  ? passwordStrength.color
                                  : 'bg-gray-200'
                                  }`}
                              />
                            ))}
                          </div>
                          <p className="text-xs text-gray-500">{passwordStrength.label}</p>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 ml-1">
                        Confirm Password
                      </label>
                      <div className="relative group/input">
                        <input
                          {...register('confirmPassword')}
                          type={showConfirmPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          className="w-full px-5 py-3.5 pl-12 pr-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300"
                          placeholder="Confirm password"
                        />
                        <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within/input:text-emerald-500 transition-colors" />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-4 top-3.5 text-gray-400 hover:text-emerald-600 transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-sm text-red-500 ml-1">{errors.confirmPassword.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Phone Number and Date of Birth */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 ml-1">
                        Phone Number <span className="text-gray-400 font-normal">(Optional)</span>
                      </label>
                      <div className="relative group/input">
                        <input
                          {...register('phoneNumber')}
                          type="tel"
                          autoComplete="tel"
                          className="w-full px-5 py-3.5 pl-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300"
                          placeholder="+1 (555) 123-4567"
                        />
                        <Phone className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within/input:text-emerald-500 transition-colors" />
                      </div>
                      {errors.phoneNumber && (
                        <p className="text-sm text-red-500 ml-1">{errors.phoneNumber.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 ml-1">
                        Date of Birth <span className="text-gray-400 font-normal">(Optional)</span>
                      </label>
                      <div className="relative group/input">
                        <input
                          {...register('dateOfBirth')}
                          type="date"
                          className="w-full px-5 py-3.5 pl-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300 [color-scheme:light]"
                        />
                        <Calendar className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within/input:text-emerald-500 transition-colors" />
                      </div>
                      {errors.dateOfBirth && (
                        <p className="text-sm text-red-500 ml-1">{errors.dateOfBirth.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Address Line 1 */}
                  <div className="space-y-2">
                    <label htmlFor="addressLine1" className="block text-sm font-medium text-gray-700 ml-1">
                      Address Line 1 <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    <div className="relative group/input">
                      <input
                        {...register('addressLine1')}
                        type="text"
                        autoComplete="street-address"
                        className="w-full px-5 py-3.5 pl-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300"
                        placeholder="123 Main Street"
                      />
                      <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within/input:text-emerald-500 transition-colors" />
                    </div>
                    {errors.addressLine1 && (
                      <p className="text-sm text-red-500 ml-1">{errors.addressLine1.message}</p>
                    )}
                  </div>

                  {/* Address Line 2 and Zip Code */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label htmlFor="addressLine2" className="block text-sm font-medium text-gray-700 ml-1">
                        Address Line 2 <span className="text-gray-400 font-normal">(Optional)</span>
                      </label>
                      <div className="relative group/input">
                        <input
                          {...register('addressLine2')}
                          type="text"
                          autoComplete="street-address"
                          className="w-full px-5 py-3.5 pl-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300"
                          placeholder="Apt, Suite, etc."
                        />
                        <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within/input:text-emerald-500 transition-colors" />
                      </div>
                      {errors.addressLine2 && (
                        <p className="text-sm text-red-500 ml-1">{errors.addressLine2.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700 ml-1">
                        Zip Code <span className="text-gray-400 font-normal">(Optional)</span>
                      </label>
                      <div className="relative group/input">
                        <input
                          {...register('zipCode')}
                          type="text"
                          autoComplete="postal-code"
                          className="w-full px-5 py-3.5 pl-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 outline-none transition-all duration-300"
                          placeholder="12345"
                        />
                        <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within/input:text-emerald-500 transition-colors" />
                      </div>
                      {errors.zipCode && (
                        <p className="text-sm text-red-500 ml-1">{errors.zipCode.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Terms and Newsletter */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-start">
                      <div className="relative flex items-center h-5">
                        <input
                          {...register('agreeToTerms')}
                          id="agreeToTerms"
                          type="checkbox"
                          className="w-5 h-5 border-2 border-gray-300 rounded bg-white text-emerald-600 focus:ring-emerald-500 focus:ring-offset-0 focus:ring-offset-transparent transition-all cursor-pointer"
                        />
                      </div>
                      <label htmlFor="agreeToTerms" className="ml-3 text-sm text-gray-600 select-none">
                        I agree to the{' '}
                        <Link href="/legal/terms" className="text-emerald-600 hover:text-emerald-700 font-medium hover:underline">
                          Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link href="/legal/privacy" className="text-emerald-600 hover:text-emerald-700 font-medium hover:underline">
                          Privacy Policy
                        </Link>
                      </label>
                    </div>
                    {errors.agreeToTerms && (
                      <p className="text-sm text-red-500 ml-8 animate-in slide-in-from-left-2">{errors.agreeToTerms.message}</p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:-translate-y-0.5 transition-all duration-300 rounded-xl py-6 mt-4"
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                    {isLoading ? 'Creating Account...' : 'Create Account'}
                    {!isLoading && <ArrowRight className="ml-2 h-5 w-5" />}
                  </Button>

                  {/* Login Link */}
                  <div className="text-center pt-6 border-t border-gray-100 mt-6">
                    <p className="text-sm text-gray-500">
                      Already have an account?{' '}
                      <Link href="/login" className="text-emerald-600 hover:text-emerald-700 font-semibold transition-colors">
                        Sign in instead
                      </Link>
                    </p>
                  </div>
                </form>
              ) : (
                // OTP Form
                <form onSubmit={onVerifyOTP} className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
                  <div className="space-y-4">
                    <label htmlFor="otp" className="block text-sm font-medium text-gray-700 text-center">
                      Verification Code
                    </label>
                    <div className="relative">
                      <input
                        id="otp"
                        type="text"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                        className="w-full px-5 py-4 pl-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-gray-900 placeholder-gray-400 text-center tracking-[1em] text-3xl font-mono shadow-inner outline-none transition-all duration-300"
                        placeholder="000000"
                      />
                      <Shield className="absolute left-5 top-5 h-6 w-6 text-emerald-500" />
                    </div>
                    <p className="text-sm text-gray-500 text-center">
                      Please enter the 6-digit code sent to your email.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:-translate-y-0.5 transition-all duration-300 rounded-xl py-6"
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                    {isLoading ? 'Verifying...' : 'Verify Email'}
                    {!isLoading && <CheckCircle className="ml-2 h-5 w-5" />}
                  </Button>

                  <div className="text-center space-y-4">
                    <button
                      type="button"
                      onClick={onResendOTP}
                      className="text-sm text-emerald-600 hover:text-emerald-700 font-medium underline underline-offset-4 decoration-emerald-200 hover:decoration-emerald-500 transition-all"
                      disabled={isLoading}
                    >
                      Resend Verification Code
                    </button>
                    <div>
                      <button
                        type="button"
                        onClick={() => setStep('REGISTER')}
                        className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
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
      </div>
    </MainLayout>
  );
}