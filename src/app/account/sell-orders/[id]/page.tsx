'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { UserRole } from '@/types';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import AccountLayout from '@/components/layout/AccountLayout';
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  MapPin,
  Calendar,
  DollarSign,
  Scale,
  Loader2,
  Shield,
  Phone,
  Mail,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ShipmentTracking {
  id: string;
  trackingNumber: string;
  carrier: string;
  status: string;
  shippedAt: string;
  estimatedDelivery: string;
  deliveredAt?: string;
  lastEvent?: {
    eventCode: string;
    eventName: string;
    eventDateTime: string;
    locationName?: string;
  };
}

interface SellOrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  metalType: string;
  totalWeight: number;
  weightUnit: string;
  estimatedPurity: string;
  quotedPrice: number;
  finalPrice?: number;
  createdAt: string;
  shippedAt?: string;
  receivedAt?: string;
  assayedAt?: string;
  shipments: ShipmentTracking[];
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any; label: string }> = {
  PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', icon: Clock, label: 'Awaiting Shipment' },
  QUOTE_ACCEPTED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: CheckCircle, label: 'Quote Accepted' },
  SHIPPED: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Truck, label: 'Shipped' },
  RECEIVED: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Package, label: 'Received' },
  ASSAY_IN_PROGRESS: { bg: 'bg-cyan-100', text: 'text-cyan-800', icon: Scale, label: 'Being Evaluated' },
  COMPLETED: { bg: 'bg-emerald-100', text: 'text-emerald-800', icon: CheckCircle, label: 'Completed' },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle, label: 'Cancelled' },
};

const SHIPMENT_STATUS_CONFIG: Record<string, { bg: string; text: string; icon: any }> = {
  PENDING: { bg: 'bg-gray-100', text: 'text-gray-800', icon: Clock },
  LABEL_CREATED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Package },
  IN_TRANSIT: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Truck },
  OUT_FOR_DELIVERY: { bg: 'bg-orange-100', text: 'text-orange-800', icon: Truck },
  DELIVERED: { bg: 'bg-emerald-100', text: 'text-emerald-800', icon: CheckCircle },
  FAILED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
  RETURNED: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: AlertCircle },
};

export default function SellOrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;
  const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);

  const [order, setOrder] = useState<SellOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (user && !isChecking) {
      fetchOrderDetails();
    }
  }, [user, isChecking, orderId]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/sell-orders/${orderId}`);
      setOrder(response.data.data);
    } catch (error: any) {
      toast.error('Failed to load sell order details');
    } finally {
      setLoading(false);
    }
  };

  const downloadLabel = async (trackingNumber: string) => {
    try {
      setDownloading(true);
      const response = await apiClient.get(`/shipments/${trackingNumber}/label`, {
        responseType: 'blob',
      });

      // Create download link
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `label-${trackingNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success('Label downloaded successfully');
    } catch (error: any) {
      toast.error('Failed to download label');
    } finally {
      setDownloading(false);
    }
  };

  if (isChecking || loading) {
    return (
      <AccountLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      </AccountLayout>
    );
  }

  if (!order) {
    return (
      <AccountLayout>
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Order Not Found</h2>
          <p className="text-gray-600 mb-6">We couldn't find this sell order</p>
          <Link href="/account/sell-orders" className="text-emerald-600 hover:text-emerald-700 font-semibold">
            Back to Sell Orders
          </Link>
        </div>
      </AccountLayout>
    );
  }

  const config = STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING || { bg: 'bg-gray-100', text: 'text-gray-800', icon: Package, label: 'Unknown' };
  const StatusIcon = config.icon || Package;
  const mainShipment = order.shipments?.[0];
  const shipmentConfig = mainShipment ? SHIPMENT_STATUS_CONFIG[mainShipment.status] || SHIPMENT_STATUS_CONFIG.PENDING : null;
  const ShipmentIcon = shipmentConfig?.icon || Package;

  return (
    <AccountLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link
              href="/account/sell-orders"
              className="text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-2 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to All Orders
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Order #{order.orderNumber}</h1>
            <p className="text-gray-600 text-sm mt-1">
              Created {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className={`px-4 py-2 rounded-lg ${config.bg}`}>
            <div className="flex items-center gap-2">
              <StatusIcon className="w-5 h-5" />
              <span className={`font-semibold ${config.text}`}>{config.label}</span>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Item Details Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-600" />
                Item Details
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Metal Type</p>
                    <p className="font-semibold text-gray-900">{order.metalType}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Purity</p>
                    <p className="font-semibold text-gray-900">{order.estimatedPurity}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Weight</p>
                    <p className="font-semibold text-gray-900">
                      {order.totalWeight} {order.weightUnit}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Quoted Price</p>
                    <p className="font-semibold text-gray-900">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                      }).format(order.quotedPrice)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Information */}
            {mainShipment && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-emerald-600" />
                  Shipment Tracking
                </h2>

                <div className="space-y-4">
                  {/* Tracking Number */}
                  <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                    <div>
                      <p className="text-sm text-emerald-700 font-semibold">Tracking Number</p>
                      <p className="font-mono font-bold text-emerald-900">{mainShipment.trackingNumber}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => downloadLabel(mainShipment.trackingNumber)}
                      disabled={downloading}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {downloading ? 'Downloading...' : 'Label'}
                    </Button>
                  </div>

                  {/* Status Timeline */}
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-gray-900">Shipment Status</p>
                    <div className={`px-3 py-2 rounded-lg ${shipmentConfig?.bg} border`}>
                      <div className="flex items-center gap-2">
                        <ShipmentIcon className="w-5 h-5" />
                        <span className={`font-semibold ${shipmentConfig?.text}`}>
                          {mainShipment.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Key Dates */}
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    {mainShipment.shippedAt && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Shipped</p>
                        <p className="font-semibold text-gray-900">
                          {new Date(mainShipment.shippedAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    {mainShipment.estimatedDelivery && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Est. Delivery</p>
                        <p className="font-semibold text-gray-900">
                          {new Date(mainShipment.estimatedDelivery).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Last Event */}
                  {mainShipment.lastEvent && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm font-semibold text-gray-900 mb-2">Last Update</p>
                      <div className="space-y-1 text-sm">
                        <p className="text-gray-700">{mainShipment.lastEvent.eventName}</p>
                        <p className="text-gray-600 text-xs">
                          {new Date(mainShipment.lastEvent.eventDateTime).toLocaleString()}
                        </p>
                        {mainShipment.lastEvent.locationName && (
                          <p className="text-gray-600 flex items-center gap-1 mt-2">
                            <MapPin className="w-3 h-3" />
                            {mainShipment.lastEvent.locationName}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Process Timeline */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Process Timeline</h2>
              <div className="space-y-4">
                {[
                  { status: 'QUOTE_ACCEPTED', label: 'Quote Accepted', date: order.createdAt },
                  { status: 'SHIPPED', label: 'Items Shipped', date: order.shippedAt },
                  { status: 'RECEIVED', label: 'Items Received', date: order.receivedAt },
                  { status: 'ASSAY_IN_PROGRESS', label: 'Professional Evaluation', date: order.assayedAt },
                  { status: 'COMPLETED', label: 'Payment Sent', date: order.assayedAt },
                ].map((step, idx) => {
                  const isComplete = [
                    'PENDING',
                    'QUOTE_ACCEPTED',
                    'SHIPPED',
                    'RECEIVED',
                    'ASSAY_IN_PROGRESS',
                    'COMPLETED',
                  ].indexOf(order.status) >= idx;

                  return (
                    <div key={idx} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                            isComplete
                              ? 'bg-emerald-600 text-white'
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {isComplete ? '✓' : idx + 1}
                        </div>
                        {idx < 4 && (
                          <div
                            className={`w-1 h-8 ${
                              isComplete ? 'bg-emerald-600' : 'bg-gray-200'
                            }`}
                          ></div>
                        )}
                      </div>
                      <div className="pb-4">
                        <p className="font-semibold text-gray-900">{step.label}</p>
                        {step.date && (
                          <p className="text-sm text-gray-600">
                            {new Date(step.date).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column - Summary */}
          <div className="space-y-6">
            {/* Value Summary */}
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-6 border border-emerald-200">
              <h3 className="text-sm font-semibold text-emerald-900 uppercase tracking-wide mb-4">
                Payment Details
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-emerald-700 mb-1">Quoted Price</p>
                  <p className="text-2xl font-bold text-emerald-900">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'USD',
                    }).format(order.quotedPrice)}
                  </p>
                </div>
                {order.finalPrice && (
                  <div className="pt-3 border-t border-emerald-200">
                    <p className="text-xs text-emerald-700 mb-1">Final Valuation</p>
                    <p className="text-2xl font-bold text-emerald-900">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                      }).format(order.finalPrice)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Insurance Info */}
            <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Fully Insured</h3>
                  <p className="text-sm text-blue-800">
                    Your shipment is fully insured up to £50,000 at no extra cost.
                  </p>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            {order.status === 'SHIPPED' && (
              <div className="bg-purple-50 rounded-xl p-6 border border-purple-200">
                <h3 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  What Happens Next
                </h3>
                <ol className="text-sm text-purple-800 space-y-2">
                  <li className="flex gap-2">
                    <span className="font-bold text-purple-600">1.</span>
                    <span>Items will arrive at our facility in 1-2 days</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-purple-600">2.</span>
                    <span>Professional evaluation begins</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-purple-600">3.</span>
                    <span>You'll receive final valuation</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-purple-600">4.</span>
                    <span>Payment sent within 24 hours</span>
                  </li>
                </ol>
              </div>
            )}

            {/* Support */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-3">
              <h3 className="font-semibold text-gray-900">Need Help?</h3>
              <div className="space-y-2 text-sm">
                <a href="mailto:support@brmmetals.co.uk" className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700">
                  <Mail className="w-4 h-4" />
                  support@brmmetals.co.uk
                </a>
                <a href="tel:+441234567890" className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700">
                  <Phone className="w-4 h-4" />
                  +44 123 456 7890
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AccountLayout>
  );
}
