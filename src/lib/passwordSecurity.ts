export interface PasswordRequirement {
  id: string;
  label: string;
  met: boolean;
}

export interface PasswordScore {
  score: number; // 0 to 4
  level: 'Too Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  color: string;
  requirements: PasswordRequirement[];
}

export function checkPasswordStrength(password: string): PasswordScore {
  const requirements: PasswordRequirement[] = [
    {
      id: 'length',
      label: '8+ characters',
      met: password.length >= 8,
    },
    {
      id: 'case',
      label: 'One uppercase and one lowercase letter',
      met: /[a-z]/.test(password) && /[A-Z]/.test(password),
    },
    {
      id: 'number',
      label: 'One number',
      met: /[0-9]/.test(password),
    },
    {
      id: 'special',
      label: 'One special character',
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const metCount = requirements.filter((r) => r.met).length;

  let score = 0;
  let level: PasswordScore['level'] = 'Too Weak';
  let color = '#6B6B80';

  if (metCount === 0 || password.length === 0) {
    score = 0;
    level = 'Too Weak';
    color = 'rgba(245, 239, 226, 0.35)';
  } else if (metCount === 1) {
    score = 1;
    level = 'Weak';
    color = '#d97772';
  } else if (metCount === 2) {
    score = 2;
    level = 'Fair';
    color = '#d4b078';
  } else if (metCount === 3) {
    score = 3;
    level = 'Strong';
    color = '#f5efe2';
  } else {
    score = 4;
    level = 'Very Strong';
    color = '#7eb89a';
  }

  return {
    score,
    level,
    color,
    requirements,
  };
}

export function isPasswordValid(password: string): boolean {
  const result = checkPasswordStrength(password);
  // Must satisfy all 4 criteria to be acceptable
  return result.requirements.every((r) => r.met);
}
