
export type LoginField = "username" | "password";

export interface LoginFormValues {
  username: string;
  password: string;
}

export interface LoginErrors {
  username?: string;
  password?: string;
}

export type RegisterField =
  | "name"
  | "email"
  | "username"
  | "password"
  | "confirmPassword";

export interface RegisterFormValues {
  name: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterErrors {
  name?: string;
  email?: string;
  username?: string;
  password?: string;
  confirmPassword?: string;
}

// Validate individual login fields
export function getLoginFieldError(
  field: LoginField,
  values: LoginFormValues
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

// Validate all login fields
export function validateLoginValues(
  values: LoginFormValues
): LoginErrors {
  const errors: LoginErrors = {};

  (["username", "password"] as LoginField[]).forEach((field) => {
    const error = getLoginFieldError(field, values);

    if (error) {
      errors[field] = error;
    }
  });

  return errors;
}

// Validate individual registration fields
export function getRegisterFieldError(
  field: RegisterField,
  values: RegisterFormValues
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

// Validate all registration fields
export function validateRegisterValues(
  values: RegisterFormValues
): RegisterErrors {
  const fields: RegisterField[] = [
    "name",
    "email",
    "username",
    "password",
    "confirmPassword",
  ];

  const errors: RegisterErrors = {};

  fields.forEach((field) => {
    const error = getRegisterFieldError(field, values);

    if (error) {
      errors[field] = error;
    }
  });

  return errors;
}
