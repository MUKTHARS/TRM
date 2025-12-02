'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin, 
  Mail, 
  Phone, 
  MapPin,
  Shield,
  Truck,
  Award,
  Clock
} from 'lucide-react';

const footerLinks = {
  products: [
    { name: 'Gold Products', href: '/products?metalType=GOLD' },
    { name: 'Silver Products', href: '/products?metalType=SILVER' },
    { name: 'Platinum Products', href: '/products?metalType=PLATINUM' },
    { name: 'Palladium Products', href: '/products?metalType=PALLADIUM' },
    { name: 'All Products', href: '/products' },
  ],
  services: [
    { name: 'Metals Refining', href: '/services/refining' },
    { name: 'Secure Storage', href: '/services/storage' },
    { name: 'Investment Consultation', href: '/services/consultation' },
    { name: 'Price Alerts', href: '/pricing/alerts' },
    { name: 'Market Analysis', href: '/education/analysis' },
  ],
  education: [
    { name: 'Investment Guide', href: '/education/investment-guide' },
    { name: 'Market News', href: '/education/news' },
    { name: 'Blog', href: '/education/blog' },
    { name: 'Price Charts', href: '/pricing/charts' },
    { name: 'Metal Calculator', href: '/calculator' },
  ],
  company: [
    { name: 'About Us', href: '/about' },
    { name: 'Contact', href: '/contact' },
    { name: 'Press', href: '/press' },
    { name: 'Partnerships', href: '/partnerships' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '/legal/privacy' },
    { name: 'Terms of Service', href: '/legal/terms' },
    { name: 'Cookie Policy', href: '/legal/cookies' },
    { name: 'Refund Policy', href: '/legal/refunds' },
    { name: 'Shipping Policy', href: '/legal/shipping' },
  ],
};

const features = [
  {
    icon: Shield,
    title: 'Secure Trading',
    description: 'Bank-level security for all transactions',
  },
  {
    icon: Truck,
    title: 'Fast Shipping',
    description: 'Insured delivery worldwide',
  },
  {
    icon: Award,
    title: 'Certified Quality',
    description: 'All products are authenticated',
  },
  {
    icon: Clock,
    title: '24/7 Support',
    description: 'Expert assistance anytime',
  },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white relative">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-gradient-to-r from-gold-600/5 to-primary-600/5"></div>
      
      {/* Features section */}
      <div className="border-b border-slate-700/50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="flex items-center space-x-4 group">
                <div className="flex-shrink-0">
                  <div className="w-14 h-14 bg-gradient-to-br from-gold-500/20 to-gold-600/20 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="w-6 h-6 text-gold-400 group-hover:text-gold-300 transition-colors" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white/90 group-hover:text-white transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-slate-400 text-sm mt-1 group-hover:text-slate-300 transition-colors">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Company info */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-gold-500 via-gold-600 to-gold-700 rounded-2xl flex items-center justify-center shadow-xl group-hover:shadow-2xl group-hover:shadow-gold-500/25 transition-all duration-300">
                <div className="bg-gradient-to-br from-white/90 to-white/40 rounded-xl p-2">
                  <span className="text-gold-600 font-bold text-lg">RM</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-white/95 font-serif">
                  BRM Metal
                </span>
                <span className="text-sm text-slate-400 tracking-wider">PRECIOUS METALS TRADING</span>
              </div>
            </div>
            
            <p className="text-slate-300 mb-8 max-w-md leading-relaxed">
              Your trusted partner in metals trading. BRM Metal provides secure, 
              transparent, and professional services for investors worldwide.
            </p>
            
            {/* Contact info */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3 group">
                <div className="w-10 h-10 bg-slate-800/50 rounded-lg flex items-center justify-center group-hover:bg-gold-500/10 transition-colors">
                  <Phone className="w-5 h-5 text-gold-400" />
                </div>
                <span className="text-slate-300 group-hover:text-white transition-colors">
                  {process.env.NEXT_PUBLIC_CONTACT_PHONE}
                </span>
              </div>
              <div className="flex items-center space-x-3 group">
                <div className="w-10 h-10 bg-slate-800/50 rounded-lg flex items-center justify-center group-hover:bg-gold-500/10 transition-colors">
                  <Mail className="w-5 h-5 text-gold-400" />
                </div>
                <span className="text-slate-300 group-hover:text-white transition-colors">
                  {process.env.NEXT_PUBLIC_CONTACT_EMAIL}
                </span>
              </div>
              <div className="flex items-start space-x-3 group">
                <div className="w-10 h-10 bg-slate-800/50 rounded-lg flex items-center justify-center group-hover:bg-gold-500/10 transition-colors">
                  <MapPin className="w-5 h-5 text-gold-400" />
                </div>
                <span className="text-slate-300 group-hover:text-white transition-colors">
                  {process.env.NEXT_PUBLIC_CONTACT_ADDRESS}
                </span>
              </div>
            </div>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
              Products
              <span className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gold-500/50"></span>
            </h3>
            <ul className="space-y-3">
              {footerLinks.products.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-gold-400 transition-colors text-sm flex items-center group w-full py-1 cursor-pointer relative z-10"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-600/40 mr-2 group-hover:bg-gold-500 transition-colors"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
              Services
              <span className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gold-500/50"></span>
            </h3>
            <ul className="space-y-3">
              {footerLinks.services.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-gold-400 transition-colors text-sm flex items-center group w-full py-1 cursor-pointer relative z-10"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-600/40 mr-2 group-hover:bg-gold-500 transition-colors"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Education */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
              Education
              <span className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gold-500/50"></span>
            </h3>
            <ul className="space-y-3">
              {footerLinks.education.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-gold-400 transition-colors text-sm flex items-center group w-full py-1 cursor-pointer relative z-10"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-600/40 mr-2 group-hover:bg-gold-500 transition-colors"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
              Company
              <span className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gold-500/50"></span>
            </h3>
            <ul className="space-y-3 mb-8">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-gold-400 transition-colors text-sm flex items-center group w-full py-1 cursor-pointer relative z-10"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-600/40 mr-2 group-hover:bg-gold-500 transition-colors"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Social links */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-4 relative inline-block">
                Follow Us
                <span className="absolute -bottom-2 left-0 w-8 h-0.5 bg-gold-500/50"></span>
              </h4>
              <div className="flex space-x-3">
                <a
                  href="#"
                  className="w-10 h-10 bg-slate-800/50 rounded-lg flex items-center justify-center hover:bg-gold-500/10 transition-colors group"
                  title="Follow us on Facebook"
                  aria-label="Facebook"
                >
                  <Facebook className="w-5 h-5 text-slate-400 group-hover:text-gold-400 transition-colors" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-slate-800/50 rounded-lg flex items-center justify-center hover:bg-gold-500/10 transition-colors group"
                  title="Follow us on Twitter"
                  aria-label="Twitter"
                >
                  <Twitter className="w-5 h-5 text-slate-400 group-hover:text-gold-400 transition-colors" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-slate-800/50 rounded-lg flex items-center justify-center hover:bg-gold-500/10 transition-colors group"
                  title="Follow us on Instagram"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5 text-slate-400 group-hover:text-gold-400 transition-colors" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-slate-800/50 rounded-lg flex items-center justify-center hover:bg-gold-500/10 transition-colors group"
                  title="Follow us on LinkedIn"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-5 h-5 text-slate-400 group-hover:text-gold-400 transition-colors" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom section */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-gold-600/5 via-transparent to-gold-600/5"></div>
        <div className="border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-slate-400 text-sm">
                © {currentYear} <span className="text-white font-medium">BRM Metal Trading Platform</span>. All rights reserved.
              </div>
              
              <div className="flex flex-wrap justify-center md:justify-end gap-x-8 gap-y-2">
                {footerLinks.legal.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className="text-slate-400 hover:text-gold-400 transition-colors text-sm relative group"
                  >
                    {link.name}
                    <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-gold-400 group-hover:w-full transition-all duration-300"></span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}