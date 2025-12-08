"use client";
import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

const UnauthorizedPage: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-emerald-50">
    <div className="bg-white p-8 rounded-lg shadow-lg flex flex-col items-center max-w-md w-full">
      <Lock className="w-16 h-16 text-emerald-500 mb-4" />
      <h1 className="text-3xl font-bold text-emerald-900 mb-2">Unauthorized</h1>
      <p className="text-emerald-700 mb-6 text-center">
        You do not have permission to access this page.<br />
        Please log in with an account that has the required permissions.
      </p>
      <div className="flex gap-4">
        <Button asChild>
          <Link href="/login">Login</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Go Home</Link>
        </Button>
      </div>
    </div>
  </div>
);

export default UnauthorizedPage;
