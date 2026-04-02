'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle,
  AlertCircle,
  Download,
  X,
  Calendar,
  MapPin,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';

interface ShipmentEvent {
  eventCode: string;
  eventName: string;
  eventDateTime: string;
  locationName?: string;
}

interface ShipmentTracking {
  id: string;
  trackingNumber: string;
  carrier: string;
  status: string;
  shippedAt: string;
  estimatedDelivery: string;
  deliveredAt?: string;
  events: ShipmentEvent[];
  lastEvent?: ShipmentEvent;
  labelUrl?: string;
  insuredValue?: number;
  recipientName?: string;
  signatureImageUrl?: string;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: React.ComponentType<any> }> = {
  PENDING: { bg: 'bg-gray-100', text: 'text-gray-700', icon: Package },
  LABEL_CREATED: { bg: 'bg-blue-100', text: 'text-blue-700', icon: Package },
  IN_TRANSIT: { bg: 'bg-purple-100', text: 'text-purple-700', icon: Truck },
  OUT_FOR_DELIVERY: { bg: 'bg-orange-100', text: 'text-orange-700', icon: Truck },
  DELIVERED: { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: CheckCircle },
  FAILED: { bg: 'bg-red-100', text: 'text-red-700', icon: AlertCircle },
  CANCELLED: { bg: 'bg-gray-100', text: 'text-gray-700', icon: X },
  RETURNED: { bg: 'bg-amber-100', text: 'text-amber-700', icon: AlertCircle },
};

export default function TrackingPage() {
  const params = useParams();
  const router = useRouter();
  const trackingNumber = params.trackingNumber as string;

  const [tracking, setTracking] = useState<ShipmentTracking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetchTracking = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await apiClient.get(`/shipments/track/${trackingNumber}`);
        setTracking(response.data.tracking?.shipment || response.data.tracking);
      } catch (err: any) {
        const message = err.response?.data?.message || 'Failed to load tracking information';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    if (trackingNumber) {
      fetchTracking();

      // Poll for updates every 5 minutes
      const interval = setInterval(fetchTracking, 5 * 60 * 1000);
      return () => clearInterval(interval);
    }

    return undefined;
  }, [trackingNumber]);

  const handleCancelShipment = async () => {
    if (!confirm('Are you sure you want to cancel this shipment? This action cannot be undone.')) {
      return;
    }

    setCancelling(true);
    try {
      await apiClient.post(`/shipments/${trackingNumber}/cancel`, {
        reason: 'Customer requested cancellation',
      });

      toast.success('Shipment cancelled successfully');
      setTracking((prev) => (prev ? { ...prev, status: 'CANCELLED' } : null));
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to cancel shipment';
      toast.error(message);
    } finally {
      setCancelling(false);
    }
  };

  const handleDownloadLabel = async () => {
    try {
      const response = await apiClient.get(`/shipments/${trackingNumber}/label`, {
        responseType: 'blob',
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `label-${trackingNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err: any) {
      toast.error('Failed to download label');
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
            <p className="text-gray-600">Loading tracking information...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !tracking) {
    return (
      <MainLayout>
        <div className="min-h-screen">
          <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <Button
                variant="ghost"
                onClick={() => router.back()}
                className="text-white hover:bg-white/10 mb-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <h1 className="text-3xl font-bold mb-4">Tracking Information</h1>
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 mt-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-red-900">Unable to Load Tracking</h3>
                    <p className="text-red-700 mt-1">
                      {error || 'Shipment tracking information not found'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </MainLayout>
    );
  }

  const StatusIcon = STATUS_COLORS[tracking.status]?.icon || Package;
  const statusColor = STATUS_COLORS[tracking.status];

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="text-white hover:bg-white/10 mb-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl lg:text-4xl font-bold mb-2">Track Your Shipment</h1>
            <p className="text-emerald-100">
              Monitor the delivery status of your precious metals shipment in real-time
            </p>
          </div>
        </section>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Status Card */}
          <div className={`${statusColor?.bg} ${statusColor?.text} rounded-lg p-6 mb-8`}>
            <div className="flex items-start gap-4">
              <StatusIcon className="w-8 h-8 flex-shrink-0" />
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-2">{tracking.status}</h2>
                <div className="space-y-1 text-sm">
                  <p>
                    <strong>Tracking Number:</strong> {tracking.trackingNumber}
                  </p>
                  <p>
                    <strong>Carrier:</strong> {tracking.carrier}
                  </p>
                  {tracking.insuredValue && (
                    <p>
                      <strong>Declared Value:</strong> £{tracking.insuredValue.toFixed(2)}
                    </p>
                  )}
                  {tracking.estimatedDelivery && (
                    <p>
                      <strong>Estimated Delivery:</strong>{' '}
                      {new Date(tracking.estimatedDelivery).toLocaleDateString('en-GB', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-4 mb-8">
            {tracking.labelUrl && (
              <Button
                onClick={handleDownloadLabel}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Label
              </Button>
            )}
            {tracking.status !== 'DELIVERED' && tracking.status !== 'CANCELLED' && (
              <Button
                onClick={handleCancelShipment}
                disabled={cancelling}
                variant="outline"
                className="border-red-300 text-red-600 hover:bg-red-50"
              >
                <X className="w-4 h-4 mr-2" />
                {cancelling ? 'Cancelling...' : 'Cancel Shipment'}
              </Button>
            )}
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-lg p-6 border border-gray-200 mb-8">
            <h3 className="text-xl font-bold mb-6">Tracking Timeline</h3>

            {tracking.events && tracking.events.length > 0 ? (
              <div className="space-y-6">
                {tracking.events.map((event, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-4 h-4 bg-emerald-600 rounded-full"></div>
                      {idx < tracking.events.length - 1 && (
                        <div className="w-1 h-12 bg-gray-300 my-2"></div>
                      )}
                    </div>
                    <div className="pb-4">
                      <h4 className="font-semibold text-gray-900">{event.eventName}</h4>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(event.eventDateTime).toLocaleString('en-GB')}
                      </p>
                      {event.locationName && (
                        <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                          <MapPin className="w-4 h-4" />
                          {event.locationName}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No tracking events yet</p>
            )}
          </div>

          {/* Insurance Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-2">Insurance Coverage</h3>
            <p className="text-sm text-blue-800 mb-3">
              This shipment is insured up to £2,500 under Royal Mail's Special Delivery guarantee.
            </p>
            <ul className="text-sm text-blue-800 list-disc list-inside space-y-1">
              <li>Full compensation if lost or damaged</li>
              <li>Signature required on delivery</li>
              <li>For claims, contact admin@titanforgemetals.co.uk with proof</li>
            </ul>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
