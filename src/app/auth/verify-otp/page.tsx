'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart';
import { toast } from 'react-hot-toast';

export default function VerifyOTPPage() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { verifyOTP, resendOTP } = useAuthStore();
  const { mergeLocalCart } = useCartStore();

  useEffect(() => {
    if (!email) {
      router.push('/auth/register');
      return;
    }

    // Start 60 second countdown for resend
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [email, router]);

  const handleOtpChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are entered
    if (newOtp.every((digit) => digit !== '') && newOtp.length === 6) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();

    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split('');
      const newOtp = [...otp];
      digits.forEach((digit, index) => {
        if (index < 6) {
          newOtp[index] = digit;
        }
      });
      setOtp(newOtp);

      // Focus last input
      inputRefs.current[5]?.focus();

      // Auto-verify
      handleVerify(pastedData);
    }
  };

  const handleVerify = async (otpValue?: string) => {
    const otpString = otpValue || otp.join('');

    if (otpString.length !== 6) {
      toast.error('Please enter a 6-digit OTP');
      return;
    }

    setIsVerifying(true);
    try {
      await verifyOTP(email, otpString);
      // Merge guest cart into user cart (user is now logged in)
      await mergeLocalCart();
      toast.success('Email verified successfully! Please log in to continue.');
      router.push('/auth/login');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'OTP verification failed';
      toast.error(errorMessage);

      // Clear OTP on error
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) {
      toast.error(`Please wait ${countdown} seconds before resending`);
      return;
    }

    setIsResending(true);
    try {
      await resendOTP(email);
      toast.success('OTP sent successfully! Please check your email.');
      setCountdown(60);

      // Start countdown again
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to resend OTP';
      toast.error(errorMessage);
    } finally {
      setIsResending(false);
    }
  };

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
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-amber-100 mb-4">
            <Mail className="h-8 w-8 text-amber-600" />
          </div>
          <h2 className="text-3xl font-bold text-emerald-900">
            Verify Your Email
          </h2>
          <p className="mt-2 text-sm text-emerald-700">
            We've sent a 6-digit verification code to
          </p>
          <p className="mt-1 text-sm font-medium text-emerald-900">
            {email}
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-lg sm:px-10 border border-emerald-100">
          {/* OTP Input */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-emerald-800 mb-4">
                Enter Verification Code
              </label>
              <div className="flex justify-center space-x-3" onPaste={handlePaste}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => { inputRefs.current[index] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-12 h-14 text-center text-2xl font-semibold border-2 border-emerald-200 rounded-lg focus:border-amber-500 focus:ring-2 focus:ring-amber-500 focus:ring-offset-1 transition-all"
                    disabled={isVerifying}
                  />
                ))}
              </div>
            </div>

            {/* Verify Button */}
            <Button
              type="button"
              onClick={() => handleVerify()}
              className="w-full bg-amber-500 hover:bg-amber-600 text-white"
              size="lg"
              loading={isVerifying}
              disabled={otp.some((digit) => !digit) || isVerifying}
            >
              {isVerifying ? 'Verifying...' : 'Verify Email'}
              {!isVerifying && <CheckCircle className="ml-2 w-4 h-4" />}
            </Button>

            {/* Resend OTP */}
            <div className="text-center">
              <p className="text-sm text-emerald-700 mb-2">
                Didn't receive the code?
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleResend}
                disabled={countdown > 0 || isResending}
                className="border-emerald-200 text-emerald-800 hover:bg-emerald-50"
              >
                {isResending ? (
                  <>
                    <RefreshCw className="mr-2 w-4 h-4 animate-spin" />
                    Sending...
                  </>
                ) : countdown > 0 ? (
                  `Resend in ${countdown}s`
                ) : (
                  <>
                    <RefreshCw className="mr-2 w-4 h-4" />
                    Resend OTP
                  </>
                )}
              </Button>
            </div>

            {/* Back to Register */}
            <div className="text-center">
              <Link
                href="/auth/register"
                className="inline-flex items-center text-sm text-emerald-700 hover:text-emerald-900"
              >
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back to Registration
              </Link>
            </div>
          </div>
        </div>

        {/* Help Text */}
        <div className="mt-6 text-center">
          <p className="text-xs text-emerald-600">
            The verification code will expire in 10 minutes.
            <br />
            Check your spam folder if you don't see the email.
          </p>
        </div>
      </div>
    </div>
  );
}



