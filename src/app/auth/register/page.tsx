'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, User, Phone, Calendar, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  const router = useRouter();
  const { register: registerUser, isLoading, error, clearError } = useAuthStore();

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
      });
      // If we get here without error, registration succeeded but email verification is required
      toast.success('Account created! Please verify your email with the OTP sent to your inbox.');
      router.push(`/auth/verify-otp?email=${encodeURIComponent(data.email)}`);
    } catch (error: any) {
      // Check if email verification is required
      if (error.requiresEmailVerification) {
        toast.success('Account created! Please verify your email with the OTP sent to your inbox.');
        router.push(`/auth/verify-otp?email=${encodeURIComponent(error.email || data.email)}`);
        return;
      }
      // Other errors are handled by the store and displayed via toast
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
    const colors = [
      'bg-amber-200',    // Very Weak
      'bg-amber-300',    // Weak
      'bg-amber-400',    // Fair
      'bg-amber-500',    // Good
      'bg-amber-600'     // Strong
    ];
    
    return {
      strength,
      label: labels[strength - 1] || '',
      color: colors[strength - 1] || '',
    };
  };

  const passwordStrength = getPasswordStrength(password || '');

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
            Create Your Account
          </h2>
          <p className="mt-2 text-sm text-emerald-700">
            Join thousands of investors trading precious metals
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-lg sm:px-10 border border-emerald-100">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Name fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="form-label text-emerald-800">
                  First name
                </label>
                <div className="relative">
                  <input
                    {...register('firstName')}
                    type="text"
                    autoComplete="given-name"
                    className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                    placeholder="First name"
                  />
                  <User className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
                </div>
                {errors.firstName && (
                  <p className="form-error text-amber-600">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="lastName" className="form-label text-emerald-800">
                  Last name
                </label>
                <div className="relative">
                  <input
                    {...register('lastName')}
                    type="text"
                    autoComplete="family-name"
                    className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                    placeholder="Last name"
                  />
                  <User className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
                </div>
                {errors.lastName && (
                  <p className="form-error text-amber-600">{errors.lastName.message}</p>
                )}
              </div>
            </div>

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

            {/* Phone Number */}
            <div>
              <label htmlFor="phoneNumber" className="form-label text-emerald-800">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <input
                  {...register('phoneNumber')}
                  type="tel"
                  autoComplete="tel"
                  className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                  placeholder="Enter your phone number"
                />
                <Phone className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
              </div>
              {errors.phoneNumber && (
                <p className="form-error text-amber-600">{errors.phoneNumber.message}</p>
              )}
            </div>

            {/* Date of Birth */}
            <div>
              <label htmlFor="dateOfBirth" className="form-label text-emerald-800">
                Date of Birth (Optional)
              </label>
              <div className="relative">
                <input
                  {...register('dateOfBirth')}
                  type="date"
                  className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                />
                <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
              </div>
              {errors.dateOfBirth && (
                <p className="form-error text-amber-600">{errors.dateOfBirth.message}</p>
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
                  autoComplete="new-password"
                  className="form-input pl-10 pr-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                  placeholder="Create a password"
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
              
              {/* Password strength indicator */}
              {password && (
                <div className="mt-2">
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-emerald-100 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                        style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-emerald-700">{passwordStrength.label}</span>
                  </div>
                </div>
              )}
              
              {errors.password && (
                <p className="form-error text-amber-600">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="form-label text-emerald-800">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  {...register('confirmPassword')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="form-input pl-10 pr-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                  placeholder="Confirm your password"
                />
                <Lock className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
                <button
                  type="button"
                  className="absolute right-3 top-2.5 text-amber-500 hover:text-amber-600"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="form-error text-amber-600">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Terms and conditions */}
            <div className="space-y-4">
              <div className="flex items-start">
                <input
                  {...register('agreeToTerms')}
                  type="checkbox"
                  className="h-4 w-4 text-amber-500 focus:ring-amber-500 border-emerald-300 rounded mt-1"
                />
                <label htmlFor="agreeToTerms" className="ml-2 block text-sm text-emerald-800">
                  I agree to the{' '}
                  <Link href="/legal/terms" className="text-amber-600 hover:text-amber-700">
                    Terms and Conditions
                  </Link>{' '}
                  and{' '}
                  <Link href="/legal/privacy" className="text-amber-600 hover:text-amber-700">
                    Privacy Policy
                  </Link>
                </label>
              </div>
              {errors.agreeToTerms && (
                <p className="form-error text-amber-600">{errors.agreeToTerms.message}</p>
              )}

              <div className="flex items-start">
                <input
                  {...register('subscribeNewsletter')}
                  type="checkbox"
                  className="h-4 w-4 text-amber-500 focus:ring-amber-500 border-emerald-300 rounded mt-1"
                />
                <label htmlFor="subscribeNewsletter" className="ml-2 block text-sm text-emerald-800">
                  Subscribe to our newsletter for market updates and exclusive offers
                </label>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
                <p className="text-sm text-amber-800">{error}</p>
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
                {isLoading ? 'Creating account...' : 'Create Account'}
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

          {/* Social login buttons */}
          <div className="mt-6 space-y-3">
            <Button
              type="button"
              variant="outline"
              className="w-full border-emerald-200 text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
              onClick={() => toast('Social login coming soon!')}
            >
              <svg className="w-5 h-5 mr-2 text-emerald-600" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </Button>
          </div>

          {/* Sign in link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-emerald-700">
              Already have an account?{' '}
              <Link
                href="/auth/login"
                className="font-medium text-amber-600 hover:text-amber-700"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}