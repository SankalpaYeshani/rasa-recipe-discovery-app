
import { useState } from "react";
import {
  getLoginFieldError,
  validateLoginValues,
  type LoginErrors,
  type LoginField,
  type LoginFormValues,
} from "../authValidation";

export function useLoginValidation() {
  const [errors, setErrors] = useState<LoginErrors>({});

  const validateLogin = (values: LoginFormValues): boolean => {
    const newErrors = validateLoginValues(values);

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const validateFields = (
    fields: LoginField[],
    values: LoginFormValues
  ) => {
    setErrors((previousErrors) => {
      const updatedErrors: LoginErrors = { ...previousErrors };

      fields.forEach((field) => {
        const error = getLoginFieldError(field, values);

        if (error) {
          updatedErrors[field] = error;
        } else {
          delete updatedErrors[field];
        }
      });

      return updatedErrors;
    });
  };

  const clearErrors = () => {
    setErrors({});
  };

  return {
    errors,
    validateLogin,
    validateFields,
    clearErrors,
  };
}
