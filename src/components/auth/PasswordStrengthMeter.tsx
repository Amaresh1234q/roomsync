import React from 'react';
import { checkPasswordStrength } from '@/lib/passwordSecurity';
import { Check } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password: string;
  showRequirements?: boolean;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
  showRequirements = true,
}) => {
  if (!password) return null;

  const { score, level, color, requirements } = checkPasswordStrength(password);

  return (
    <div className="space-y-2 pt-1 animate-fade-in">
      {/* Strength indicator line */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-text-tertiary">Password Strength</span>
          <span
            className="font-medium transition-colors duration-200"
            style={{ color }}
          >
            {level}
          </span>
        </div>

        {/* 4-segment progress bar */}
        <div className="grid grid-cols-4 gap-1.5 h-1">
          {[1, 2, 3, 4].map((step) => {
            const isFilled = score >= step;
            return (
              <div
                key={step}
                className="h-full rounded-full transition-all duration-300 bg-white/10"
                style={{
                  backgroundColor: isFilled ? color : undefined,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Minimal clean requirements */}
      {showRequirements && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 pt-1 text-[11px]">
          {requirements.map((req) => (
            <div
              key={req.id}
              className={`flex items-center gap-1.5 transition-colors duration-150 ${
                req.met ? 'text-white/90' : 'text-text-muted'
              }`}
            >
              {req.met ? (
                <Check className="w-3 h-3 text-emerald-400 shrink-0 stroke-[2.5]" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-white/20 shrink-0 ml-0.5 mr-1" />
              )}
              <span>{req.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
