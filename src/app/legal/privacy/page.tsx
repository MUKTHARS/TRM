'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Shield, Eye, Lock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function PrivacyPolicyPage() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="relative text-white overflow-hidden min-h-[40vh] flex items-center"
        style={{
          background: `
            linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
            radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                Privacy Policy
              </span>
            </h1>
            <p className="text-xl text-white leading-relaxed max-w-3xl mx-auto">
              Your privacy is our priority. Learn how we protect and handle your personal information.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy Policy Content */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">

            {/* Intro banner */}
            <div className="bg-gradient-to-r from-emerald-50 to-white rounded-2xl p-8 mb-12 border border-emerald-100 space-y-3">
              <div className="flex items-center mb-2">
                <Shield className="w-8 h-8 text-amber-500 mr-3 flex-shrink-0" />
                <h2 className="text-2xl font-bold text-emerald-900 m-0">Privacy Policy</h2>
              </div>
              <p className="text-emerald-800 leading-relaxed">
                This Privacy Policy explains how Titan Forge Metals Ltd collects, uses, stores, and protects personal information when you use our services, visit our premises, or interact with our website.
              </p>
              <p className="text-emerald-800 leading-relaxed">
                We are committed to safeguarding customer information and ensuring that all personal data is handled responsibly and securely in accordance with applicable UK data protection laws, including the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.
              </p>
              <p className="text-emerald-800 leading-relaxed m-0">
                By using our website or services, you agree to the collection and use of information as outlined in this policy.
              </p>
            </div>

            <div className="space-y-12">

              {/* 1. Information We Collect */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6 flex items-center">
                  <Eye className="w-8 h-8 text-amber-500 mr-3" />
                  1. Information We Collect
                </h2>
                <p className="text-emerald-800 leading-relaxed mb-4">To provide our services effectively, we may collect certain personal information when you interact with Titan Forge Metals Ltd.</p>
                <div className="space-y-4">
                  {[
                    {
                      title: 'Personal Details',
                      items: ['Full name', 'Billing or residential address', 'Identification details where required']
                    },
                    {
                      title: 'Contact Information',
                      items: ['Telephone number', 'Email address', 'Postal address']
                    },
                    {
                      title: 'Transaction Records',
                      items: ['Purchase orders', 'Sales transactions', 'Scrap metal enquiries', 'Previous communications with our team']
                    },
                    {
                      title: 'Website Enquiries',
                      items: ['Enquiry details', 'Submitted messages', 'Technical information such as IP address']
                    }
                  ].map((cat, i) => (
                    <div key={i} className="bg-white rounded-xl p-6 border border-emerald-100">
                      <h3 className="text-lg font-semibold text-emerald-900 mb-3">{cat.title}</h3>
                      <ul className="space-y-2">
                        {cat.items.map((item, j) => (
                          <li key={j} className="flex items-start">
                            <CheckCircle className="w-4 h-4 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                            <span className="text-emerald-800">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <div className="bg-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-lg font-semibold text-emerald-900 mb-2">CCTV Monitoring</h3>
                    <p className="text-emerald-800 leading-relaxed">For security and safety purposes, CCTV cameras operate within our business premises. Recorded footage may be retained for security monitoring and fraud prevention.</p>
                  </div>
                  <div className="bg-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-lg font-semibold text-emerald-900 mb-2">Compliance and Fraud Prevention</h3>
                    <p className="text-emerald-800 leading-relaxed mb-2">In certain cases, we may request identification or other documentation to meet regulatory requirements and help prevent fraud or financial crime. Information provided for these purposes may be verified through relevant agencies where required by law.</p>
                    <p className="text-emerald-800 leading-relaxed">Titan Forge Metals Ltd does not conduct credit checks, and any interaction with our company will not affect your credit rating.</p>
                  </div>
                </div>
              </div>

              {/* 2. How We Use Your Information */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6 flex items-center">
                  <Lock className="w-8 h-8 text-amber-500 mr-3" />
                  2. How We Use Your Information
                </h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-2">
                  <p className="text-emerald-800 leading-relaxed mb-3">The information collected is used for legitimate business purposes, including:</p>
                  {['Processing customer transactions', 'Responding to enquiries', 'Verifying customer identity where legally required', 'Maintaining transaction records for accounting and compliance', 'Improving customer service and communication'].map((item, i) => (
                    <div key={i} className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-emerald-800">{item}</span>
                    </div>
                  ))}
                  <p className="text-emerald-800 leading-relaxed pt-2">We may also use information to help detect and prevent fraud or other unlawful activity.</p>
                </div>
              </div>

              {/* 3. Sharing of Personal Information */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">3. Sharing of Personal Information</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p className="text-emerald-800 leading-relaxed">Titan Forge Metals Ltd respects customer privacy and does not sell or rent personal data to third parties.</p>
                  <p className="text-emerald-800 leading-relaxed">Information may only be shared under limited circumstances, including:</p>
                  {['Where required by law', 'When requested by law enforcement or regulatory authorities', 'When necessary to comply with financial or anti-money laundering regulations'].map((item, i) => (
                    <div key={i} className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-emerald-800">{item}</span>
                    </div>
                  ))}
                  <p className="text-emerald-800 leading-relaxed">Where third-party services are used for operational purposes (such as payment processing or delivery services), only the minimum necessary information will be shared.</p>
                </div>
              </div>

              {/* 4. Data Storage and Security */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">4. Data Storage and Security</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p className="text-emerald-800 leading-relaxed">We take appropriate security measures to protect personal information from unauthorised access, misuse, or loss.</p>
                  <p className="text-emerald-800 leading-relaxed">Customer information is stored using secure systems and is only accessible to authorised personnel who require access to perform their duties.</p>
                  <p className="text-emerald-800 leading-relaxed">We maintain internal procedures to ensure that all data is handled responsibly and in compliance with legal obligations.</p>
                </div>
              </div>

              {/* 5. Accessing or Updating Your Data */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">5. Accessing or Updating Your Data</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p className="text-emerald-800 leading-relaxed">You have the right to request access to the personal information we hold about you.</p>
                  <p className="text-emerald-800 leading-relaxed">If you believe any information we hold is incorrect or outdated, you may request that it be corrected.</p>
                  <p className="text-emerald-800 leading-relaxed">Customers may also request that their personal data be removed where legally permissible.</p>
                  <p className="text-emerald-800 leading-relaxed">To make a request regarding your personal data, please contact Titan Forge Metals Ltd using the contact details provided on our website.</p>
                </div>
              </div>

              {/* 6. Data Retention */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">6. Data Retention</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p className="text-emerald-800 leading-relaxed">Personal information is retained only for as long as necessary to fulfil the purposes for which it was collected, including meeting legal, regulatory, or accounting requirements.</p>
                  <p className="text-emerald-800 leading-relaxed">After this period, data will be securely deleted or anonymised where appropriate.</p>
                </div>
              </div>

              {/* 7. Cookies */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">7. Cookies</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p className="text-emerald-800 leading-relaxed">Our website uses cookies to improve user experience and monitor website performance.</p>
                  <p className="text-emerald-800 leading-relaxed">Cookies are small data files stored on your device when visiting a website. These files help the website operate effectively and allow us to understand how visitors interact with our services.</p>
                  <p className="text-emerald-800 leading-relaxed">Cookies may be used to:</p>
                  {['Enable essential website functionality', 'Enhance security', 'Analyse website traffic and performance', 'Improve the overall user experience'].map((item, i) => (
                    <div key={i} className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-emerald-800">{item}</span>
                    </div>
                  ))}
                  <p className="text-emerald-800 leading-relaxed">Most web browsers allow users to manage or disable cookies through their browser settings.</p>
                </div>
              </div>

              {/* 8. Managing Cookie Preferences */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">8. Managing Cookie Preferences</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p className="text-emerald-800 leading-relaxed">You may choose to accept or reject cookies through your browser settings. Most browsers allow you to:</p>
                  {['Delete stored cookies', 'Block certain cookies', 'Receive notifications before cookies are stored'].map((item, i) => (
                    <div key={i} className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-emerald-800">{item}</span>
                    </div>
                  ))}
                  <p className="text-emerald-800 leading-relaxed">For guidance on managing cookies, please refer to the help section of your web browser.</p>
                </div>
              </div>

              {/* 9. Changes to This Policy */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6">9. Changes to This Policy</h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p className="text-emerald-800 leading-relaxed">Titan Forge Metals Ltd may update this Privacy Policy from time to time to reflect changes in legal requirements or business practices.</p>
                  <p className="text-emerald-800 leading-relaxed">Any updates will be published on our website and will take effect immediately upon publication.</p>
                </div>
              </div>

              {/* Policies and Statements */}
              <div className="pt-4">
                <h2 className="text-3xl font-bold text-emerald-900 mb-4">Policies and Statements</h2>
                <p className="text-emerald-800 leading-relaxed mb-8">This section outlines the key regulatory, ethical, and operational policies followed by Titan Forge Metals Ltd. These policies demonstrate our commitment to responsible trading, regulatory compliance, and transparent business practices within the precious metals industry.</p>

                <div className="space-y-8">
                  {/* AML Policy */}
                  <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-2xl font-bold text-emerald-900 mb-4">Anti-Money Laundering (AML) Policy Statement – 2026</h3>
                    <div className="space-y-3">
                      <p className="text-emerald-800 leading-relaxed">As a precious metals dealer operating in the bullion and scrap metal sector, Titan Forge Metals Ltd recognises the importance of preventing financial crime and ensuring that our services are not misused for money laundering or terrorist financing.</p>
                      <p className="text-emerald-800 leading-relaxed">Our company maintains strict internal procedures developed in line with current UK legislation, including:</p>
                      {['Proceeds of Crime Act 2002', 'Terrorism Act 2000', 'Money Laundering Regulations 2007', 'Money Laundering and Terrorist Financing (Amendment) Regulations 2024'].map((item, i) => (
                        <div key={i} className="flex items-start">
                          <CheckCircle className="w-4 h-4 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-emerald-800">{item}</span>
                        </div>
                      ))}
                      <p className="text-emerald-800 leading-relaxed pt-1">We actively monitor transactions and customer activity to identify potential risks associated with money laundering or financial crime.</p>
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-2">Staff Training</h4>
                        <p className="text-emerald-800 leading-relaxed">All employees receive regular training regarding identification of suspicious transactions, anti-money laundering procedures, and reporting requirements under UK law.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-2">Suspicious Activity Reporting</h4>
                        <p className="text-emerald-800 leading-relaxed">If a transaction raises concerns, employees are trained to report the matter internally. Where necessary, Suspicious Activity Reports (SARs) may be submitted to the National Crime Agency in accordance with legal requirements.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-2">Record Keeping</h4>
                        <p className="text-emerald-800 leading-relaxed">Customer transaction records and related documentation are retained for a minimum period of five years, in line with regulatory obligations.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-2">Customer Due Diligence</h4>
                        <p className="text-emerald-800 leading-relaxed">Titan Forge Metals Ltd applies a risk-based approach to customer verification and may conduct identity checks where required, collecting identification documents, contact information, and transaction records, all handled in compliance with applicable data protection regulations.</p>
                      </div>
                    </div>
                  </div>

                  {/* Fair Precious Metals Policy */}
                  <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-2xl font-bold text-emerald-900 mb-4">Fair Precious Metals Policy</h3>
                    <div className="space-y-3">
                      <p className="text-emerald-800 leading-relaxed">Titan Forge Metals Ltd is committed to responsible sourcing and ethical trading practices. Our policies aim to ensure that all precious metals handled through our business originate from legitimate sources.</p>
                      <p className="text-emerald-800 leading-relaxed">Customers using our services confirm that:</p>
                      {['They are 18 years of age or older', 'They have the legal authority to sell the metals they provide', 'The metals are free from any legal claim or dispute', 'All information provided during a transaction is accurate and truthful'].map((item, i) => (
                        <div key={i} className="flex items-start">
                          <CheckCircle className="w-4 h-4 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-emerald-800">{item}</span>
                        </div>
                      ))}
                      <p className="text-emerald-800 leading-relaxed">For transactions exceeding certain values, customers may be asked to provide valid identification or proof of address in order to meet regulatory requirements.</p>
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-2">Trade Customer Declaration</h4>
                        <p className="text-emerald-800 leading-relaxed mb-2">Businesses wishing to trade with Titan Forge Metals Ltd must confirm that they are the legitimate owners of goods being sold, that goods have been obtained from lawful sources, and that their operations comply with relevant national and international laws. Trade partners must also confirm their business practices do not involve child labour and follow applicable environmental and responsible sourcing standards.</p>
                      </div>
                    </div>
                  </div>

                  {/* Confidentiality and Data Protection Policy */}
                  <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-2xl font-bold text-emerald-900 mb-4">Confidentiality and Data Protection Policy – 2026</h3>
                    <div className="space-y-3">
                      <p className="text-emerald-800 leading-relaxed">Titan Forge Metals Ltd is committed to protecting personal data and maintaining the confidentiality of customer information. Our data protection framework is designed to comply with the UK General Data Protection Regulation and Data Protection Act 2018.</p>
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-2">Data Processing Principles</h4>
                        <p className="text-emerald-800 leading-relaxed mb-2">Personal data processed by Titan Forge Metals Ltd will be:</p>
                        {['Collected for legitimate and clearly defined purposes', 'Handled in a lawful and transparent manner', 'Limited to what is necessary for business operations', 'Kept accurate and up to date', 'Retained only for as long as required by law or operational needs'].map((item, i) => (
                          <div key={i} className="flex items-start">
                            <CheckCircle className="w-4 h-4 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                            <span className="text-emerald-800">{item}</span>
                          </div>
                        ))}
                      </div>
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-2">Use of Personal Data</h4>
                        <p className="text-emerald-800 leading-relaxed mb-2">Customer information may be used for: managing accounts and transactions, verifying identity where required, complying with legal and regulatory obligations, preventing fraud and financial crime, and maintaining accurate business records.</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-emerald-900 mb-2">Data Retention</h4>
                        <p className="text-emerald-800 leading-relaxed">Personal information is generally retained for a minimum of five years, as required by regulatory and accounting obligations. In certain cases, data may be retained longer where required for legal investigations or regulatory reviews.</p>
                      </div>
                    </div>
                  </div>

                  {/* Social, Ethical and Environmental Principles */}
                  <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-6 border border-emerald-100">
                    <h3 className="text-2xl font-bold text-emerald-900 mb-4">Social, Ethical and Environmental Principles</h3>
                    <div className="space-y-4">
                      <p className="text-emerald-800 leading-relaxed">Titan Forge Metals Ltd recognises its responsibility to operate in a socially responsible and environmentally conscious manner. Our business principles focus on three key areas:</p>
                      {[
                        { title: 'Social Responsibility', desc: 'We are committed to maintaining ethical working conditions and ensuring that all individuals connected with our business are treated fairly and respectfully.' },
                        { title: 'Ethical Trading', desc: 'Our company actively works to prevent the circulation of illegally obtained precious metals and supports responsible sourcing practices throughout the supply chain.' },
                        { title: 'Environmental Awareness', desc: 'Where possible, we encourage the recycling and responsible handling of precious metals, helping to reduce the environmental impact associated with mining and metal production.' }
                      ].map((item, i) => (
                        <div key={i} className="flex gap-4">
                          <div className="w-1 flex-shrink-0 rounded-full bg-gradient-to-b from-amber-400 to-amber-600"></div>
                          <div>
                            <h4 className="font-semibold text-emerald-900 mb-1">{item.title}</h4>
                            <p className="text-emerald-800 leading-relaxed">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                      <p className="text-emerald-800 leading-relaxed pt-2">Titan Forge Metals Ltd continuously reviews and updates its policies to ensure compliance with evolving regulations and industry standards. Our objective is to maintain a trusted and transparent environment where customers, investors, and trade partners can conduct precious metals transactions with confidence.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center pt-8 border-t border-emerald-200">
                <p className="text-emerald-700 mb-6">
                  <strong>Last Updated:</strong> January 1, 2026
                </p>
                <Button variant="default" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                  <Link href="/contact">
                    Contact Privacy Team
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}