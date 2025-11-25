import { useMemo } from 'react';
import { Check, X } from 'lucide-react';

/**
 * Password Strength Indicator Component
 * Evaluates password strength and displays visual feedback
 * 
 * @param {Object} props
 * @param {string} props.password - Password to evaluate
 * @param {boolean} [props.showRequirements=true] - Show requirement checklist
 * @param {boolean} [props.showStrengthBar=true] - Show strength progress bar
 * @param {string} [props.size='md'] - Size variant: 'sm', 'md', 'lg'
 */
export default function PasswordStrength({ 
  password, 
  showRequirements = true,
  showStrengthBar = true,
  size = 'md'
}) {
  const analysis = useMemo(() => {
    if (!password) {
      return {
        score: 0,
        strength: 'None',
        color: 'gray',
        percentage: 0,
        requirements: {
          minLength: false,
          hasUppercase: false,
          hasLowercase: false,
          hasNumber: false,
          hasSpecial: false,
        }
      };
    }

    const requirements = {
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[^A-Za-z0-9]/.test(password),
    };

    // Calculate score (0-5)
    let score = 0;
    if (requirements.minLength) score++;
    if (requirements.hasUppercase) score++;
    if (requirements.hasLowercase) score++;
    if (requirements.hasNumber) score++;
    if (requirements.hasSpecial) score++;

    // Bonus point for length
    if (password.length >= 12) score++;

    // Cap at 5
    score = Math.min(score, 5);

    // Determine strength level
    let strength, color, percentage;
    if (score === 0) {
      strength = 'Very Weak';
      color = 'red';
      percentage = 10;
    } else if (score === 1) {
      strength = 'Weak';
      color = 'red';
      percentage = 20;
    } else if (score === 2) {
      strength = 'Fair';
      color = 'yellow';
      percentage = 40;
    } else if (score === 3) {
      strength = 'Good';
      color = 'green';
      percentage = 60;
    } else if (score === 4) {
      strength = 'Strong';
      color = 'blue';
      percentage = 80;
    } else {
      strength = 'Very Strong';
      color = 'purple';
      percentage = 100;
    }

    return {
      score,
      strength,
      color,
      percentage,
      requirements,
    };
  }, [password]);

  const colorClasses = {
    gray: {
      bg: 'bg-gray-200',
      text: 'text-gray-600',
      bar: 'bg-gray-400',
    },
    red: {
      bg: 'bg-red-50',
      text: 'text-red-700',
      bar: 'bg-red-500',
    },
    yellow: {
      bg: 'bg-yellow-50',
      text: 'text-yellow-700',
      bar: 'bg-yellow-500',
    },
    green: {
      bg: 'bg-green-50',
      text: 'text-green-700',
      bar: 'bg-green-500',
    },
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      bar: 'bg-blue-500',
    },
    purple: {
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      bar: 'bg-purple-500',
    },
  };

  const sizeClasses = {
    sm: {
      text: 'text-xs',
      bar: 'h-1',
      icon: 'w-3 h-3',
    },
    md: {
      text: 'text-sm',
      bar: 'h-2',
      icon: 'w-4 h-4',
    },
    lg: {
      text: 'text-base',
      bar: 'h-2.5',
      icon: 'w-5 h-5',
    },
  };

  const colors = colorClasses[analysis.color];
  const sizes = sizeClasses[size];

  if (!password && !showRequirements) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* Strength Bar */}
      {showStrengthBar && password && (
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className={`${sizes.text} font-medium ${colors.text}`}>
              Password Strength: {analysis.strength}
            </span>
            <span className={`${sizes.text} ${colors.text}`}>
              {analysis.percentage}%
            </span>
          </div>
          <div className={`w-full ${colors.bg} rounded-full overflow-hidden ${sizes.bar}`}>
            <div
              className={`${colors.bar} ${sizes.bar} transition-all duration-300 ease-out`}
              style={{ width: `${analysis.percentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Requirements Checklist */}
      {showRequirements && (
        <div className={`${colors.bg} rounded-lg p-3 space-y-1.5`}>
          <p className={`${sizes.text} font-medium ${colors.text} mb-2`}>
            Password Requirements:
          </p>
          
          <RequirementItem
            met={analysis.requirements.minLength}
            text="At least 8 characters"
            size={size}
          />
          <RequirementItem
            met={analysis.requirements.hasUppercase}
            text="One uppercase letter (A-Z)"
            size={size}
          />
          <RequirementItem
            met={analysis.requirements.hasLowercase}
            text="One lowercase letter (a-z)"
            size={size}
          />
          <RequirementItem
            met={analysis.requirements.hasNumber}
            text="One number (0-9)"
            size={size}
          />
          <RequirementItem
            met={analysis.requirements.hasSpecial}
            text="One special character (!@#$%^&*)"
            size={size}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Individual requirement item component
 */
function RequirementItem({ met, text, size = 'md' }) {
  const sizeClasses = {
    sm: {
      text: 'text-xs',
      icon: 'w-3 h-3',
    },
    md: {
      text: 'text-sm',
      icon: 'w-4 h-4',
    },
    lg: {
      text: 'text-base',
      icon: 'w-5 h-5',
    },
  };

  const sizes = sizeClasses[size];

  return (
    <div className="flex items-center gap-2">
      {met ? (
        <Check className={`${sizes.icon} text-green-600 flex-shrink-0`} />
      ) : (
        <X className={`${sizes.icon} text-gray-400 flex-shrink-0`} />
      )}
      <span className={`${sizes.text} ${met ? 'text-green-700' : 'text-gray-600'}`}>
        {text}
      </span>
    </div>
  );
}

/**
 * Hook to validate password strength
 * Can be used without the component
 * 
 * @param {string} password
 * @returns {Object} { isStrong: boolean, score: number, requirements: Object }
 */
export function usePasswordStrength(password) {
  return useMemo(() => {
    if (!password) {
      return {
        isStrong: false,
        score: 0,
        requirements: {},
      };
    }

    const requirements = {
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[^A-Za-z0-9]/.test(password),
    };

    const score = Object.values(requirements).filter(Boolean).length;
    const isStrong = score >= 4;

    return {
      isStrong,
      score,
      requirements,
    };
  }, [password]);
}
