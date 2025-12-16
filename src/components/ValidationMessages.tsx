import React from "react";
import {
  EmailValidationResult,
  PasswordValidationResult,
  ValidationRule,
} from "@/lib/validation";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmailValidationMessagesProps {
  validation: EmailValidationResult;
  showMessages?: boolean;
  className?: string;
}

export const EmailValidationMessages: React.FC<
  EmailValidationMessagesProps
> = ({ validation, showMessages = true, className = "" }) => {
  if (!showMessages || validation.errors.length === 0) {
    return null;
  }

  return (
    <div className={cn("space-y-1 mt-1", className)}>
      {validation.errors.map((error, index) => (
        <div key={index} className="flex items-center gap-2 text-xs text-red-600">
          <X className="h-3 w-3 flex-shrink-0" />
          <span>{error}</span>
        </div>
      ))}
    </div>
  );
};

interface PasswordRuleProps {
  rule: ValidationRule;
  label: string;
}

const PasswordRule: React.FC<PasswordRuleProps> = ({ rule, label }) => (
  <div
    className={cn(
      "flex items-center gap-2 text-xs py-1 px-2 rounded-md transition-colors",
      rule.isValid
        ? "text-green-600 bg-green-50"
        : "text-gray-500 bg-gray-50"
    )}
  >
    {rule.isValid ? (
      <Check className="h-3 w-3 flex-shrink-0" />
    ) : (
      <X className="h-3 w-3 flex-shrink-0" />
    )}
    <span>{label}</span>
  </div>
);

interface PasswordValidationMessagesProps {
  validation: PasswordValidationResult;
  showMessages?: boolean;
  className?: string;
}

export const PasswordValidationMessages: React.FC<
  PasswordValidationMessagesProps
> = ({ validation, showMessages = true, className = "" }) => {
  if (!showMessages || validation.isValid) {
    return null;
  }

  return (
    <div className={cn("space-y-2 mt-2", className)}>
      <p className="text-xs font-medium text-gray-700">Password requirements:</p>
      <div className="space-y-1">
        <PasswordRule
          rule={validation.rules.minLength}
          label={validation.rules.minLength.message}
        />
        <PasswordRule
          rule={validation.rules.hasLowerCase}
          label={validation.rules.hasLowerCase.message}
        />
      </div>
    </div>
  );
};

interface PasswordMatchMessagesProps {
  password: string;
  confirmPassword: string;
  showMessages?: boolean;
  className?: string;
}

export const PasswordMatchMessages: React.FC<PasswordMatchMessagesProps> = ({
  password,
  confirmPassword,
  showMessages = true,
  className = "",
}) => {
  const isMatch = password === confirmPassword;
  const showMessage = showMessages && confirmPassword.length > 0 && !isMatch;

  if (!showMessage) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2 text-xs py-1 px-2 rounded-md mt-1 text-red-600 bg-red-50",
        className
      )}
    >
      <X className="h-3 w-3 flex-shrink-0" />
      <span>Passwords do not match</span>
    </div>
  );
};
