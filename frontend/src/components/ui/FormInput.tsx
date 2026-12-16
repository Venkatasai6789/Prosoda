import React from 'react';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
}

export const FormInput: React.FC<FormInputProps> = ({
  id,
  label,
  required,
  error,
  helperText,
  className = '',
  readOnly,
  disabled,
  ...props
}) => {
  const inputId = id || `input-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

  return (
    <div className="form-field">
      <label htmlFor={inputId}>
        {label} {required && <span className="text-[#5545E8]">*</span>}
      </label>
      <input
        id={inputId}
        readOnly={readOnly}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={`form-input ${error ? 'input-error' : ''} ${className}`}
        {...props}
      />
      {error && (
        <span id={`${inputId}-error`} className="field-error-text" role="alert">
          {error}
        </span>
      )}
      {!error && helperText && (
        <span className="field-helper-text">
          {helperText}
        </span>
      )}
    </div>
  );
};

export default FormInput;
