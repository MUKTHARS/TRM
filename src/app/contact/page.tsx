'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Mail, MapPin, Clock, MessageCircle, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CONTACT_INFO } from '@/lib/config';
import MainLayout from '@/components/layout/main-layout';

export default function ContactPage() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    const formData = new FormData(e.currentTarget);
    const data = {
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      subject: formData.get('subject') as string,
      message: formData.get('message') as string,
      newsletter: formData.get('newsletter') === 'on',
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || 'Something went wrong');
      }

      setStatus('success');
      formRef.current?.reset();
    } catch (err: unknown) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Failed to send message. Please try again.');
    }
  }

  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="relative text-white overflow-hidden min-h-[55vh] flex items-center hero-section"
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

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-white block mb-2 drop-shadow-lg">Get in</span>
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                Touch
              </span>
            </h1>

            <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
              Ready to start your precious metals investment journey? Our expert team is here to help you every step of the way.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="premium" className="group shadow-2xl" asChild>
                <Link href={`mailto:${CONTACT_INFO.email}`}>
                  <Mail className="mr-2 w-5 h-5" />
                  Email Us
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>

              <Button size="xl" variant="professional" className="hover:bg-emerald-600/20 border border-amber-200/20 backdrop-blur-sm text-white" asChild>
                <Link href={`mailto:${CONTACT_INFO.email}`}>
                  <Mail className="mr-2 w-5 h-5" />
                  Send Email
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Contact Information
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Multiple ways to reach our expert team. We&apos;re here to help with all your precious metals investment needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: Mail,
                title: 'Email',
                primary: CONTACT_INFO.email,
                secondary: CONTACT_INFO.supportEmail,
                description: '24/7 email support'
              },
              {
                icon: MapPin,
                title: 'Address',
                primary: '123 Financial District',
                secondary: 'New York, NY 10004',
                description: 'By appointment only'
              },
              {
                icon: Clock,
                title: 'Business Hours',
                primary: 'Monday - Friday',
                secondary: '8:00 AM - 8:00 PM EST',
                description: 'Weekend support available'
              }
            ].map((contact, index) => (
              <div key={index} className="group">
                <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:-translate-y-2 border border-emerald-100 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <contact.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-3">{contact.title}</h3>
                  <p className="text-emerald-900 font-semibold mb-1">{contact.primary}</p>
                  <p className="text-emerald-700 mb-3">{contact.secondary}</p>
                  <p className="text-sm text-emerald-600">{contact.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Send Us a Message
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Have a specific question or need personalized assistance? Fill out the form below and our team will get back to you within 24 hours.
            </p>
          </div>

          <div className="bg-gradient-to-br from-white to-emerald-50 rounded-3xl p-8 lg:p-12 shadow-xl border border-emerald-100">

            {status === 'success' ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-emerald-600" />
                </div>
                <h3 className="text-2xl font-bold text-emerald-900 mb-3">Message Sent!</h3>
                <p className="text-emerald-700 mb-8">
                  Thank you for reaching out. Our team will get back to you within 24 hours.
                </p>
                <Button
                  variant="premium"
                  onClick={() => setStatus('idle')}
                  className="bg-amber-500 hover:bg-amber-600 text-white"
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-semibold text-emerald-900 mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      required
                      className="w-full px-4 py-3 border border-emerald-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 text-emerald-900 bg-white"
                      placeholder="Enter your first name"
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-semibold text-emerald-900 mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      required
                      className="w-full px-4 py-3 border border-emerald-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 text-emerald-900 bg-white"
                      placeholder="Enter your last name"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-emerald-900 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      className="w-full px-4 py-3 border border-emerald-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 text-emerald-900 bg-white"
                      placeholder="Enter your email"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-semibold text-emerald-900 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      className="w-full px-4 py-3 border border-emerald-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 text-emerald-900 bg-white"
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold text-emerald-900 mb-2">
                    Subject *
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    required
                    className="w-full px-4 py-3 border border-emerald-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 text-emerald-900 bg-white"
                  >
                    <option value="">Select a subject</option>
                    <option value="general">General Inquiry</option>
                    <option value="investment">Investment Consultation</option>
                    <option value="storage">Storage Services</option>
                    <option value="refining">Refining Services</option>
                    <option value="pricing">Pricing Information</option>
                    <option value="support">Technical Support</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-emerald-900 mb-2">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    required
                    className="w-full px-4 py-3 border border-emerald-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 text-emerald-900 resize-vertical bg-white"
                    placeholder="Tell us how we can help you..."
                  ></textarea>
                </div>

                <div className="flex items-center">
                  <input
                    id="newsletter"
                    name="newsletter"
                    type="checkbox"
                    className="h-4 w-4 text-amber-500 focus:ring-amber-500 border-emerald-300 rounded"
                  />
                  <label htmlFor="newsletter" className="ml-2 block text-sm text-emerald-800">
                    I would like to receive market updates and investment insights via email
                  </label>
                </div>

                {status === 'error' && (
                  <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700">
                    <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{errorMessage}</span>
                  </div>
                )}

                <div className="text-center">
                  <Button
                    type="submit"
                    size="xl"
                    variant="premium"
                    disabled={status === 'loading'}
                    className="group shadow-lg bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {status === 'loading' ? (
                      <>
                        <svg className="animate-spin mr-2 w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 w-5 h-5" />
                        Send Message
                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-6">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-emerald-800 max-w-3xl mx-auto leading-relaxed">
              Quick answers to common questions about our services and processes.
            </p>
          </div>

          <div className="space-y-6">
            {[
              {
                question: 'How quickly can I start trading?',
                answer: 'You can start trading immediately after account verification, which typically takes 24-48 hours for individual accounts.'
              },
              {
                question: 'What are your storage fees?',
                answer: 'Storage fees start at £50/month for personal vaults. Pricing varies based on vault size and security level. Contact us for detailed pricing.'
              },
              {
                question: 'Do you offer international shipping?',
                answer: 'Yes, we offer secure international shipping to most countries. Shipping costs and delivery times vary by location.'
              },
              {
                question: 'How do you ensure the authenticity of metals?',
                answer: 'All our precious metals are certified by recognized authorities and come with certificates of authenticity. We also provide third-party verification services.'
              },
              {
                question: 'What payment methods do you accept?',
                answer: 'We accept bank transfers, certified checks, and cryptocurrency payments. Credit card payments are available for smaller transactions.'
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
                <h3 className="text-lg font-semibold text-emerald-900 mb-3">{faq.question}</h3>
                <p className="text-emerald-700 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="cta-section relative overflow-hidden"
        style={{
          background: `
            linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
            radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Ready to Get Started?
            </h2>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
              Don&apos;t wait to secure your financial future. Contact our team today and start building your precious metals portfolio.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button size="xl" variant="secondary" className="bg-amber-500 text-white hover:bg-amber-600 shadow-lg" asChild>
                <Link href={`mailto:${CONTACT_INFO.email}`}>
                  <Mail className="mr-2 w-5 h-5" />
                  Email Us Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>

              <Button size="xl" variant="outline" className="border-amber-200 text-white hover:bg-emerald-700 hover:text-white" asChild>
                <Link href="/auth/register">
                  <MessageCircle className="mr-2 w-5 h-5" />
                  Start Trading Account
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
