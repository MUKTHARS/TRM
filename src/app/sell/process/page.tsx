'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle,
  Package,
  Truck,
  Scale,
  PoundSterling,
  Shield,
  Clock,
  ArrowRight,
  Calculator,
  FileText,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  TrendingUp,
  Award,
  Lock,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

interface ProcessStep {
  number: number;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  details: string[];
  estimatedTime: string;
  status?: 'completed' | 'current' | 'upcoming';
}

const processSteps: ProcessStep[] = [
  {
    number: 1,
    title: 'Get a Quote',
    description: 'Use our calculator or submit your item details to get an instant estimate',
    icon: Calculator,
    details: [
      'Enter metal type, weight, and purity',
      'Get instant estimated value',
      'No commitment required',
      'Prices based on current market rates'
    ],
    estimatedTime: '2 minutes'
  },
  {
    number: 2,
    title: 'Submit Your Request',
    description: 'Fill out our simple form with your item details and contact information',
    icon: FileText,
    details: [
      'Provide item description and photos',
      'Select shipping method',
      'Choose payment method',
      'Review and submit your request'
    ],
    estimatedTime: '5 minutes'
  },
  {
    number: 3,
    title: 'Receive Courier Kit (Optional)',
    description: 'We send you a secure, insured shipping kit to safely send your items',
    icon: Package,
    details: [
      'Free secure packaging kit',
      'Insured shipping included',
      'Tracking number provided',
      'Arrives within 2-3 business days'
    ],
    estimatedTime: '2-3 days'
  },
  {
    number: 4,
    title: 'Ship Your Items',
    description: 'Package your items securely and ship using our prepaid label',
    icon: Truck,
    details: [
      'Use provided secure packaging',
      'Attach prepaid shipping label',
      'Drop off at any carrier location',
      'Track your shipment online'
    ],
    estimatedTime: '1 day'
  },
  {
    number: 5,
    title: 'Professional Evaluation',
    description: 'Our experts authenticate, test, and evaluate your items',
    icon: Scale,
    details: [
      'Professional authentication',
      'Precise weight and purity testing',
      'Condition assessment',
      'Final valuation'
    ],
    estimatedTime: '1-2 business days'
  },
  {
    number: 6,
    title: 'Receive Payment',
    description: 'Get paid quickly via your preferred method once evaluation is complete',
    icon: PoundSterling,
    details: [
      'Bank transfer (1-2 business days)',
      'Check by mail (5-7 business days)',
      'PayPal (instant)',
      'Cryptocurrency (instant)'
    ],
    estimatedTime: '1-2 days'
  }
];

const benefits = [
  {
    icon: Shield,
    title: 'Fully Insured',
    description: 'All shipments are fully insured up to £50,000'
  },
  {
    icon: TrendingUp,
    title: 'Best Prices',
    description: 'We offer competitive rates based on current market prices'
  },
  {
    icon: Award,
    title: 'Certified Experts',
    description: 'All evaluations performed by certified precious metals experts'
  },
  {
    icon: Lock,
    title: 'Secure Process',
    description: 'Bank-level security for all transactions and data'
  },
  {
    icon: Clock,
    title: 'Fast Processing',
    description: 'Most evaluations completed within 24-48 hours'
  },
  {
    icon: Sparkles,
    title: 'No Hidden Fees',
    description: 'Transparent pricing with no surprise charges'
  }
];

const faqs = [
  {
    question: 'How do you determine the value of my items?',
    answer: 'We use current market prices, professional testing equipment, and industry-standard evaluation methods. Our experts test for purity, weight, and condition to provide you with the most accurate valuation.'
  },
  {
    question: 'What if I don\'t agree with your valuation?',
    answer: 'If you\'re not satisfied with our offer, we\'ll return your items at no cost. We cover return shipping and insurance, so you have nothing to lose.'
  },
  {
    question: 'How long does the entire process take?',
    answer: 'From submission to payment, the process typically takes 5-10 business days. This includes shipping time (2-3 days), evaluation (1-2 days), and payment processing (1-2 days).'
  },
  {
    question: 'What types of items do you accept?',
    answer: 'We accept gold, silver, platinum, and palladium in various forms including jewellery, coins, bars, and scrap metal. Items must be genuine precious metals.'
  },
  {
    question: 'Is the shipping kit really free?',
    answer: 'Yes! We provide a free, secure shipping kit with prepaid shipping labels. The kit includes secure packaging, insurance, and tracking - all at no cost to you.'
  },
  {
    question: 'What payment methods do you offer?',
    answer: 'We offer multiple payment options including bank transfer, PayPal, check by mail, and cryptocurrency. Most payments are processed within 1-2 business days after evaluation.'
  }
];

export default function SellProcessPage() {
  const router = useRouter();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/20 via-transparent to-emerald-900/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              How It Works
            </h1>
            <p className="text-xl lg:text-2xl text-emerald-100 mb-8 leading-relaxed">
              Selling your precious metals is simple, secure, and fast. Follow these easy steps to get the best value for your items.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                style={{ 
                  backgroundColor: '#d4af37', // Gold
                  color: '#1a472a' // Emerald Green text
                }}
                className="hover:bg-amber-500 shadow-lg"
                onClick={() => router.push('/sell')}
              >
                Start Selling Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={() => router.push('/calculator')}
              >
                <Calculator className="w-5 h-5 mr-2" />
                Calculate Value
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="py-16 lg:py-24 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-4">
              Simple 6-Step Process
            </h2>
            <p className="text-lg text-emerald-800 max-w-2xl mx-auto">
              From quote to payment, we make selling your precious metals straightforward and transparent
            </p>
          </div>

          <div className="space-y-12">
            {processSteps.map((step, index) => (
              <div
                key={step.number}
                className="relative"
              >
                {/* Connector Line */}
                {index < processSteps.length - 1 && (
                  <div className="hidden lg:block absolute left-8 top-20 bottom-0 w-0.5 bg-gradient-to-b from-emerald-400 to-emerald-600 opacity-30"></div>
                )}

                <div className="flex flex-col lg:flex-row gap-8 items-start">
                  {/* Step Number & Icon */}
                  <div className="flex-shrink-0">
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-xl flex items-center justify-center text-white shadow-lg">
                        <step.icon className="w-6 h-6" />
                      </div>
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                        {step.number}
                      </div>
                    </div>
                  </div>

                  {/* Step Content */}
                  <div className="flex-1 bg-white rounded-xl shadow-lg border border-emerald-100 p-8 hover:shadow-xl transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-emerald-900 mb-2">
                          {step.title}
                        </h3>
                        <p className="text-emerald-800 text-lg mb-4">
                          {step.description}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                        <Clock className="w-4 h-4" />
                        <span>{step.estimatedTime}</span>
                      </div>
                    </div>

                    <ul className="space-y-3 mb-6">
                      {step.details.map((detail, detailIndex) => (
                        <li key={detailIndex} className="flex items-start">
                          <CheckCircle className="w-5 h-5 text-emerald-600 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-emerald-800">{detail}</span>
                        </li>
                      ))}
                    </ul>

                    {step.number === 1 && (
                      <Button
                        variant="outline"
                        size="sm"
                        style={{ 
                          borderColor: '#d4af37',
                          color: '#1a472a'
                        }}
                        onClick={() => router.push('/calculator')}
                        className="mt-4"
                      >
                        <Calculator className="w-4 h-4 mr-2" />
                        Try Calculator
                      </Button>
                    )}
                    {step.number === 2 && (
                      <Button
                        size="sm"
                        style={{ 
                          backgroundColor: '#d4af37', // Gold
                          color: '#1a472a' // Emerald Green text
                        }}
                        className="mt-4 hover:bg-amber-500"
                        onClick={() => router.push('/sell')}
                      >
                        Start Selling
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-4">
              Why Choose BRM Metal?
            </h2>
            <p className="text-lg text-emerald-800 max-w-2xl mx-auto">
              We make selling your precious metals safe, simple, and profitable
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 border border-emerald-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-lg flex items-center justify-center text-white mb-3">
                  <benefit.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold text-emerald-900 mb-2">
                  {benefit.title}
                </h3>
                <p className="text-emerald-800">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Summary */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-emerald-50 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-12 border border-emerald-100">
            <h2 className="text-3xl font-bold text-emerald-900 mb-8 text-center">
              Typical Timeline
            </h2>
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                 <div className="flex-shrink-0 w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                   <span className="text-emerald-700 font-bold text-sm">1</span>
                 </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-900">Get Quote & Submit Request</span>
                    <span className="text-sm text-emerald-700">5-10 minutes</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                  <span className="text-emerald-700 font-bold text-sm">2</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-900">Receive Courier Kit (if requested)</span>
                    <span className="text-sm text-emerald-700">2-3 business days</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                  <span className="text-emerald-700 font-bold text-sm">3</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-900">Ship Your Items</span>
                    <span className="text-sm text-emerald-700">1 day</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                  <span className="text-emerald-700 font-bold text-sm">4</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-900">Professional Evaluation</span>
                    <span className="text-sm text-emerald-700">1-2 business days</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-900">Receive Payment</span>
                    <span className="text-sm text-emerald-700">1-2 business days</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-emerald-200">
              <div className="text-center">
                <p className="text-lg font-semibold text-emerald-900 mb-2">
                  Total Time: <span className="text-emerald-700">5-10 Business Days</span>
                </p>
                <p className="text-sm text-emerald-700">
                  From submission to payment in your account
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-emerald-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-emerald-800">
              Everything you need to know about selling with BRM Metal
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white border border-emerald-100 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
              >
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-emerald-50 transition-colors"
                >
                  <span className="font-semibold text-emerald-900 pr-4">
                    {faq.question}
                  </span>
                  {expandedFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  )}
                </button>
                {expandedFaq === index && (
                  <div className="px-6 py-4 border-t border-emerald-100 bg-emerald-50">
                    <p className="text-emerald-800 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Sparkles className="w-16 h-16 mx-auto mb-6 text-amber-300" />
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Ready to Sell Your Precious Metals?
          </h2>
          <p className="text-xl text-emerald-100 mb-8 max-w-2xl mx-auto">
            Get started today and receive the best value for your items. Our process is simple, secure, and fast.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              style={{ 
                backgroundColor: '#d4af37', // Gold
                color: '#1a472a' // Emerald Green text
              }}
              className="hover:bg-amber-500 shadow-lg"
              onClick={() => router.push('/sell')}
            >
              Start Selling Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              onClick={() => router.push('/calculator')}
            >
              <Calculator className="w-5 h-5 mr-2" />
              Calculate Value First
            </Button>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-lg p-8 lg:p-12 border border-emerald-100">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-emerald-900 mb-4">
                Need Help?
              </h2>
              <p className="text-emerald-800">
                Our team is here to assist you with any questions about the selling process
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-8 h-8 text-emerald-700" />
                </div>
                <h3 className="font-semibold text-emerald-900 mb-2">Phone</h3>
                <p className="text-emerald-800">+1 (555) 123-4567</p>
                <p className="text-sm text-emerald-700">Mon-Fri, 9am-6pm EST</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-8 h-8 text-emerald-700" />
                </div>
                <h3 className="font-semibold text-emerald-900 mb-2">Email</h3>
                <p className="text-emerald-800">admin@titanforgemetals.co.uk</p>
                <p className="text-sm text-emerald-700">24/7 support</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-emerald-700" />
                </div>
                <h3 className="font-semibold text-emerald-900 mb-2">Address</h3>
                <p className="text-emerald-800">123 Trading Street</p>
                <p className="text-sm text-emerald-700">Financial District, NY 10001</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}