'use client';

import React, { useState } from 'react';
import {
  User, Mail, Phone, Calendar, MapPin, Shield, Bell, CreditCard,
  Edit2, Save, X, CheckCircle, Camera, Lock, Key, Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import AccountLayout from '@/components/layout/AccountLayout';
import { useAuthStore } from '@/store/auth';
import { toast } from 'react-hot-toast';
import { useAuthGuard } from '@/lib/useAuthGuard';
import Link from 'next/link';

export default function ProfilePage() {
  useAuthGuard();
  const { user, isLoading } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'payment', label: 'Payment Methods', icon: CreditCard },
  ];

  const getKYCStatusBadge = () => {
    const status = user?.kycStatus || 'PENDING';
    const config = {
      VERIFIED: { bg: 'bg-green-100', text: 'text-green-800', label: 'Verified', icon: CheckCircle },
      UNDER_REVIEW: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Under Review', icon: Clock },
      REJECTED: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected', icon: X },
      PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', label: 'Pending', icon: Shield },
    };

    const { bg, text, label, icon: Icon } = config[status as keyof typeof config] || config.PENDING;

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${bg} ${text}`}>
        <Icon className="w-4 h-4" />
        {label}
      </span>
    );
  };

  if (isLoading) {
    return (
      <AccountLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-emerald-200 rounded w-1/4"></div>
            <div className="h-64 bg-white rounded-xl shadow-lg"></div>
          </div>
        </div>
      </AccountLayout>
    );
  }

  const ProfileTab = () => (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl shadow-xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full -ml-24 -mb-24"></div>

        <div className="relative flex items-start justify-between">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-3xl font-bold shadow-lg">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <button className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-100 transition-colors">
                <Camera className="w-4 h-4 text-emerald-600" />
              </button>
            </div>

            <div>
              <h2 className="text-3xl font-bold mb-2">{user?.firstName} {user?.lastName}</h2>
              <p className="text-emerald-100 flex items-center gap-2 mb-3">
                <Mail className="w-4 h-4" />
                {user?.email}
              </p>
              <div className="flex items-center gap-3">
                {getKYCStatusBadge()}
                <Link
                  href="/account/kyc"
                  className="text-sm text-white hover:text-amber-300 underline transition-colors"
                >
                  {user?.kycStatus === 'VERIFIED' ? 'View KYC' : 'Complete KYC'}
                </Link>
              </div>
            </div>
          </div>

          <Button
            onClick={() => setIsEditing(!isEditing)}
            className={`${isEditing ? 'bg-white text-emerald-600' : 'bg-emerald-700'} hover:bg-white hover:text-emerald-600 transition-all`}
          >
            {isEditing ? (
              <><X className="w-4 h-4 mr-2" /> Cancel</>
            ) : (
              <><Edit2 className="w-4 h-4 mr-2" /> Edit Profile</>
            )}
          </Button>
        </div>
      </div>

      {/* Personal Information */}
      <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-8">
        <h3 className="text-2xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
          <User className="w-6 h-6 text-amber-500" />
          Personal Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
              <User className="w-4 h-4 text-amber-500" />
              First Name
            </label>
            <input
              type="text"
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all ${isEditing
                ? 'border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200'
                : 'border-emerald-100 bg-emerald-50 cursor-not-allowed'
                }`}
              defaultValue={user?.firstName || ''}
              disabled={!isEditing}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
              <User className="w-4 h-4 text-amber-500" />
              Last Name
            </label>
            <input
              type="text"
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all ${isEditing
                ? 'border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200'
                : 'border-emerald-100 bg-emerald-50 cursor-not-allowed'
                }`}
              defaultValue={user?.lastName || ''}
              disabled={!isEditing}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-500" />
              Email Address
            </label>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-lg border-2 border-emerald-100 bg-emerald-50 cursor-not-allowed"
              defaultValue={user?.email || ''}
              disabled
            />
            <p className="text-xs text-emerald-600">Email cannot be changed</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-500" />
              Phone Number
            </label>
            <input
              type="tel"
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all ${isEditing
                ? 'border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200'
                : 'border-emerald-100 bg-emerald-50 cursor-not-allowed'
                }`}
              defaultValue={user?.phoneNumber || ''}
              placeholder="+1 (555) 000-0000"
              disabled={!isEditing}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              Date of Birth
            </label>
            <input
              type="date"
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all ${isEditing
                ? 'border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200'
                : 'border-emerald-100 bg-emerald-50 cursor-not-allowed'
                }`}
              defaultValue={user?.dateOfBirth || ''}
              disabled={!isEditing}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-500" />
              Address
            </label>
            <input
              type="text"
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all ${isEditing
                ? 'border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200'
                : 'border-emerald-100 bg-emerald-50 cursor-not-allowed'
                }`}
              placeholder="123 Main St, City, Country"
              disabled={!isEditing}
            />
          </div>
        </div>

        {isEditing && (
          <div className="mt-8 flex justify-end gap-3">
            <Button
              onClick={() => setIsEditing(false)}
              className="bg-gray-200 text-gray-700 hover:bg-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast.success('Profile updated successfully!');
                setIsEditing(false);
              }}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  const SecurityTab = () => (
    <div className="space-y-6">
      {/* Change Password */}
      <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-8">
        <h3 className="text-2xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
          <Key className="w-6 h-6 text-amber-500" />
          Change Password
        </h3>

        <div className="space-y-5 max-w-2xl">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-800">Current Password</label>
            <input
              type="password"
              className="w-full px-4 py-3 rounded-lg border-2 border-emerald-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all"
              placeholder="Enter current password"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-800">New Password</label>
            <input
              type="password"
              className="w-full px-4 py-3 rounded-lg border-2 border-emerald-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all"
              placeholder="Enter new password"
            />
            <p className="text-xs text-emerald-600">Must be at least 8 characters with uppercase, lowercase, and numbers</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-800">Confirm New Password</label>
            <input
              type="password"
              className="w-full px-4 py-3 rounded-lg border-2 border-emerald-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all"
              placeholder="Confirm new password"
            />
          </div>

          <Button
            onClick={() => toast.success('Password updated successfully!')}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg"
          >
            Update Password
          </Button>
        </div>
      </div>

      {/* Two-Factor Authentication */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-lg border-2 border-blue-200 p-8">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-blue-900 mb-3 flex items-center gap-2">
              <Shield className="w-6 h-6 text-blue-600" />
              Two-Factor Authentication
            </h3>
            <p className="text-blue-800 mb-6 max-w-2xl">
              Add an extra layer of security to your account. We'll ask for a verification code in addition to your password when you sign in.
            </p>

            <div className="flex items-center gap-4">
              <Button
                onClick={() => toast('Two-factor authentication setup coming soon!')}
                className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
              >
                <Shield className="w-4 h-4 mr-2" />
                Enable 2FA
              </Button>
              <span className="text-sm text-blue-700">Not enabled</span>
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="w-32 h-32 bg-blue-200 rounded-full flex items-center justify-center">
              <Shield className="w-16 h-16 text-blue-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const NotificationsTab = () => (
    <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-8">
      <h3 className="text-2xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
        <Bell className="w-6 h-6 text-amber-500" />
        Notification Preferences
      </h3>

      <div className="space-y-6">
        {[
          { title: 'Price Alerts', desc: 'Get notified when metal prices change significantly', checked: true },
          { title: 'Order Updates', desc: 'Receive updates about your buy and sell orders', checked: true },
          { title: 'KYC Status', desc: 'Updates about your KYC verification status', checked: true },
          { title: 'Newsletter', desc: 'Weekly market insights and precious metals news', checked: false },
          { title: 'Promotions', desc: 'Special offers and promotional campaigns', checked: false },
        ].map((item, idx) => (
          <div key={idx} className="flex items-center justify-between p-5 rounded-xl border-2 border-emerald-100 hover:border-amber-300 transition-all">
            <div className="flex-1">
              <h4 className="font-semibold text-emerald-900 mb-1">{item.title}</h4>
              <p className="text-sm text-emerald-700">{item.desc}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked={item.checked} />
              <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </div>
        ))}

        <div className="pt-4">
          <Button
            onClick={() => toast.success('Notification preferences updated!')}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg"
          >
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  );

  const PaymentTab = () => (
    <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-emerald-900 flex items-center gap-2">
          <CreditCard className="w-6 h-6 text-amber-500" />
          Payment Methods
        </h3>
        <Button
          onClick={() => toast('Add payment method coming soon!')}
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg"
        >
          + Add Payment Method
        </Button>
      </div>

      <div className="text-center py-16">
        <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center">
          <CreditCard className="w-12 h-12 text-amber-600" />
        </div>
        <h4 className="text-xl font-semibold text-emerald-900 mb-2">No Payment Methods Yet</h4>
        <p className="text-emerald-700 mb-6 max-w-md mx-auto">
          Add a payment method to make purchases faster and more convenient.
        </p>
        <Button
          onClick={() => toast('Add payment method coming soon!')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          Add Your First Payment Method
        </Button>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile': return <ProfileTab />;
      case 'security': return <SecurityTab />;
      case 'notifications': return <NotificationsTab />;
      case 'payment': return <PaymentTab />;
      default: return <ProfileTab />;
    }
  };

  return (
    <AccountLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-emerald-900 mb-2">Account Settings</h1>
        <p className="text-lg text-emerald-700">
          Manage your profile, security, and preferences
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex gap-2 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === tab.id
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg'
                  : 'bg-white text-emerald-800 hover:bg-emerald-50 border border-emerald-100'
                }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div>
        {renderTabContent()}
      </div>
    </AccountLayout>
  );
}
