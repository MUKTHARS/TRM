import React from 'react';
import { Loader2 } from 'lucide-react';

interface PageLoaderProps {
    variant?: 'skeleton' | 'spinner';
    text?: string;
}

export function PageLoader({ variant = 'skeleton', text = 'Loading...' }: PageLoaderProps) {
    if (variant === 'spinner') {
        return (
            <div className="flex flex-col items-center justify-center py-20 min-h-[400px]">
                <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mb-4" />
                <p className="text-emerald-700 font-medium">{text}</p>
            </div>
        );
    }

    // Default: 'skeleton'
    return (
        <div className="animate-pulse space-y-8 w-full max-w-7xl mx-auto py-8 px-4">
            {/* Header Skeleton */}
            <div className="space-y-4">
                <div className="h-10 bg-emerald-100/50 rounded-xl w-1/3 max-w-xs"></div>
                <div className="h-5 bg-gray-100 rounded-lg w-1/2 max-w-md"></div>
            </div>

            {/* Content Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Card */}
                <div className="md:col-span-2 h-96 bg-white rounded-3xl border border-gray-100 shadow-sm"></div>

                {/* Side Card */}
                <div className="md:col-span-1 h-64 bg-white rounded-3xl border border-gray-100 shadow-sm"></div>
            </div>
        </div>
    );
}

export function SectionLoader() {
    return (
        <div className="animate-pulse space-y-4 w-full p-4">
            <div className="h-8 bg-gray-100 rounded-lg w-1/4"></div>
            <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 bg-white rounded-xl border border-gray-100 shadow-sm"></div>
                ))}
            </div>
        </div>
    );
}
