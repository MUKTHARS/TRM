import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { firstName, lastName, email, phone, subject, message, newsletter } = body;

    if (!firstName || !lastName || !email || !subject || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const subjectLabels: Record<string, string> = {
      general: 'General Inquiry',
      investment: 'Investment Consultation',
      storage: 'Storage Services',
      refining: 'Refining Services',
      pricing: 'Pricing Information',
      support: 'Technical Support',
    };

    const subjectLabel = subjectLabels[subject] || subject;

    await transporter.sendMail({
      from: `"Titan Forge Metals Contact Form" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: 'admin@titanforgemetals.co.uk',
      replyTo: email,
      subject: `Contact Form: ${subjectLabel}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #f9f9f9; border-radius: 8px;">
          <h2 style="color: #0D5C3D; border-bottom: 2px solid #D4AF37; padding-bottom: 12px;">New Contact Form Submission</h2>

          <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #555; width: 140px;">Name:</td>
              <td style="padding: 8px 0; color: #222;">${firstName} ${lastName}</td>
            </tr>
            <tr style="background: #f0f0f0;">
              <td style="padding: 8px 4px; font-weight: bold; color: #555;">Email:</td>
              <td style="padding: 8px 4px; color: #222;"><a href="mailto:${email}" style="color: #0D5C3D;">${email}</a></td>
            </tr>
            ${phone ? `
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #555;">Phone:</td>
              <td style="padding: 8px 0; color: #222;">${phone}</td>
            </tr>` : ''}
            <tr style="background: #f0f0f0;">
              <td style="padding: 8px 4px; font-weight: bold; color: #555;">Subject:</td>
              <td style="padding: 8px 4px; color: #222;">${subjectLabel}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #555;">Newsletter:</td>
              <td style="padding: 8px 0; color: #222;">${newsletter ? 'Yes' : 'No'}</td>
            </tr>
          </table>

          <div style="margin-top: 24px; background: #fff; border: 1px solid #ddd; border-radius: 6px; padding: 16px;">
            <h3 style="margin: 0 0 12px; color: #0D5C3D;">Message</h3>
            <p style="margin: 0; white-space: pre-wrap; color: #333; line-height: 1.6;">${message}</p>
          </div>

          <p style="margin-top: 24px; font-size: 12px; color: #999;">Sent from the Titan Forge Metals contact form at titanforgemetals.co.uk</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json({ error: 'Failed to send message. Please try again.' }, { status: 500 });
  }
}
