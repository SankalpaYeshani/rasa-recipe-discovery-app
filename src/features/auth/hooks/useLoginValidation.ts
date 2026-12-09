
import { useState } from "react";

type LoginField = "username" | "password";

interface LoginFormValues {
  username: string;
  password: string;
}

interface LoginErrors {
  username?: string;
  password?: string;
}

function getFieldError(
  field: LoginField,
  values: LoginFormValues,
): string | undefined {
  switch (field) {
    case "username":
      if (!values.username.trim()) {
        return "Please enter your username.";
      }
      break;

    case "password":
      if (!values.password.trim()) {
        return "Please enter your password.";
      }

      if (values.password.length < 6) {
        return "Password must contain at least 6 characters.";
      }
      break;
  }

  return undefined;
}

export function useLoginValidation() {
  const [errors, setErrors] = useState<LoginErrors>({});

  const validateLogin = (values: LoginFormValues): boolean => {
    const newErrors: LoginErrors = {};

    (["username", "password"] as LoginField[]).forEach((field) => {
      const error = getFieldError(field, values);

      if (error) {
        newErrors[field] = error;
      }
    });

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const validateFields = (
    fields: LoginField[],
    values: LoginFormValues,
  ) => {
    setErrors((previousErrors) => {
      const updatedErrors = { ...previousErrors };

      fields.forEach((field) => {
        const error = getFieldError(field, values);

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
