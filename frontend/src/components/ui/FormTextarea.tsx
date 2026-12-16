import React from 'react';

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  required?: boolean;
  maxLength?: number;
  currentLength?: number;
  error?: string;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({
  id,
  label,
  required,
  maxLength = 500,
  currentLength = 0,
  error,
  className = '',
  value,
  ...props
}) => {
  const textareaId = id || `textarea-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  const charCount = typeof value === 'string' ? value.length : currentLength;

  return (
    <div className="form-field textarea-field">
      <label htmlFor={textareaId}>
        {label} {required && <span className="text-[#5545E8]">*</span>}
      </label>
      <div className="textarea-container">
        <textarea
          id={textareaId}
          maxLength={maxLength}
          value={value}
          aria-invalid={!!error}
          aria-describedby={error ? `${textareaId}-error` : undefined}
          className={`form-textarea ${error ? 'input-error' : ''} ${className}`}
          {...props}
        />
        <div className="char-counter">
          {charCount} / {maxLength}
        </div>
      </div>
      {error && (
        <span id={`${textareaId}-error`} className="field-error-text" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export default FormTextarea;
