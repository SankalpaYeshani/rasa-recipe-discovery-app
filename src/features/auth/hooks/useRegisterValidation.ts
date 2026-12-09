
import { useState } from "react";

type RegisterField =
  | "name"
  | "email"
  | "username"
  | "password"
  | "confirmPassword";

interface RegisterFormValues {
  name: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

interface RegisterErrors {
  name?: string;
  email?: string;
  username?: string;
  password?: string;
  confirmPassword?: string;
}

function getFieldError(
  field: RegisterField,
  values: RegisterFormValues,
): string | undefined {
  switch (field) {
    case "name":
      if (!values.name.trim()) {
        return "Please enter your full name.";
      }
      break;

    case "email":
      if (!values.email.trim()) {
        return "Please enter your email address.";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
        return "Please enter a valid email address.";
      }
      break;

    case "username":
      if (!values.username.trim()) {
        return "Please enter a username.";
      }

      if (values.username.trim().length < 3) {
        return "Username must contain at least 3 characters.";
      }
      break;

    case "password":
      if (!values.password) {
        return "Please enter a password.";
      }

      if (values.password.length < 6) {
        return "Password must contain at least 6 characters.";
      }
      break;

    case "confirmPassword":
      if (!values.confirmPassword) {
        return "Please confirm your password.";
      }

      if (values.password !== values.confirmPassword) {
        return "Passwords do not match.";
      }
      break;
  }

  return undefined;
}

export function useRegisterValidation() {
  const [errors, setErrors] = useState<RegisterErrors>({});

  // Validate all fields when the user submits the form
  const validateRegister = (values: RegisterFormValues): boolean => {
    const fields: RegisterField[] = [
      "name",
      "email",
      "username",
      "password",
      "confirmPassword",
    ];

    const newErrors: RegisterErrors = {};

    fields.forEach((field) => {
      const error = getFieldError(field, values);

      if (error) {
        newErrors[field] = error;
      }
    });

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Revalidate selected fields when the user edits them
  const validateFields = (
    fields: RegisterField[],
    values: RegisterFormValues,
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
    validateRegister,
    validateFields,
    clearErrors,
  };
}
