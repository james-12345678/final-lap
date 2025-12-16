import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle, Lock, ArrowLeft } from "lucide-react";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const email = searchParams.get("email") || "";
  const rawToken = searchParams.get("token") || "";
  // Fix + signs that were converted to spaces during URL decoding
  const token = rawToken.replace(/ /g, "+");


  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Email is missing from the reset link");
      return;
    }

    if (!token.trim()) {
      setError("Reset token is missing from the reset link");
      return;
    }

    if (!newPassword) {
      setError("Please enter a new password");
      return;
    }

    if (!confirmPassword) {
      setError("Please confirm your password");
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
      const response = await fetch("https://anansiai.com/dotnet-api/api/Auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          email: email.toLowerCase().trim(),
          token: token,
          newPassword: newPassword,
        }),
      });

      let responseData = null;
      const contentType = response.headers.get("content-type");

      try {
        if (contentType && contentType.includes("application/json")) {
          responseData = await response.json();
        } else {
          const text = await response.text();
          console.log("Response Text:", text);
        }
      } catch (parseError) {
        console.log("Failed to parse response:", parseError);
      }

      if (response.ok) {
        setSuccess("Your password has been reset successfully.");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => {
          navigate("/signin");
        }, 2000);
      } else {
        const serverMsg = responseData?.message || responseData?.error || responseData?.title || `Request failed (${response.status})`;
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
    <div className="min-h-screen bg-gradient-to-br from-logo-teal/5 to-logo-blue/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-sm border-2 border-logo-teal/30 shadow-2xl">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-3">
            <div className="w-10 h-10 rounded-full bg-logo-teal/10 flex items-center justify-center">
              <Lock className="w-5 h-5 text-logo-teal" />
            </div>
          </div>
          <CardTitle className="text-xl font-bold text-slate-900">
            Set New Password
          </CardTitle>
          <p className="text-xs text-slate-600 mt-1">
            Create a new password for your account
          </p>
        </CardHeader>

        <CardContent className="space-y-3">
          {!email || !token ? (
            <div className="flex gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <span className="text-xs text-amber-600">Invalid reset link. Missing email or token.</span>
            </div>
          ) : null}

          {error && (
            <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
              <span className="text-xs text-red-600">{error}</span>
            </div>
          )}

          {success && (
            <div className="flex gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
              <span className="text-xs text-green-600">{success}</span>
            </div>
          )}

          {email && token && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <p className="text-xs text-slate-600">
                <span className="font-medium">Resetting password for:</span><br />
                {email}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">

            <div className="space-y-1.5">
              <Label htmlFor="newPassword" className="text-xs font-medium text-slate-700">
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
                  className="pl-10 h-10 text-sm border-2 border-logo-teal/40 focus:border-logo-teal"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword" className="text-xs font-medium text-slate-700">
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
                  className="pl-10 h-10 text-sm border-2 border-logo-teal/40 focus:border-logo-teal"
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
                className="w-3 h-3 border-2 border-slate-300 rounded cursor-pointer"
              />
              <label htmlFor="showPassword" className="text-xs text-slate-600 cursor-pointer">
                Show password
              </label>
            </div>

            <p className="text-xs text-slate-500">
              Password must be at least 6 characters long
            </p>

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/signin")}
                disabled={isLoading}
                className="flex-1 h-10 border-2 text-xs"
              >
                <ArrowLeft className="w-3 h-3 mr-1" />
                Back
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !email || !token || !newPassword || !confirmPassword}
                className="flex-1 h-10 bg-logo-teal hover:bg-logo-teal/90 disabled:bg-logo-teal/50 text-white text-xs font-bold"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-1">
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Resetting...
                  </span>
                ) : (
                  "Reset Password"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResetPasswordPage;
