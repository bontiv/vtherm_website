import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    className = '',
    ...props
}) => {
    return (
        <div className="w-full">
            {label && (
                <label className="block text-sm font-medium text-foreground-muted mb-2">
                    {label}
                </label>
            )}
            <input
                className={`
          w-full px-4 py-3 
          bg-surface 
          border border-foreground-muted 
          rounded-lg 
          text-foreground 
          placeholder:text-foreground-muted
          transition-all duration-200
          focus:outline-none 
          focus:border-link 
          focus:shadow-[0_0_0_3px_rgba(0,217,255,0.1)]
          hover:border-foreground
          ${error ? 'border-danger focus:border-danger' : ''}
          ${className}
        `}
                {...props}
            />
            {error && (
                <p className="mt-1 text-sm text-danger">{error}</p>
            )}
        </div>
    );
};
