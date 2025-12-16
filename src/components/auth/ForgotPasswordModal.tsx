import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { validateEmail, validatePassword, validatePasswordMatch } from "@/lib/validation";
import { EmailValidationMessages, PasswordValidationMessages, PasswordMatchMessages } from "@/components/ValidationMessages";
import { Mail, Lock, AlertCircle, CheckCircle } from "lucide-react";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  setEmail: (email: string) => void;
}

const ForgotPasswordModal = ({ isOpen, onClose, email, setEmail }: ForgotPasswordModalProps) => {
  const [forgotPasswordStep, setForgotPasswordStep] = useState(1);
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState("");

  // Validation state
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);

  const emailValidation = validateEmail(email);
  const passwordValidation = validatePassword(newPassword);
  const passwordMatchValidation = validatePasswordMatch(newPassword, confirmNewPassword);

  const getDetailedErrorMessage = (validationType: 'email' | 'password') => {
    if (validationType === 'email') {
      return (
        "Email must:\n" +
        "• Be a valid email address (format: example@domain.com)\n" +
        "• Contain at least one lowercase letter"
      );
    } else if (validationType === 'password') {
      const missing = [];
      if (!passwordValidation.rules.minLength.isValid) missing.push("At least 8 characters");
      if (!passwordValidation.rules.hasUpperCase.isValid) missing.push("At least one uppercase letter (A-Z)");
      if (!passwordValidation.rules.hasLowerCase.isValid) missing.push("At least one lowercase letter (a-z)");
      if (!passwordValidation.rules.hasNumber.isValid) missing.push("At least one number (0-9)");
      if (!passwordValidation.rules.hasSpecialChar.isValid) missing.push("At least one special character (!@#$%^&*)");

      return `Password must have:\n• ${missing.join("\n• ")}`;
    }
    return "";
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (forgotPasswordStep === 1) {
      await handleSendResetLink();
    } else if (forgotPasswordStep === 2) {
      await handleResetPassword();
    }
  };

  const handleSendResetLink = async () => {
    if (!emailValidation.isValid) {
      setError(getDetailedErrorMessage('email'));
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
        setForgotPasswordStep(2);
      } else {
        let serverMsg = responseData?.message || responseData?.error;

        if (response.status === 404) {
          serverMsg = `Email not found. Please make sure you entered the correct email address that is registered with your account.`;
        } else if (response.status === 400) {
          serverMsg = serverMsg || "Invalid email format. " + getDetailedErrorMessage('email');
        } else if (response.status >= 500) {
          serverMsg = serverMsg || "Server error. Please try again later or contact support.";
        }

        setError(serverMsg || `Request failed (${response.status})`);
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

    if (!passwordValidation.isValid) {
      setError(getDetailedErrorMessage('password'));
      return;
    }

    if (!passwordMatchValidation.isValid) {
      setError(passwordMatchValidation.error || "Passwords do not match");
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
        setSuccess("Password reset successfully! You can now sign in with your new password.");
        setTimeout(() => handleClose(), 2000);
      } else {
        let serverMsg = responseData?.message || responseData?.error;

        if (response.status === 400) {
          serverMsg = serverMsg || getDetailedErrorMessage('password');
        } else if (response.status === 401) {
          serverMsg = serverMsg || "Invalid reset token. Please check the token from your email and try again.";
        } else if (response.status === 404) {
          serverMsg = serverMsg || "Email not found or reset token expired. Please request a new password reset.";
        } else if (response.status >= 500) {
          serverMsg = serverMsg || "Server error. Please try again later or contact support.";
        }

        setError(serverMsg || `Password reset failed (${response.status})`);
      }
    } catch (error) {
      console.error("Password reset failed:", error);
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setForgotPasswordStep(1);
    setToken("");
    setNewPassword("");
    setConfirmNewPassword("");
    setError("");
    setSuccess("");
    onClose();
  };

  const handleDebug = async () => {
    const testEmail = email.toLowerCase().trim();
    const payload = { email: testEmail };

    console.log("=== DEBUG: Forgot Password Request ===");
    console.log("URL:", "api/Auth/forgot-password");
    console.log("Payload:", payload);
    console.log("Headers:", {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Authorization": "",
    });

    try {
      const response = await apiFetch("api/Auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": "",
        },
        body: JSON.stringify(payload),
      });

      console.log("Response Status:", response.status);
      console.log("Response OK:", response.ok);

      const contentType = response.headers.get("content-type");
      console.log("Content-Type:", contentType);

      let responseData;
      if (contentType && contentType.includes("application/json")) {
        try {
          responseData = await response.json();
          console.log("Response JSON:", responseData);
        } catch (jsonError) {
          console.log("Failed to parse JSON:", jsonError);
          const text = await response.text();
          console.log("Response Text:", text);
        }
      } else {
        const text = await response.text();
        console.log("Response Text (non-JSON):", text);
      }

      alert(`Status: ${response.status}\nCheck browser console for full debug info`);
    } catch (error) {
      console.error("Debug request failed:", error);
      alert(`Error: ${error}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-sm border-2 border-logo-teal/30 bg-card shadow-2xl">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-lg font-bold text-logo-teal">
            {forgotPasswordStep === 1 ? "Reset Password" : "Set New Password"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span className="whitespace-pre-wrap">{error}</span>
            </div>
          )}

          {success && (
            <div className="flex gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-600">
              <CheckCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleForgotPassword} className="space-y-4">
            {forgotPasswordStep === 1 ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="resetEmail" className="text-sm font-medium">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="resetEmail"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => setEmailTouched(true)}
                      disabled={isLoading}
                      className="pl-10 h-11 border-2 border-logo-teal/40 focus:border-logo-teal focus:ring-logo-teal/20"
                      required
                    />
                  </div>
                  {emailTouched && <EmailValidationMessages validation={emailValidation} showMessages={true} />}
                </div>
                <p className="text-xs text-muted-foreground">
                  We'll send a password reset link to your email address.
                </p>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="resetToken" className="text-sm font-medium">
                    Reset Token
                  </Label>
                  <Input
                    id="resetToken"
                    type="text"
                    placeholder="Paste the token from your email"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    disabled={isLoading}
                    className="h-11 border-2 border-logo-teal/40 focus:border-logo-teal focus:ring-logo-teal/20"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm font-medium">
                    New Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      onFocus={() => setPasswordTouched(true)}
                      disabled={isLoading}
                      className="pl-10 h-11 border-2 border-logo-blue/40 focus:border-logo-blue focus:ring-logo-blue/20"
                      required
                    />
                  </div>
                  {passwordTouched && <PasswordValidationMessages validation={passwordValidation} showMessages={true} />}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmNewPassword" className="text-sm font-medium">
                    Confirm Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirmNewPassword"
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      onBlur={() => setConfirmPasswordTouched(true)}
                      disabled={isLoading}
                      className="pl-10 h-11 border-2 border-logo-blue/40 focus:border-logo-blue focus:ring-logo-blue/20"
                      required
                    />
                  </div>
                  {confirmPasswordTouched && <PasswordMatchMessages password={newPassword} confirmPassword={confirmNewPassword} showMessages={true} />}
                </div>
                <p className="text-xs text-muted-foreground">
                  A reset token has been sent to {email}
                </p>
              </>
            )}

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isLoading}
                className="flex-1 h-11 border-2"
              >
                Cancel
              </Button>
              {forgotPasswordStep === 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDebug}
                  disabled={isLoading || !email.trim()}
                  className="flex-1 h-11 border-2 text-xs"
                  title="Click to test the API call and see debug info in console"
                >
                  Debug
                </Button>
              )}
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 h-11 bg-logo-teal hover:bg-logo-teal/90 disabled:bg-logo-teal/50 text-white font-bold"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {forgotPasswordStep === 1 ? "Sending..." : "Resetting..."}
                  </span>
                ) : (
                  forgotPasswordStep === 1 ? "Send Reset Link" : "Reset Password"
                )}
              </Button>
            </div>

            {forgotPasswordStep === 2 && (
              <Button
                type="button"
                variant="link"
                onClick={() => {
                  setForgotPasswordStep(1);
                  setToken("");
                  setError("");
                  setSuccess("");
                }}
                disabled={isLoading}
                className="w-full text-xs text-logo-teal"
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

export default ForgotPasswordModal;
