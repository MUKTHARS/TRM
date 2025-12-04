'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Mail, Lock, User, Phone, Calendar, ArrowRight, Shield, CheckCircle, Star } from 'lucide-react';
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
      toast.success('Account created successfully! Welcome to Saple.AI.');
      router.push('/account/profile');
    } catch (error) {
      // Error is handled by the store and displayed via toast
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
    const colors = ['bg-white0', 'bg-black', 'bg-black', 'bg-black', 'bg-black'];
    
    return {
      strength,
      label: labels[strength - 1] || '',
      color: colors[strength - 1] || '',
    };
  };

  const passwordStrength = getPasswordStrength(password || '');

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-b from-white to-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-black mb-2">Create Your Account</h1>
            <p className="text-white">Join BRM Metal to start trading precious metals</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Name fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-black mb-2">
                    First Name
                  </label>
                  <div className="relative">
                    <input
                      {...register('firstName')}
                      type="text"
                      autoComplete="given-name"
                      className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-white focus:border-white focus:ring-2 focus:ring-white/20 text-black shadow-sm placeholder-black"
                      placeholder="First name"
                    />
                    <User className="absolute left-3 top-3.5 h-5 w-5 text-white" />
                  </div>
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-black">{errors.firstName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-black mb-2">
                    Last Name
                  </label>
                  <div className="relative">
                    <input
                      {...register('lastName')}
                      type="text"
                      autoComplete="family-name"
                      className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-white focus:border-white focus:ring-2 focus:ring-white/20 text-black shadow-sm placeholder-black"
                      placeholder="Last name"
                    />
                    <User className="absolute left-3 top-3.5 h-5 w-5 text-white" />
                  </div>
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-black">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    {...register('email')}
                    type="email"
                    autoComplete="email"
                    className="w-full px-4 py-3 pl-11 rounded-xl bg-white border border-white focus:border-white focus:ring-2 focus:ring-white/20 text-black shadow-sm placeholder-black"
                    placeholder="Enter your email"
                  />
                  <Mail className="absolute left-3 top-3.5 h-5 w-5 text-white" />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-black">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-black mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="w-full px-4 py-3 pl-11 pr-11 rounded-xl bg-white border border-white focus:border-white focus:ring-2 focus:ring-white/20 text-black shadow-sm placeholder-black"
                    placeholder="Create a password"
                  />
                  <Lock className="absolute left-3 top-3.5 h-5 w-5 text-white" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-white hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-black">{errors.password.message}</p>
                )}
                {password && (
                  <div className="mt-2">
                    <div className="flex space-x-1 mb-1">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className={`h-2 flex-1 rounded ${
                            level <= passwordStrength.strength
                              ? passwordStrength.color
                              : 'bg-white'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-white">{passwordStrength.label}</p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-black mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    {...register('confirmPassword')}
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="w-full px-4 py-3 pl-11 pr-11 rounded-xl bg-white border border-white focus:border-white focus:ring-2 focus:ring-white/20 text-black shadow-sm placeholder-black"
                    placeholder="Confirm your password"
                  />
                  <Lock className="absolute left-3 top-3.5 h-5 w-5 text-white" />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-3.5 text-white hover:text-white"
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-black">{errors.confirmPassword.message}</p>
                )}
              </div>

              {/* Terms and Newsletter */}
              <div className="space-y-3">
                <div className="flex items-start">
                  <input
                    {...register('agreeToTerms')}
                    type="checkbox"
                    className="mt-1 h-4 w-4 text-black focus:ring-white border-white rounded"
                  />
                  <label htmlFor="agreeToTerms" className="ml-2 text-sm text-white">
                    I agree to the{' '}
                    <Link href="/legal/terms" className="text-black hover:text-black">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link href="/legal/privacy" className="text-black hover:text-black">
                      Privacy Policy
                    </Link>
                  </label>
                </div>
                {errors.agreeToTerms && (
                  <p className="text-sm text-black">{errors.agreeToTerms.message}</p>
                )}

                <div className="flex items-start">
                  <input
                    {...register('subscribeNewsletter')}
                    type="checkbox"
                    className="mt-1 h-4 w-4 text-black focus:ring-white border-white rounded"
                  />
                  <label htmlFor="subscribeNewsletter" className="ml-2 text-sm text-white">
                    Subscribe to our newsletter for updates and special offers
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                className="w-full bg-gradient-to-r from-black to-black hover:from-black hover:to-black text-white"
                disabled={isLoading}
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>

              {/* Login Link */}
              <div className="text-center">
                <p className="text-sm text-white">
                  Already have an account?{' '}
                  <Link href="/login" className="text-black hover:text-black font-medium">
                    Sign in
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
