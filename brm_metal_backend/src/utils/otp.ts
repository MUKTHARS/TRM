import crypto from 'crypto';

/**
 * Generate a 6-digit OTP
 */
export function generateOTP(): string {
  return crypto.randomInt(100000, 999999).toString();
}

/**
 * Generate OTP with expiration time
 */
export function generateOTPWithExpiry(expiryMinutes: number = 10): {
  otp: string;
  expiresAt: Date;
} {
  const otp = generateOTP();
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + expiryMinutes);

  return { otp, expiresAt };
}

/**
 * Verify OTP (check if it matches and hasn't expired)
 */
export function verifyOTP(
  providedOTP: string,
  storedOTP: string,
  expiresAt: Date,
): boolean {
  if (providedOTP !== storedOTP) {
    return false;
  }

  if (new Date() > expiresAt) {
    return false;
  }

  return true;
}

