'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import {
    ShoppingCart,
    ArrowLeft,
    ShieldCheck,
    Truck,
    Award,
    Minus,
    Plus,
    Share2,
    Heart,
    Info
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useCartStore } from '@/store/cart';
import { useAuthStore } from '@/store/auth';
import MainLayout from '@/components/layout/main-layout';

// ...

// ...


interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    displayPrice?: number;
    sku: string;
    stockQuantity: number;
    images: string[];
    metalType: string;
    purity: string;
    weight: number;
    weightUnit: string;
    category: {
        name: string;
        slug: string;
    };
    isActive: boolean;
}

export default function ProductDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { addToCart, isLoading: isCartLoading } = useCartStore();
    const { user, isCustomer } = useAuthStore();

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        if (params?.id) {
            fetchProduct(params.id as string);
        }
    }, [params?.id]);

    const fetchProduct = async (id: string) => {
        try {
            setLoading(true);
            const response = await apiClient.get(`/products/${id}`);
            // Based on controller: data: { product: ... }
            const productData = response.data?.data?.product || response.data?.product || response.data;
            setProduct(productData);
            setImageError(false);
        } catch (error: any) {
            if (error.response?.status === 404) {
                toast.error('Product not found');
                router.push('/products');
            } else {
                toast.error('Failed to load product details');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleQuantityChange = (delta: number) => {
        setQuantity(prev => {
            const newVal = prev + delta;
            if (newVal < 1) return 1;
            if (product && newVal > product.stockQuantity) return product.stockQuantity;
            return newVal;
        });
    };

    const handleAddToCart = async () => {
        if (!product) return;

        try {
            await addToCart(product.id, quantity);
            toast.success(`Added ${quantity} ${product.name} to cart`);
        } catch (error) {
            // Error handled by store, but we can add UI feedback if needed
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency: 'GBP',
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="animate-pulse grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <div className="bg-gray-200 rounded-3xl aspect-square"></div>
                    <div className="space-y-6">
                        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                        <div className="h-10 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-24 bg-gray-200 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) return null; // Or 404 component

    return (
        <MainLayout>
            <div className="bg-white min-h-screen pb-16">
                {/* Breadcrumb / Back Navigation */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <Link
                        href="/products"
                        className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Products
                    </Link>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
                        {/* Image Gallery */}
                        <div className="space-y-6">
                            <div className="relative aspect-square bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl overflow-hidden shadow-lg border border-gray-100">
                                {product.images && product.images.length > 0 && !imageError ? (
                                    <img
                                        src={product.images[activeImageIndex] || ''}
                                        alt={product.name}
                                        className="w-full h-full object-contain p-8 hover:scale-105 transition-transform duration-500"
                                        onError={() => setImageError(true)}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                                        <Award className="w-24 h-24 opacity-20" />
                                    </div>
                                )}
                                {/* Badges */}
                                <div className="absolute top-4 left-4 flex gap-2">
                                    {product.stockQuantity < 5 && product.stockQuantity > 0 && (
                                        <span className="bg-amber-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-md">
                                            Low Stock
                                        </span>
                                    )}
                                    {product.stockQuantity === 0 && (
                                        <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-md">
                                            Out of Stock
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Thumbnails */}
                            {product.images && product.images.length > 1 && (
                                <div className="grid grid-cols-4 gap-4">
                                    {product.images.map((img, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => { setActiveImageIndex(idx); setImageError(false); }}
                                            className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${activeImageIndex === idx
                                                ? 'border-emerald-500 ring-2 ring-emerald-200'
                                                : 'border-transparent hover:border-emerald-300'
                                                }`}
                                        >
                                            <img
                                                src={img}
                                                alt={`${product.name} thumbnail ${idx + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Product Info */}
                        <div className="flex flex-col">
                            <div className="mb-2">
                                <span className="text-sm font-bold tracking-wider text-emerald-600 uppercase bg-emerald-50 px-3 py-1 rounded-full">
                                    {product.category?.name || product.metalType}
                                </span>
                            </div>

                            <h1 className="text-4xl lg:text-5xl font-bold text-emerald-950 mb-4 tight-leading">
                                {product.name}
                            </h1>

                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <p className="text-3xl font-bold text-amber-600">
                                        {formatCurrency(product.displayPrice ?? product.price)}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Include taxes & fees
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-3 rounded-full bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-red-500 transition-colors">
                                        <Heart className="w-5 h-5" />
                                    </button>
                                    <button className="p-3 rounded-full bg-gray-50 text-gray-600 hover:bg-emerald-50 hover:text-emerald-500 transition-colors">
                                        <Share2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            <div className="prose prose-emerald text-gray-600 mb-8 border-b border-gray-100 pb-8">
                                <p>{product.description}</p>
                            </div>

                            {/* Specifications */}
                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="p-4 bg-gray-50 rounded-2xl">
                                    <p className="text-sm text-gray-500 mb-1">Metal Type</p>
                                    <p className="font-semibold text-emerald-900">
                                        {product.metalType.charAt(0).toUpperCase() + product.metalType.slice(1).toLowerCase()}
                                    </p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-2xl">
                                    <p className="text-sm text-gray-500 mb-1">Purity</p>
                                    <p className="font-semibold text-emerald-900">{product.purity}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-2xl">
                                    <p className="text-sm text-gray-500 mb-1">Weight</p>
                                    <p className="font-semibold text-emerald-900">{product.weight} {product.weightUnit}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-2xl">
                                    <p className="text-sm text-gray-500 mb-1">SKU</p>
                                    <p className="font-semibold text-emerald-900 font-mono text-sm">{product.sku}</p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-auto space-y-6">
                                {product.stockQuantity > 0 ? (
                                    <div className="flex flex-col sm:flex-row gap-4">
                                        {/* Quantity Selector */}
                                        <div className="flex items-center bg-gray-100 rounded-xl p-1 w-full sm:w-auto min-w-[140px]">
                                            <button
                                                onClick={() => handleQuantityChange(-1)}
                                                className="w-10 h-10 flex items-center justify-center rounded-lg bg-white text-gray-700 shadow-sm hover:text-red-600 active:scale-95 transition-all"
                                                disabled={quantity <= 1}
                                            >
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <span className="flex-1 text-center font-bold text-lg text-emerald-900">
                                                {quantity}
                                            </span>
                                            <button
                                                onClick={() => handleQuantityChange(1)}
                                                className="w-10 h-10 flex items-center justify-center rounded-lg bg-white text-gray-700 shadow-sm hover:text-green-600 active:scale-95 transition-all"
                                                disabled={quantity >= product.stockQuantity}
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>

                                        {/* Add to Cart - Only for Customers or Guests */}
                                        {(!user || isCustomer()) && (
                                            <button
                                                onClick={handleAddToCart}
                                                disabled={isCartLoading}
                                                className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed w-full sm:w-auto mt-4 sm:mt-0"
                                            >
                                                {isCartLoading ? (
                                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                ) : (
                                                    <>
                                                        <ShoppingCart className="w-5 h-5" />
                                                        Add to Cart
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-center">
                                        <p className="text-red-800 font-semibold mb-2">Item is currently out of stock</p>
                                        <button className="text-sm text-red-600 underline font-medium hover:text-red-800">
                                            Notify me when available
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Trust Badges */}
                            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-100">
                                <div className="flex flex-col items-center text-center gap-2">
                                    <div className="p-2 bg-emerald-50 rounded-full text-emerald-600">
                                        <ShieldCheck className="w-5 h-5" />
                                    </div>
                                    <span className="text-xs font-medium text-gray-600">Authenticity Guaranteed</span>
                                </div>
                                <div className="flex flex-col items-center text-center gap-2">
                                    <div className="p-2 bg-emerald-50 rounded-full text-emerald-600">
                                        <Truck className="w-5 h-5" />
                                    </div>
                                    <span className="text-xs font-medium text-gray-600">Secure Shipping</span>
                                </div>
                                <div className="flex flex-col items-center text-center gap-2">
                                    <div className="p-2 bg-emerald-50 rounded-full text-emerald-600">
                                        <Info className="w-5 h-5" />
                                    </div>
                                    <span className="text-xs font-medium text-gray-600">24/7 Support</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
