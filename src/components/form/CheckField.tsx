import React from 'react';

import { InputHTMLAttributes } from 'react';
import { UseFormRegister, FieldError, FieldValues, Path } from 'react-hook-form';

interface ICheckFieldProps<T extends FieldValues = FieldValues>
  extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  name: Path<T>;
  label: string;
  register?: UseFormRegister<T>;
  error?: FieldError | undefined;
  [key: string]: unknown;
}

const CheckField = <T extends FieldValues = FieldValues>({
  id,
  name,
  label,
  register,
  defaultChecked,
  error,
  ...rest
}: ICheckFieldProps<T>) => {
  return (
    <div>
      <div className="form-check">
        <input
          type="checkbox"
          id={id}
          {...(register ? register(name) : {})}
          className={`form-check-input ${error ? 'is-invalid' : ''}`}
          defaultChecked={!!defaultChecked}
          {...rest}
        />
        <label
          htmlFor={id}
          className={`form-check-label ${error ? 'form-check-label-is-invalid' : ''}`}
        >
          {label}
        </label>
      </div>
      {error?.message && (
        <small className={`invalid-feedback ${error.message ? 'd-block' : ''}`}>
          {error.message}
        </small>
      )}
    </div>
  );
};

export default CheckField;
