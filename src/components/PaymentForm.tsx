import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, CheckCircle, CreditCard, User, Phone } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { apiUrl, apiFetch } from '@/lib/api';

interface PaymentFormProps {
  courseTitle: string;
  amount: number;
  courseId: string;
  onCancel: () => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({
  courseTitle,
  amount,
  courseId,
  onCancel,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '+254',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validate required fields
      if (!formData.name.trim()) {
        throw new Error('Your name is required');
      }
      if (!formData.phoneNumber.trim() || formData.phoneNumber === '+254') {
        throw new Error('Phone number is required');
      }

      // Generate payment reference using courseId
      const paymentRef = String(courseId);

      // Build the POST request URL with query parameters
      const params = new URLSearchParams({
        customer: formData.name,
        phoneNumber: formData.phoneNumber,
        amount: String(amount),
        paymentRef: paymentRef,
      });

      const fullUrl = apiUrl(`api/Payment/payment?${params.toString()}`);

      console.debug('[PaymentForm] Course unlock:', {
        courseId: courseId,
        courseIdType: typeof courseId,
        paymentRef: paymentRef,
        amount: amount,
        customer: formData.name,
      });
      console.debug('[PaymentForm] Full payment URL:', fullUrl);

      // Send POST request using apiFetch to include auth headers
      const response = await apiFetch(`api/Payment/payment?${params.toString()}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Payment initiation failed: ${response.statusText}`);
      }

      const data = await response.json();

      // Redirect to Pesapal payment URL
      if (data.message && typeof data.message === 'string' && data.message.startsWith('http')) {
        window.location.href = data.message;
      } else if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        throw new Error('No payment URL received from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment initiation failed';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      setLoading(false);
    }
  };

  return (
    <Card className="w-full border border-gray-200 shadow-sm">
      <CardHeader className="bg-gradient-to-r from-teal-50 to-blue-50 border-b border-teal-100 py-4 px-5">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-teal-600" />
          <CardTitle className="text-base font-semibold text-gray-900">Complete Payment</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Payment Summary */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-3">
            <div>
              <div className="text-xs font-semibold text-gray-600 mb-1">Course</div>
              <div className="text-sm font-medium text-gray-900">{courseTitle}</div>
            </div>
            <div className="border-t border-gray-200 pt-3">
              <div className="text-xs font-semibold text-gray-600 mb-1">Amount</div>
              <div className="text-lg font-bold text-teal-600">KSh {amount.toLocaleString()}</div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded p-3 flex gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-700">{error}</div>
            </div>
          )}

          {/* Your Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Your Name <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              name="name"
              placeholder="Your Name"
              value={formData.name}
              onChange={handleInputChange}
              disabled={loading}
              required
              className="h-9 text-sm"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <Input
              type="tel"
              name="phoneNumber"
              placeholder="+254"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              disabled={loading}
              required
              className="h-9 text-sm"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 h-9 text-sm font-medium"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 h-9 text-sm font-medium bg-teal-600 hover:bg-teal-700 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Pay
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default PaymentForm;
