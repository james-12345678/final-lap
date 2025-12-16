import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { AlertCircle, CheckCircle, Lock, ArrowLeft } from "lucide-react";

const PasswordReset = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    const emailParam = searchParams.get("email");
    const tokenParam = searchParams.get("token");
    
    if (emailParam) {
      setEmail(emailParam);
      setStep(2);
    }
    
    if (tokenParam) {
      setToken(tokenParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (step === 1) {
      await handleSendResetLink();
    } else {
      await handleResetPassword();
    }
  };

  const handleSendResetLink = async () => {
    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiFetch("api/Auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": "",
        },
        body: JSON.stringify({
          email: email.toLowerCase().trim(),
        }),
      });

      let responseData;
      const contentType = response.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        try {
          responseData = await response.json();
        } catch (jsonError) {
          setError("Invalid response format from server");
          setIsLoading(false);
          return;
        }
      }

      if (response.ok) {
        setSuccess(`Reset link has been sent to ${email}. Please check your email for the password reset token.`);
        setStep(2);
      } else {
        const serverMsg = responseData?.message || responseData?.error || `Request failed (${response.status})`;
        setError(serverMsg);
      }
    } catch (error) {
      console.error("Forgot password request failed:", error);
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!token.trim()) {
      setError("Please enter the reset token from your email");
      return;
    }

    if (!newPassword) {
      setError("Please enter a new password");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiFetch("api/Auth/generate-password-reset-link", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": "",
        },
        body: JSON.stringify({
          email: email.toLowerCase().trim(),
          token: token.trim(),
          newPassword: newPassword,
        }),
      });

      let responseData;
      const contentType = response.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        try {
          responseData = await response.json();
        } catch (jsonError) {
          setError("Invalid response format from server");
          setIsLoading(false);
          return;
        }
      }

      if (response.ok) {
        setSuccess("Password reset successfully! Redirecting to sign in...");
        setTimeout(() => navigate("/signin"), 2000);
      } else {
        const serverMsg = responseData?.message || responseData?.error || `Password reset failed (${response.status})`;
        setError(serverMsg);
      }
    } catch (error) {
      console.error("Password reset failed:", error);
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 border-logo-teal/30 shadow-2xl">
        <CardHeader className="text-center pb-6">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-full bg-logo-teal/10 flex items-center justify-center">
              <Lock className="w-6 h-6 text-logo-teal" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">
            {step === 1 ? "Reset Password" : "Set New Password"}
          </CardTitle>
          <p className="text-sm text-slate-600 mt-2">
            {step === 1 
              ? "Enter your email to receive a password reset link" 
              : "Enter the reset token and your new password"}
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-red-600">{error}</span>
            </div>
          )}

          {success && (
            <div className="flex gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-green-600">{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {step === 1 ? (
              <div className="space-y-2">
                <Label htmlFor="resetEmail" className="text-sm font-medium text-slate-700">
                  Email Address
                </Label>
                <Input
                  id="resetEmail"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="h-11 border-2 border-slate-200 focus:border-logo-teal"
                  required
                />
                <p className="text-xs text-slate-500">
                  We'll send you a link to reset your password
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="resetToken" className="text-sm font-medium text-slate-700">
                    Reset Token
                  </Label>
                  <Input
                    id="resetToken"
                    type="text"
                    placeholder="Paste the token from your email"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    disabled={isLoading}
                    className="h-11 border-2 border-slate-200 focus:border-logo-teal font-mono"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm font-medium text-slate-700">
                    New Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={isLoading}
                      className="pl-10 h-11 border-2 border-slate-200 focus:border-logo-teal"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium text-slate-700">
                    Confirm Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isLoading}
                      className="pl-10 h-11 border-2 border-slate-200 focus:border-logo-teal"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="showPassword"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="w-4 h-4 border-2 border-slate-300 rounded cursor-pointer"
                  />
                  <label htmlFor="showPassword" className="text-sm text-slate-600 cursor-pointer">
                    Show password
                  </label>
                </div>

                <p className="text-xs text-slate-500">
                  Password must be at least 6 characters long
                </p>
              </>
            )}

            <div className="flex gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/signin")}
                disabled={isLoading}
                className="flex-1 h-11 border-2"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Sign In
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 h-11 bg-logo-teal hover:bg-logo-teal/90 disabled:bg-logo-teal/50 text-white font-bold"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {step === 1 ? "Sending..." : "Resetting..."}
                  </span>
                ) : (
                  step === 1 ? "Send Reset Link" : "Reset Password"
                )}
              </Button>
            </div>

            {step === 2 && (
              <Button
                type="button"
                variant="link"
                onClick={() => {
                  setStep(1);
                  setToken("");
                  setError("");
                  setSuccess("");
                }}
                disabled={isLoading}
                className="w-full text-sm text-logo-teal"
              >
                Back to email entry
              </Button>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PasswordReset;
