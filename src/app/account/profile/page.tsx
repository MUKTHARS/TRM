'use client';

import React, { useState } from 'react';
import { User, Mail, Phone, Calendar, MapPin, Shield, Bell, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { useAuthStore } from '@/store/auth';
import { toast } from 'react-hot-toast';
import { useAuthGuard } from '@/lib/useAuthGuard';

export default function ProfilePage() {
    // Only authenticated users can access
    useAuthGuard();
  const { user, isLoading } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'kyc', label: 'KYC Verification', icon: Shield, href: '/account/kyc' },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'payment', label: 'Payment Methods', icon: CreditCard },
  ];

  if (isLoading) {
    return (
      <MainLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-emerald-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-emerald-200 rounded w-1/2 mb-8"></div>
            <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
              <div className="space-y-4">
                <div className="h-4 bg-emerald-100 rounded w-3/4"></div>
                <div className="h-4 bg-emerald-100 rounded w-1/2"></div>
                <div className="h-4 bg-emerald-100 rounded w-2/3"></div>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const ProfileTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
        <h3 className="text-lg font-semibold text-emerald-900 mb-4">Personal Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="form-label text-emerald-800">First Name</label>
            <div className="relative">
              <input
                type="text"
                className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                defaultValue={user?.firstName || ''}
                placeholder="Enter your first name"
                title="First Name"
              />
              <User className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
            </div>
          </div>
          
          <div>
            <label className="form-label text-emerald-800">Last Name</label>
            <div className="relative">
              <input
                type="text"
                className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                defaultValue={user?.lastName || ''}
                placeholder="Enter your last name"
                title="Last Name"
              />
              <User className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
            </div>
          </div>
          
          <div>
            <label className="form-label text-emerald-800">Email Address</label>
            <div className="relative">
              <input
                type="email"
                className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                defaultValue={user?.email || ''}
                placeholder="Enter your email"
                title="Email Address"
              />
              <Mail className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
            </div>
          </div>
          
          <div>
            <label className="form-label text-emerald-800">Phone Number</label>
            <div className="relative">
              <input
                type="tel"
                className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                defaultValue={user?.phoneNumber || ''}
                placeholder="Enter your phone number"
                title="Phone Number"
              />
              <Phone className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
            </div>
          </div>
          
          <div>
            <label className="form-label text-emerald-800">Date of Birth</label>
            <div className="relative">
              <input
                type="date"
                className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                defaultValue={user?.dateOfBirth || ''}
                title="Date of Birth"
                placeholder="Select your date of birth"
              />
              <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
            </div>
          </div>
          
          <div>
            <label className="form-label text-emerald-800">Address</label>
            <div className="relative">
              <input
                type="text"
                className="form-input pl-10 border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
                placeholder="Enter your address"
                title="Address"
              />
              <MapPin className="absolute left-3 top-2.5 h-5 w-5 text-amber-500" />
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end">
          <Button 
            variant="gold"
            className="bg-amber-500 hover:bg-amber-600 text-white"
            onClick={() => toast.success('Profile updated successfully!')}
          >
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );

  const SecurityTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
        <h3 className="text-lg font-semibold text-emerald-900 mb-4">Change Password</h3>
        
        <div className="space-y-4">
          <div>
            <label className="form-label text-emerald-800">Current Password</label>
            <input
              type="password"
              className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
              placeholder="Enter current password"
              title="Current Password"
            />
          </div>
          
          <div>
            <label className="form-label text-emerald-800">New Password</label>
            <input
              type="password"
              className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
              placeholder="Enter new password"
              title="New Password"
            />
          </div>
          
          <div>
            <label className="form-label text-emerald-800">Confirm New Password</label>
            <input
              type="password"
              className="form-input border-emerald-200 focus:border-amber-500 focus:ring-amber-500"
              placeholder="Confirm new password"
              title="Confirm New Password"
            />
          </div>
        </div>
        
        <div className="mt-6 flex justify-end">
          <Button 
            variant="gold"
            className="bg-amber-500 hover:bg-amber-600 text-white"
            onClick={() => toast.success('Password updated successfully!')}
          >
            Update Password
          </Button>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
        <h3 className="text-lg font-semibold text-emerald-900 mb-4">Two-Factor Authentication</h3>
        <p className="text-emerald-800 mb-4">
          Add an extra layer of security to your account by enabling two-factor authentication.
        </p>
        
        <Button 
          variant="outline"
          className="border-amber-500 text-amber-600 hover:bg-amber-50"
          onClick={() => toast('Two-factor authentication setup coming soon!')}
        >
          Enable 2FA
        </Button>
      </div>
    </div>
  );

  const NotificationsTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
        <h3 className="text-lg font-semibold text-emerald-900 mb-4">Email Notifications</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-emerald-900">Price Alerts</h4>
              <p className="text-sm text-emerald-700">Get notified when prices change significantly</p>
            </div>
            <input 
              type="checkbox" 
              className="h-4 w-4 text-amber-500 focus:ring-amber-500 border-emerald-300 rounded" 
              defaultChecked 
              title="Price Alerts" 
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-emerald-900">Order Updates</h4>
              <p className="text-sm text-emerald-700">Receive updates about your orders</p>
            </div>
            <input 
              type="checkbox" 
              className="h-4 w-4 text-amber-500 focus:ring-amber-500 border-emerald-300 rounded" 
              defaultChecked 
              title="Order Updates" 
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-emerald-900">Newsletter</h4>
              <p className="text-sm text-emerald-700">Weekly market insights and news</p>
            </div>
            <input 
              type="checkbox" 
              className="h-4 w-4 text-amber-500 focus:ring-amber-500 border-emerald-300 rounded" 
              title="Newsletter" 
            />
          </div>
        </div>
        
        <div className="mt-6 flex justify-end">
          <Button 
            variant="gold"
            className="bg-amber-500 hover:bg-amber-600 text-white"
            onClick={() => toast.success('Notification preferences updated!')}
          >
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  );

  const PaymentTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-emerald-900">Payment Methods</h3>
          <Button 
            variant="outline"
            className="border-amber-500 text-amber-600 hover:bg-amber-50"
            onClick={() => toast('Add payment method coming soon!')}
          >
            Add Payment Method
          </Button>
        </div>
        
        <div className="text-center py-8 text-emerald-700">
          <CreditCard className="w-12 h-12 mx-auto mb-4 text-amber-500" />
          <p className="text-emerald-800">No payment methods added yet.</p>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileTab />;
      case 'security':
        return <SecurityTab />;
      case 'notifications':
        return <NotificationsTab />;
      case 'payment':
        return <PaymentTab />;
      default:
        return <ProfileTab />;
    }
  };

  return (
      <MainLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-emerald-900 mb-2">Account Settings</h1>
            <p className="text-emerald-800">
              Manage your account information and preferences
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-emerald-100 p-4">
                <nav className="space-y-1">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        activeTab === tab.id
                          ? 'bg-amber-50 text-amber-600 border-l-4 border-amber-500'
                          : 'text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900'
                      }`}
                    >
                      {tab.icon ? <tab.icon className="mr-3 h-5 w-5" /> : null}
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            {/* Content */}
            <div className="lg:col-span-3">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </MainLayout>
  );
}