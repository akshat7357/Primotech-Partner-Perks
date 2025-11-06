"use client";

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface RouteGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export const RouteGuard: React.FC<RouteGuardProps> = ({ 
  children, 
  requireAuth = true 
}) => {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Define public routes that don't require authentication
  const publicRoutes = ['/', '/forgot-password', '/reset-password'];
  const isPublicRoute = publicRoutes.includes(pathname);

  useEffect(() => {
    if (isLoading) return; // Wait for auth check to complete

    if (requireAuth && !isAuthenticated && !isPublicRoute) {
      // Redirect to login if not authenticated and trying to access protected route
      console.log('User not authenticated, redirecting to login');
      router.push('/');
    } else if (isAuthenticated && pathname === '/') {
      // Redirect authenticated users away from login page
      console.log('User authenticated, redirecting to dashboard');
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, pathname, router, requireAuth, isPublicRoute]);

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If it's a public route or user is authenticated, show the content
  if (isPublicRoute || (requireAuth && isAuthenticated)) {
    return <>{children}</>;
  }

  // If user is not authenticated and trying to access protected route, show nothing
  // (redirect will happen in useEffect)
  return null;
};
