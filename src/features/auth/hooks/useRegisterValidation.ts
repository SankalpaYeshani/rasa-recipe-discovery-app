
import { useState } from "react";
import {
  getRegisterFieldError,
  validateRegisterValues,
  type RegisterErrors,
  type RegisterField,
  type RegisterFormValues,
} from "../authValidation";

export function useRegisterValidation() {
  const [errors, setErrors] = useState<RegisterErrors>({});

  const validateRegister = (
    values: RegisterFormValues
  ): boolean => {
    const newErrors = validateRegisterValues(values);

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const validateFields = (
    fields: RegisterField[],
    values: RegisterFormValues
  ) => {
    setErrors((previousErrors) => {
      const updatedErrors: RegisterErrors = { ...previousErrors };

      fields.forEach((field) => {
        const error = getRegisterFieldError(field, values);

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
    validateRegister,
    validateFields,
    clearErrors,
  };
}
