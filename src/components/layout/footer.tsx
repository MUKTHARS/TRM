'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Shield,
  Truck,
  Award,
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { CONTACT_INFO } from '@/lib/config';
import logoImage from '@/assets/logov6_nobg.png';

const footerLinks = {
  products: [
    { name: 'Gold Products',     href: '/products?metalType=GOLD' },
    { name: 'Silver Products',   href: '/products?metalType=SILVER' },
    { name: 'Platinum Products', href: '/products?metalType=PLATINUM' },
    { name: 'Palladium Products',href: '/products?metalType=PALLADIUM' },
    { name: 'All Products',      href: '/products' },
  ],
  services: [
    { name: 'Hallmark Assay Guide', href: '/services/hallmark-assay-guide' },
    { name: 'Royal Mail Delivery',  href: '/services/delivery' },
  ],
  education: [
    { name: 'Market News',       href: '/education/news' },
    { name: 'Price Charts',      href: '/pricing/charts' },
    { name: 'Price Calculator',  href: '/sell/sell-gold-calculator' },
  ],
  company: [
    { name: 'About Us',    href: '/about' },
    { name: 'Contact',     href: '/contact' },
    { name: 'Press',       href: '/press' },
    { name: 'Partnerships',href: '/partnerships' },
  ],
  legal: [
    { name: 'Privacy Policy',  href: '/legal/privacy' },
    { name: 'Terms of Service', href: '/legal/terms' },
    { name: 'Cookie Policy',   href: '/legal/cookies' },
    { name: 'Shipping Policy', href: '/legal/shipping' },
  ],
};

const features = [
  { icon: Shield, title: 'Secure Trading',   description: 'Bank-level security for all transactions' },
  { icon: Truck,  title: 'Fast Shipping',    description: 'Insured delivery worldwide' },
  { icon: Award,  title: 'Certified Quality',description: 'All products are authenticated' },
  { icon: Clock,  title: '24/7 Support',     description: 'Expert assistance anytime' },
];

/* Shared inline font objects — matching homepage */
const serif = { fontFamily: "'Playfair Display', Georgia, serif" };
const sans  = { fontFamily: "'Inter', system-ui, sans-serif" };

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0d0d0d] text-white relative" style={sans}>

      {/* ── FEATURE STRIP ── */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="flex items-start gap-4 group">
                <div className="flex-shrink-0 w-10 h-10 border border-white/20 flex items-center justify-center text-white group-hover:bg-white/10 transition-all duration-300">
                  <feature.icon className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-white/70 leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── MAIN GRID ── */}
      <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 lg:gap-8">

          {/* Brand column */}
          <div className="lg:col-span-2">
            {/* Logo */}
            <div className="mb-6">
              <Image
                src={logoImage}
                alt="Titan Forge Metals London"
                width={120}
                height={120}
                className="h-24 w-24 object-contain brightness-0 invert opacity-80 hover:opacity-100 transition-opacity duration-300"
              />
            </div>

            <p className="text-white/70 text-sm leading-relaxed mb-8 max-w-xs" style={sans}>
              More than a trading platform — Titan Forge Metals is your trusted partner in precious metals.
            </p>

            {/* Contact */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 group">
                <div className="flex-shrink-0 w-8 h-8 border border-white/20 flex items-center justify-center text-white group-hover:bg-white/10 transition-all duration-300">
                  <Mail style={{ width: '14px', height: '14px' }} />
                </div>
                <span className="text-white/70 text-xs group-hover:text-white transition-colors duration-300">
                  {CONTACT_INFO.email}
                </span>
              </div>

              <a
                href="https://maps.app.goo.gl/UZXbWeKJ97FAcXU69"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 group"
              >
                <div className="flex-shrink-0 w-8 h-8 border border-white/20 flex items-center justify-center text-white group-hover:bg-white/10 transition-all duration-300 mt-0.5">
                  <MapPin style={{ width: '14px', height: '14px' }} />
                </div>
                <span className="text-white/70 text-xs leading-relaxed group-hover:text-white transition-colors duration-300">
                  1st floor suite 8A, 34–35 Hatton Garden,<br />London EC1N 8DX
                </span>
              </a>
            </div>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-white mb-5" style={serif}>
              Products
            </h3>
            <ul className="space-y-2">
              {footerLinks.products.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-white/70 hover:text-white text-xs transition-colors duration-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services + Education stacked */}
          <div className="space-y-8">
            <div>
              <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-white mb-5" style={serif}>
                Services
              </h3>
              <ul className="space-y-2">
                {footerLinks.services.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-white/70 hover:text-white text-xs transition-colors duration-300"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-white mb-5" style={serif}>
                Education
              </h3>
              <ul className="space-y-2">
                {footerLinks.education.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-white/70 hover:text-white text-xs transition-colors duration-300"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-white mb-5" style={serif}>
              Company
            </h3>
            <ul className="space-y-2 mb-8">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-white/70 hover:text-white text-xs transition-colors duration-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Social */}
            <div>
              <h4 className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white mb-3">Follow Us</h4>
              <div className="flex gap-2">
                {[
                  { icon: Facebook,  label: 'Facebook' },
                  { icon: Twitter,   label: 'Twitter' },
                  { icon: Instagram, label: 'Instagram' },
                  { icon: Linkedin,  label: 'LinkedIn' },
                ].map(({ icon: Icon, label }) => (
                  <a
                    key={label}
                    href="#"
                    aria-label={label}
                    title={`Follow us on ${label}`}
                    className="w-8 h-8 border border-white/20 flex items-center justify-center text-white hover:bg-white/10 transition-all duration-300"
                  >
                    <Icon style={{ width: '13px', height: '13px' }} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Newsletter column */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-white mb-5" style={serif}>
              Stay Updated
            </h3>
            <p className="text-white/70 text-xs leading-relaxed mb-4" style={sans}>
              Market insights, price alerts, and exclusive offers.
            </p>
            <div className="flex flex-col gap-2">
              <input
                type="email"
                placeholder="Your email address"
                className="w-full bg-white/5 border border-white/20 text-white placeholder-white/30 text-xs px-3 py-2.5 focus:outline-none focus:border-white/40 focus:bg-white/10 transition-all duration-300"
                style={sans}
              />
              <button
                className="w-full bg-white/10 hover:bg-white/20 text-white text-xs font-medium py-2.5 transition-all duration-300 flex items-center justify-center gap-2 group"
                style={sans}
              >
                Subscribe
                <ArrowUpRight
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
                  style={{ width: '12px', height: '12px' }}
                />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* ── BOTTOM BAR ── */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3">

            <p className="text-white/60 text-xs" style={sans}>
              © {currentYear}{' '}
              <span className="text-white" style={serif}>Titan Forge Metals</span>.{' '}
              All rights reserved.
            </p>

            <div className="flex flex-wrap justify-center md:justify-end gap-x-6 gap-y-2">
              {footerLinks.legal.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-white/60 hover:text-white text-xs transition-colors duration-300"
                >
                  {link.name}
                </Link>
              ))}
            </div>

          </div>
        </div>
      </div>

    </footer>
  );
}



// 'use client';

// import React from 'react';
// import Link from 'next/link';
// import Image from 'next/image';
// import { 
//   Facebook, 
//   Twitter, 
//   Instagram, 
//   Linkedin, 
//   Mail, 
//   MapPin,
//   Shield,
//   Truck,
//   Award,
//   Clock,
//   Sparkles
// } from 'lucide-react';
// import { CONTACT_INFO } from '@/lib/config';
// import logoImage from '@/assets/logov6_nobg.png';

// const footerLinks = {
//   products: [
//     { name: 'Gold Products', href: '/products?metalType=GOLD' },
//     { name: 'Silver Products', href: '/products?metalType=SILVER' },
//     { name: 'Platinum Products', href: '/products?metalType=PLATINUM' },
//     { name: 'Palladium Products', href: '/products?metalType=PALLADIUM' },
//     { name: 'All Products', href: '/products' },
//   ],
//   services: [
//     { name: 'Hallmark Assay Guide', href: '/services/hallmark-assay-guide' },
//     { name: 'Royal Mail Delivery', href: '/services/delivery' },
//   ],
//   education: [
//     { name: 'Market News', href: '/education/news' },
//     { name: 'Price Charts', href: '/pricing/charts' },
//     { name: 'Price Calculator', href: '/sell/sell-gold-calculator' },
//   ],
//   company: [
//     { name: 'About Us', href: '/about' },
//     { name: 'Contact', href: '/contact' },
//     { name: 'Press', href: '/press' },
//     { name: 'Partnerships', href: '/partnerships' },
//   ],
//   legal: [
//     { name: 'Privacy Policy', href: '/legal/privacy' },
//     { name: 'Terms of Service', href: '/legal/terms' },
//     { name: 'Cookie Policy', href: '/legal/cookies' },
//     { name: 'Shipping Policy', href: '/legal/shipping' },
//   ],
// };

// const features = [
//   {
//     icon: Shield,
//     title: 'Secure Trading',
//     description: 'Bank-level security for all transactions',
//   },
//   {
//     icon: Truck,
//     title: 'Fast Shipping',
//     description: 'Insured delivery worldwide',
//   },
//   {
//     icon: Award,
//     title: 'Certified Quality',
//     description: 'All products are authenticated',
//   },
//   {
//     icon: Clock,
//     title: '24/7 Support',
//     description: 'Expert assistance anytime',
//   },
// ];

// export function Footer() {
//   const currentYear = new Date().getFullYear();

//   return (
//     <footer className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950 text-white relative">
//       {/* Subtle background pattern */}
//       <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/5 to-amber-500/5 pointer-events-none"></div>
      
//       {/* Features section */}
//       <div className="border-b border-emerald-700 relative">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//             {features.map((feature) => (
//               <div key={feature.title} className="flex items-center space-x-4 group">
//                 <div className="flex-shrink-0">
//                   <div className="w-14 h-14 bg-gradient-to-br from-emerald-600/20 to-amber-500/20 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 border border-emerald-500/20">
//                     <feature.icon className="w-6 h-6 text-amber-300 group-hover:text-amber-200 transition-colors" />
//                   </div>
//                 </div>
//                 <div>
//                   <h3 className="text-lg font-semibold text-white/90 group-hover:text-white transition-colors">
//                     {feature.title}
//                   </h3>
//                   <p className="text-emerald-100 text-sm mt-1 group-hover:text-emerald-50 transition-colors">
//                     {feature.description}
//                   </p>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Main footer content */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
//           {/* Company info */}
//           <div className="lg:col-span-2">
//             <div className="flex items-center space-x-4 mb-6 group">
//               <Image
//                 src={logoImage}
//                 alt="Titan Forge Metals London"
//                 width={160}
//                 height={160}
//                 className="h-48 w-48 object-contain group-hover:scale-105 transition-transform duration-300"
//               />
//             </div>
//             <p className="text-emerald-100 mb-8 max-w-md leading-relaxed">
//   More than a trading platform — Titan Forge Metals is your trusted partner in precious metals.
//   We combine transparency, security, and real expertise to help you invest with confidence,
//   clarity, and peace of mind.
// </p>

//             {/* <p className="text-emerald-100 mb-8 max-w-md leading-relaxed">
//               Your trusted partner in metals trading. BRM Metal provides secure, 
//               transparent, and professional services for investors worldwide.
//             </p> */}
            
//             {/* Contact info */}
//             <div className="space-y-4">
//               <div className="flex items-center space-x-3 group">
//                 <div className="w-10 h-10 bg-emerald-700/50 rounded-lg flex items-center justify-center group-hover:bg-emerald-600/70 transition-colors border border-emerald-600/30">
//                   <Mail className="w-5 h-5 text-amber-300" />
//                 </div>
//                 <span className="text-emerald-100 group-hover:text-white transition-colors">
//                     {CONTACT_INFO.email}
//                   </span>
//               </div>
//               <a
//                 href="https://maps.app.goo.gl/UZXbWeKJ97FAcXU69"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="flex items-start space-x-3 group cursor-pointer"
//               >
//                 <div className="w-10 h-10 bg-emerald-700/50 rounded-lg flex items-center justify-center group-hover:bg-emerald-600/70 transition-colors border border-emerald-600/30">
//                   <MapPin className="w-5 h-5 text-amber-300" />
//                 </div>
//                 <span className="text-amber-300 underline group-hover:text-amber-200 transition-colors">
//                   1st floor suite 8A, 34-35 Hatton Garden, London EC1N 8DX
//                 </span>
//               </a>
//             </div>
//           </div>

//           {/* Products */}
//           <div>
//             <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
//               Products
//               <span className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gradient-to-r from-amber-400 to-amber-500"></span>
//             </h3>
//             <ul className="space-y-3">
//               {footerLinks.products.map((link) => (
//                 <li key={link.name}>
//                   <Link
//                     href={link.href}
//                     className="text-emerald-100 hover:text-amber-300 transition-colors text-sm flex items-center group w-full py-1 cursor-pointer relative z-10"
//                   >
//                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 mr-2 group-hover:bg-amber-400 transition-colors"></span>
//                     {link.name}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           {/* Services */}
//           <div>
//             <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
//               Services
//               <span className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gradient-to-r from-amber-400 to-amber-500"></span>
//             </h3>
//             <ul className="space-y-3">
//               {footerLinks.services.map((link) => (
//                 <li key={link.name}>
//                   <Link
//                     href={link.href}
//                     className="text-emerald-100 hover:text-amber-300 transition-colors text-sm flex items-center group w-full py-1 cursor-pointer relative z-10"
//                   >
//                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 mr-2 group-hover:bg-amber-400 transition-colors"></span>
//                     {link.name}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           {/* Education */}
//           <div>
//             <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
//               Education
//               <span className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gradient-to-r from-amber-400 to-amber-500"></span>
//             </h3>
//             <ul className="space-y-3">
//               {footerLinks.education.map((link) => (
//                 <li key={link.name}>
//                   <Link
//                     href={link.href}
//                     className="text-emerald-100 hover:text-amber-300 transition-colors text-sm flex items-center group w-full py-1 cursor-pointer relative z-10"
//                   >
//                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 mr-2 group-hover:bg-amber-400 transition-colors"></span>
//                     {link.name}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           {/* Company */}
//           <div>
//             <h3 className="text-lg font-semibold text-white mb-6 relative inline-block">
//               Company
//               <span className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gradient-to-r from-amber-400 to-amber-500"></span>
//             </h3>
//             <ul className="space-y-3 mb-8">
//               {footerLinks.company.map((link) => (
//                 <li key={link.name}>
//                   <Link
//                     href={link.href}
//                     className="text-emerald-100 hover:text-amber-300 transition-colors text-sm flex items-center group w-full py-1 cursor-pointer relative z-10"
//                   >
//                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 mr-2 group-hover:bg-amber-400 transition-colors"></span>
//                     {link.name}
//                   </Link>
//                 </li>
//               ))}
//             </ul>

//             {/* Social links */}
//             <div>
//               <h4 className="text-sm font-semibold text-white mb-4 relative inline-block">
//                 Follow Us
//                 <span className="absolute -bottom-2 left-0 w-8 h-0.5 bg-gradient-to-r from-amber-400 to-amber-500"></span>
//               </h4>
//               <div className="flex space-x-3">
//                 <a
//                   href="#"
//                   className="w-10 h-10 bg-emerald-700/50 rounded-lg flex items-center justify-center hover:bg-emerald-600/70 transition-colors group border border-emerald-600/30"
//                   title="Follow us on Facebook"
//                   aria-label="Facebook"
//                 >
//                   <Facebook className="w-5 h-5 text-amber-300 group-hover:text-amber-200 transition-colors" />
//                 </a>
//                 <a
//                   href="#"
//                   className="w-10 h-10 bg-emerald-700/50 rounded-lg flex items-center justify-center hover:bg-emerald-600/70 transition-colors group border border-emerald-600/30"
//                   title="Follow us on Twitter"
//                   aria-label="Twitter"
//                 >
//                   <Twitter className="w-5 h-5 text-amber-300 group-hover:text-amber-200 transition-colors" />
//                 </a>
//                 <a
//                   href="#"
//                   className="w-10 h-10 bg-emerald-700/50 rounded-lg flex items-center justify-center hover:bg-emerald-600/70 transition-colors group border border-emerald-600/30"
//                   title="Follow us on Instagram"
//                   aria-label="Instagram"
//                 >
//                   <Instagram className="w-5 h-5 text-amber-300 group-hover:text-amber-200 transition-colors" />
//                 </a>
//                 <a
//                   href="#"
//                   className="w-10 h-10 bg-emerald-700/50 rounded-lg flex items-center justify-center hover:bg-emerald-600/70 transition-colors group border border-emerald-600/30"
//                   title="Follow us on LinkedIn"
//                   aria-label="LinkedIn"
//                 >
//                   <Linkedin className="w-5 h-5 text-amber-300 group-hover:text-amber-200 transition-colors" />
//                 </a>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Bottom section */}
//       <div className="relative">
//         <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/5 via-transparent to-amber-500/5 pointer-events-none"></div>
//         <div className="border-t border-emerald-700">
//           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//             <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
//               <div className="text-emerald-100 text-sm">
//                 © {currentYear} <span className="text-white font-medium">Titan Forge Metals</span>. All rights reserved.
//               </div>
              
//               <div className="flex flex-wrap justify-center md:justify-end gap-x-8 gap-y-2">
//                 {footerLinks.legal.map((link) => (
//                   <Link
//                     key={link.name}
//                     href={link.href}
//                     className="text-emerald-100 hover:text-amber-300 transition-colors text-sm relative group"
//                   >
//                     {link.name}
//                     <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-amber-400 group-hover:w-full transition-all duration-300"></span>
//                   </Link>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// }