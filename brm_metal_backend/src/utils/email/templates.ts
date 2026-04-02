/**
 * FIX-27: Professional email templates for Titan Forge Metals
 * Uses a shared wrapper for consistent branding across all emails.
 */

const BRAND_COLORS = {
    primary: '#0D4A2E',     // Deep emerald
    accent: '#B8860B',      // Gold
    accentHover: '#9A7209',
    background: '#F8FAF9',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    textMuted: '#6B7280',
    border: '#E5E7EB',
};

/**
 * Wraps content in a branded email layout with header, footer, and consistent styling
 */
export function wrapInBrandedTemplate(content: string): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Titan Forge Metals</title>
</head>
<body style="margin: 0; padding: 0; background-color: ${BRAND_COLORS.background}; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: ${BRAND_COLORS.background};">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color: ${BRAND_COLORS.surface}; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.07);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, ${BRAND_COLORS.primary} 0%, #1A6B42 100%); padding: 30px 40px; text-align: center;">
              <h1 style="margin: 0; color: #FFFFFF; font-size: 28px; font-weight: 700; letter-spacing: 1px;">
                BRM <span style="color: ${BRAND_COLORS.accent};">Metals</span>
              </h1>
              <p style="margin: 6px 0 0; color: rgba(255,255,255,0.8); font-size: 13px; letter-spacing: 2px; text-transform: uppercase;">
                Premium Precious Metals
              </p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F3F4F6; padding: 30px 40px; border-top: 1px solid ${BRAND_COLORS.border};">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align: center;">
                    <p style="margin: 0 0 8px; color: ${BRAND_COLORS.textMuted}; font-size: 13px;">
                      Titan Forge Metals Ltd · Hatton Garden, London EC1N 8JN
                    </p>
                    <p style="margin: 0 0 8px; color: ${BRAND_COLORS.textMuted}; font-size: 13px;">
                      <a href="mailto:support@titanforgemetals.com" style="color: ${BRAND_COLORS.accent}; text-decoration: none;">support@titanforgemetals.com</a>
                      &nbsp;·&nbsp; 020 7405 1234
                    </p>
                    <p style="margin: 16px 0 0; color: #9CA3AF; font-size: 11px;">
                      © ${new Date().getFullYear()} Titan Forge Metals Ltd. All rights reserved.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * OTP verification email template
 */
export function otpEmailTemplate(otp: string): string {
    const content = `
    <h2 style="margin: 0 0 8px; color: ${BRAND_COLORS.text}; font-size: 22px;">Verification Code</h2>
    <p style="color: ${BRAND_COLORS.textMuted}; font-size: 15px; line-height: 1.6;">
      Please use the following code to verify your email address:
    </p>
    <div style="background: linear-gradient(135deg, #F0FDF4, #ECFDF5); padding: 24px; text-align: center; margin: 24px 0; border-radius: 8px; border: 1px solid #BBF7D0;">
      <span style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: ${BRAND_COLORS.primary};">${otp}</span>
    </div>
    <p style="color: ${BRAND_COLORS.textMuted}; font-size: 14px;">
      ⏱ This code expires in <strong>10 minutes</strong>.
    </p>
    <p style="color: #9CA3AF; font-size: 13px; margin-top: 20px;">
      If you did not request this code, you can safely ignore this email.
    </p>
  `;
    return wrapInBrandedTemplate(content);
}

/**
 * Password reset email template
 */
export function passwordResetTemplate(resetUrl: string): string {
    const content = `
    <h2 style="margin: 0 0 8px; color: ${BRAND_COLORS.text}; font-size: 22px;">Reset Your Password</h2>
    <p style="color: ${BRAND_COLORS.textMuted}; font-size: 15px; line-height: 1.6;">
      We received a request to reset your password. Click the button below to create a new one:
    </p>
    <div style="text-align: center; margin: 32px 0;">
      <a href="${resetUrl}" style="display: inline-block; background-color: ${BRAND_COLORS.accent}; color: #FFFFFF; padding: 14px 36px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
        Reset Password
      </a>
    </div>
    <p style="color: ${BRAND_COLORS.textMuted}; font-size: 13px;">
      If the button doesn't work, copy this link:<br>
      <a href="${resetUrl}" style="color: ${BRAND_COLORS.accent}; word-break: break-all;">${resetUrl}</a>
    </p>
    <p style="color: ${BRAND_COLORS.textMuted}; font-size: 14px;">
      ⏱ This link expires in <strong>1 hour</strong>.
    </p>
    <p style="color: #9CA3AF; font-size: 13px; margin-top: 20px;">
      If you didn't request a password reset, no action is needed — your password won't be changed.
    </p>
  `;
    return wrapInBrandedTemplate(content);
}

interface OrderItem {
    name: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

interface OrderConfirmationData {
    orderNumber: string;
    customerName: string;
    items: OrderItem[];
    subtotal: number;
    shipping: number;
    vat: number;
    total: number;
    paymentMethod: string;
    deliveryAddress?: string;
}

/**
 * Order confirmation email template
 */
export function orderConfirmationTemplate(data: OrderConfirmationData): string {
    const itemRows = data.items.map(item => `
    <tr>
      <td style="padding: 12px 0; border-bottom: 1px solid ${BRAND_COLORS.border};">
        <strong style="color: ${BRAND_COLORS.text};">${item.name}</strong>
      </td>
      <td style="padding: 12px 0; border-bottom: 1px solid ${BRAND_COLORS.border}; text-align: center; color: ${BRAND_COLORS.textMuted};">
        ${item.quantity}
      </td>
      <td style="padding: 12px 0; border-bottom: 1px solid ${BRAND_COLORS.border}; text-align: right; color: ${BRAND_COLORS.text};">
        £${item.total.toFixed(2)}
      </td>
    </tr>
  `).join('');

    const content = `
    <h2 style="margin: 0 0 8px; color: ${BRAND_COLORS.text}; font-size: 22px;">Order Confirmed ✓</h2>
    <p style="color: ${BRAND_COLORS.textMuted}; font-size: 15px; line-height: 1.6;">
      Hi ${data.customerName}, thank you for your order! Here's a summary:
    </p>

    <!-- Order Number Banner -->
    <div style="background-color: #F0FDF4; padding: 16px 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${BRAND_COLORS.primary};">
      <span style="color: ${BRAND_COLORS.textMuted}; font-size: 13px;">Order Number</span><br>
      <strong style="color: ${BRAND_COLORS.primary}; font-size: 18px; letter-spacing: 1px;">${data.orderNumber}</strong>
    </div>

    <!-- Items Table -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 20px 0;">
      <thead>
        <tr>
          <th style="padding: 8px 0; border-bottom: 2px solid ${BRAND_COLORS.border}; text-align: left; color: ${BRAND_COLORS.textMuted}; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Item</th>
          <th style="padding: 8px 0; border-bottom: 2px solid ${BRAND_COLORS.border}; text-align: center; color: ${BRAND_COLORS.textMuted}; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Qty</th>
          <th style="padding: 8px 0; border-bottom: 2px solid ${BRAND_COLORS.border}; text-align: right; color: ${BRAND_COLORS.textMuted}; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <!-- Totals -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top: 8px;">
      <tr>
        <td style="padding: 6px 0; color: ${BRAND_COLORS.textMuted};">Subtotal</td>
        <td style="padding: 6px 0; text-align: right; color: ${BRAND_COLORS.text};">£${data.subtotal.toFixed(2)}</td>
      </tr>
      <tr>
        <td style="padding: 6px 0; color: ${BRAND_COLORS.textMuted};">Delivery</td>
        <td style="padding: 6px 0; text-align: right; color: ${BRAND_COLORS.text};">${data.shipping === 0 ? 'Free' : '£' + data.shipping.toFixed(2)}</td>
      </tr>
      <tr>
        <td style="padding: 6px 0; color: ${BRAND_COLORS.textMuted};">VAT</td>
        <td style="padding: 6px 0; text-align: right; color: ${BRAND_COLORS.text};">£${data.vat.toFixed(2)}</td>
      </tr>
      <tr>
        <td style="padding: 12px 0 0; border-top: 2px solid ${BRAND_COLORS.primary}; color: ${BRAND_COLORS.text}; font-size: 18px; font-weight: 700;">Total</td>
        <td style="padding: 12px 0 0; border-top: 2px solid ${BRAND_COLORS.primary}; text-align: right; color: ${BRAND_COLORS.primary}; font-size: 18px; font-weight: 700;">£${data.total.toFixed(2)}</td>
      </tr>
    </table>

    <!-- Payment Method -->
    <div style="margin-top: 24px; padding: 16px 20px; background-color: #FFFBEB; border-radius: 8px; border: 1px solid #FDE68A;">
      <strong style="color: ${BRAND_COLORS.text};">Payment:</strong>
      <span style="color: ${BRAND_COLORS.textMuted};"> ${data.paymentMethod}</span>
      ${data.paymentMethod.includes('Bank Transfer') ? '<br><span style="color: #92400E; font-size: 13px;">⚠ Your order will be processed once payment is verified (1-2 business days)</span>' : ''}
    </div>

    ${data.deliveryAddress ? `
    <div style="margin-top: 16px; padding: 16px 20px; background-color: #F9FAFB; border-radius: 8px; border: 1px solid ${BRAND_COLORS.border};">
      <strong style="color: ${BRAND_COLORS.text};">Delivery Address:</strong><br>
      <span style="color: ${BRAND_COLORS.textMuted}; font-size: 14px;">${data.deliveryAddress}</span>
    </div>
    ` : ''}

    <p style="color: ${BRAND_COLORS.textMuted}; font-size: 14px; margin-top: 24px; line-height: 1.6;">
      We'll send you an update when your order ships. If you have any questions, reply to this email or call us at 020 7405 1234.
    </p>
  `;
    return wrapInBrandedTemplate(content);
}

/**
 * Payment verification pending email (for bank transfers)
 */
export function paymentPendingTemplate(orderNumber: string, amount: number, customerName: string): string {
    const content = `
    <h2 style="margin: 0 0 8px; color: ${BRAND_COLORS.text}; font-size: 22px;">Payment Awaiting Verification</h2>
    <p style="color: ${BRAND_COLORS.textMuted}; font-size: 15px; line-height: 1.6;">
      Hi ${customerName}, we've received your order <strong>${orderNumber}</strong> and are awaiting payment verification.
    </p>

    <div style="background: linear-gradient(135deg, #FFFBEB, #FEF3C7); padding: 24px; border-radius: 8px; margin: 24px 0; border: 1px solid #FDE68A;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="color: ${BRAND_COLORS.textMuted}; font-size: 14px;">Amount Due</td>
          <td style="text-align: right; color: ${BRAND_COLORS.text}; font-size: 22px; font-weight: 700;">£${amount.toFixed(2)}</td>
        </tr>
      </table>
    </div>

    <h3 style="color: ${BRAND_COLORS.text}; font-size: 16px; margin: 24px 0 12px;">Titan Forge Metals Bank Details</h3>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #F9FAFB; border-radius: 8px; border: 1px solid ${BRAND_COLORS.border}; overflow: hidden;">
      ${[
            ['Bank', 'Lloyds Bank'],
            ['Account Name', 'Titan Forge Metals Ltd'],
            ['Sort Code', '30-00-00'],
            ['Account Number', '12345678'],
            ['Reference', orderNumber],
        ].map(([label, value], i) => `
        <tr style="${i > 0 ? `border-top: 1px solid ${BRAND_COLORS.border};` : ''}">
          <td style="padding: 12px 16px; color: ${BRAND_COLORS.textMuted}; font-size: 14px; width: 40%;">${label}</td>
          <td style="padding: 12px 16px; color: ${BRAND_COLORS.text}; font-size: 14px; font-weight: 600;">${value}</td>
        </tr>
      `).join('')}
    </table>

    <div style="background-color: #EFF6FF; padding: 16px 20px; border-radius: 8px; margin: 24px 0; border: 1px solid #BFDBFE;">
      <strong style="color: #1E40AF; font-size: 14px;">⚡ Important:</strong>
      <ul style="color: #1E40AF; font-size: 13px; margin: 8px 0 0; padding-left: 16px; line-height: 1.8;">
        <li>Use <strong>${orderNumber}</strong> as your payment reference</li>
        <li>Payments are verified within 1-2 business days</li>
        <li>We'll email you once your payment is confirmed</li>
      </ul>
    </div>
  `;
    return wrapInBrandedTemplate(content);
}
