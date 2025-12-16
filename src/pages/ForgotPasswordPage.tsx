import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle, Mail, ArrowLeft } from "lucide-react";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Please enter your email address");
      return;
    }

    setIsLoading(true);
    try {
      const url = new URL("https://anansiai.com/dotnet-api/api/Auth/generate-password-reset-link");
      url.searchParams.append("email", trimmedEmail);

      const response = await fetch(url.toString(), {
        method: "PATCH",
        headers: {
          "Accept": "application/json",
        },
      });

      let responseData = null;
      const contentType = response.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        try {
          responseData = await response.json();
        } catch {
          console.log("Failed to parse JSON response");
        }
      }

      if (response.ok) {
        setSuccess("Password reset link has been sent to your email.");
        setEmail("");
      } else {
        const serverMsg = responseData?.message || responseData?.error || responseData?.title || `Request failed (${response.status})`;
        setError(serverMsg);
      }
    } catch (error) {
      console.error("Forgot password request failed:", error);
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
              <Mail className="w-5 h-5 text-logo-teal" />
            </div>
          </div>
          <CardTitle className="text-xl font-bold text-slate-900">
            Reset Your Password
          </CardTitle>
          <p className="text-xs text-slate-600 mt-1">
            Enter your email to receive a password reset link
          </p>
        </CardHeader>

        <CardContent className="space-y-3">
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

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="forgotEmail" className="text-xs font-medium text-slate-700">
                Email Address
              </Label>
              <Input
                id="forgotEmail"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="h-10 text-sm border-2 border-logo-teal/40 focus:border-logo-teal"
                required
              />
            </div>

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
                disabled={isLoading || !email.trim()}
                className="flex-1 h-10 bg-logo-teal hover:bg-logo-teal/90 disabled:bg-logo-teal/50 text-white text-xs font-bold"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-1">
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Sending...
                  </span>
                ) : (
                  "Send Reset Link"
                )}
              </Button>
            </div>
          </form>

          <p className="text-xs text-slate-500 text-center">
            Check your email for the password reset link
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPasswordPage;
