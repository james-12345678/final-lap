import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Home,
  Loader2,
  Copy,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

type PaymentStatus = 'success' | 'failed' | 'pending' | 'cancelled';

interface PaymentStatusInfo {
  status: PaymentStatus;
  title: string;
  description: string;
  icon: React.ReactNode;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

const PaymentResponse: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  // Extract query parameters
  const orderTrackingId = searchParams.get('OrderTrackingId') || 'N/A';
  const orderMerchantReference = searchParams.get('OrderMerchantReference') || 'N/A';
  const orderNotificationType = searchParams.get('OrderNotificationType') || 'Unknown';

  // Auto-redirect to courses page after delay to let user see success message
  useEffect(() => {
    const notificationType = orderNotificationType.toLowerCase();
    if (notificationType === 'success' || notificationType === 'completed' || notificationType === 'paid' || notificationType === 'approved') {
      // Clear courses cache so fresh unlock status is fetched
      try {
        (window as any).__clearCoursesCache?.();
        console.log('[PaymentResponse] Cleared courses cache after successful payment');
      } catch (e) {
        console.warn('[PaymentResponse] Failed to clear courses cache:', e);
      }

      // Clean up localStorage
      localStorage.removeItem('payingForCourseId');

      // Auto-redirect to courses page after 3 seconds to let user see success message
      const redirectTimer = setTimeout(() => {
        navigate('/train-your-twin-app/courses');
      }, 3000);

      return () => clearTimeout(redirectTimer);
    }
  }, [orderNotificationType, navigate]);

  // Determine payment status based on notification type
  const getPaymentStatus = (): PaymentStatusInfo => {
    const type = orderNotificationType.toLowerCase();

    if (
      type === 'success' ||
      type === 'completed' ||
      type === 'paid' ||
      type === 'approved'
    ) {
      return {
        status: 'success',
        title: 'Payment Successful!',
        description: 'Your payment has been processed successfully. You now have access to the course.',
        icon: <CheckCircle className="h-16 w-16 text-green-600" />,
        bgColor: 'bg-green-50',
        textColor: 'text-green-900',
        borderColor: 'border-green-200',
      };
    } else if (
      type === 'failed' ||
      type === 'declined' ||
      type === 'rejected' ||
      type === 'error'
    ) {
      return {
        status: 'failed',
        title: 'Payment Failed',
        description: 'Your payment could not be processed. Please try again or contact support.',
        icon: <XCircle className="h-16 w-16 text-red-600" />,
        bgColor: 'bg-red-50',
        textColor: 'text-red-900',
        borderColor: 'border-red-200',
      };
    } else if (type === 'pending' || type === 'processing') {
      return {
        status: 'pending',
        title: 'Payment Pending',
        description: 'Your payment is being processed. You will receive a confirmation email shortly.',
        icon: <Loader2 className="h-16 w-16 text-yellow-600 animate-spin" />,
        bgColor: 'bg-yellow-50',
        textColor: 'text-yellow-900',
        borderColor: 'border-yellow-200',
      };
    } else if (type === 'cancelled') {
      return {
        status: 'cancelled',
        title: 'Payment Cancelled',
        description: 'Your payment has been cancelled. No charges were made to your account.',
        icon: <AlertCircle className="h-16 w-16 text-gray-600" />,
        bgColor: 'bg-gray-50',
        textColor: 'text-gray-900',
        borderColor: 'border-gray-200',
      };
    }

    // Default to unknown status
    return {
      status: 'pending',
      title: 'Payment Status Unknown',
      description: 'We are unable to determine your payment status. Please contact support.',
      icon: <AlertCircle className="h-16 w-16 text-gray-600" />,
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-900',
      borderColor: 'border-gray-200',
    };
  };

  const statusInfo = getPaymentStatus();

  const handleCopyReference = (text: string) => {
    if (text === 'N/A') return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: 'Copied',
      description: 'Reference copied to clipboard',
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 py-12">
      <div className="max-w-2xl mx-auto">
        {/* Main Status Card */}
        <Card className={`border-2 ${statusInfo.borderColor} ${statusInfo.bgColor} mb-6`}>
          <CardContent className="p-8 text-center">
            {/* Icon */}
            <div className="flex justify-center mb-6">
              {statusInfo.icon}
            </div>

            {/* Title */}
            <h1 className={`text-2xl sm:text-3xl font-bold mb-3 ${statusInfo.textColor}`}>
              {statusInfo.title}
            </h1>

            {/* Description */}
            <p className={`text-base sm:text-lg ${statusInfo.textColor} opacity-90 mb-8`}>
              {statusInfo.description}
            </p>

            {/* Auto-redirect message for success */}
            {(orderNotificationType.toLowerCase() === 'success' ||
              orderNotificationType.toLowerCase() === 'completed' ||
              orderNotificationType.toLowerCase() === 'paid' ||
              orderNotificationType.toLowerCase() === 'approved') && (
              <p className="text-sm text-gray-600 animate-pulse">
                Redirecting to courses in 3 seconds...
              </p>
            )}

            {/* Status Badge */}
            <div className="inline-block px-4 py-2 rounded-full bg-white border border-current mb-8">
              <span className={`text-sm font-semibold ${statusInfo.textColor}`}>
                Status: {statusInfo.status.charAt(0).toUpperCase() + statusInfo.status.slice(1)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Transaction Details Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Transaction Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Order Tracking ID */}
            <div className="border-b pb-4">
              <div className="text-sm font-medium text-gray-600 mb-2">
                Order Tracking ID
              </div>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-gray-100 p-2 rounded text-sm font-mono text-gray-900 break-all">
                  {orderTrackingId}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopyReference(orderTrackingId)}
                  className="flex-shrink-0"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Merchant Reference */}
            <div className="border-b pb-4">
              <div className="text-sm font-medium text-gray-600 mb-2">
                Merchant Reference
              </div>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-gray-100 p-2 rounded text-sm font-mono text-gray-900 break-all">
                  {orderMerchantReference}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopyReference(orderMerchantReference)}
                  className="flex-shrink-0"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Notification Type */}
            <div>
              <div className="text-sm font-medium text-gray-600 mb-2">
                Notification Type
              </div>
              <div className="bg-gray-100 p-2 rounded text-sm text-gray-900">
                {orderNotificationType}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Info */}
        {statusInfo.status === 'success' && (
          <Card className="bg-blue-50 border border-blue-200 mb-6">
            <CardContent className="p-4">
              <h3 className="font-semibold text-blue-900 mb-2">What's Next?</h3>
              <ul className="text-sm text-blue-800 space-y-2">
                <li>✓ Your enrollment has been confirmed</li>
                <li>✓ Check your email for course access information</li>
                <li>✓ Start learning immediately in your dashboard</li>
              </ul>
            </CardContent>
          </Card>
        )}

        {statusInfo.status === 'failed' && (
          <Card className="bg-red-50 border border-red-200 mb-6">
            <CardContent className="p-4">
              <h3 className="font-semibold text-red-900 mb-2">Need Help?</h3>
              <p className="text-sm text-red-800 mb-3">
                If you were charged despite the failure, contact our support team immediately.
              </p>
              <a
                href="mailto:support@example.com"
                className="text-red-700 font-semibold hover:underline"
              >
                Contact Support
              </a>
            </CardContent>
          </Card>
        )}

        {statusInfo.status === 'pending' && (
          <Card className="bg-yellow-50 border border-yellow-200 mb-6">
            <CardContent className="p-4">
              <h3 className="font-semibold text-yellow-900 mb-2">Still Processing</h3>
              <p className="text-sm text-yellow-800">
                Your payment is being processed. This usually takes a few minutes. You'll receive
                a confirmation email once complete.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 flex-col sm:flex-row">
          <Button
            variant="outline"
            onClick={() => navigate('/train-your-twin-app/courses')}
            className="flex-1"
          >
            <Home className="h-4 w-4 mr-2" />
            Back to Courses
          </Button>

          {statusInfo.status === 'success' && (
            <Button
              onClick={() => navigate('/train-your-twin-app/dashboard')}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              Go to Dashboard
            </Button>
          )}

          {statusInfo.status === 'failed' && (
            <Button
              onClick={() => navigate('/train-your-twin-app/courses')}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              Try Another Course
            </Button>
          )}
        </div>

        {/* Footer Note */}
        <div className="mt-8 p-4 bg-white rounded-lg border border-gray-200 text-center text-xs text-gray-600">
          <p>
            If you have any questions about your payment or need assistance, please contact
            our support team.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentResponse;
