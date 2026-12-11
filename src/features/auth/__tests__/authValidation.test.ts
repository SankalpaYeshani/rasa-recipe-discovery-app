
import {
  getLoginFieldError,
  validateLoginValues,
  getRegisterFieldError,
  validateRegisterValues,
} from "../authValidation";

describe("Login Validation", () => {
  it("should accept valid login details", () => {
    const errors = validateLoginValues({
      username: "testuser",
      password: "password123",
    });

    expect(errors).toEqual({});
  });

  it("should reject an empty username", () => {
    const error = getLoginFieldError("username", {
      username: " ",
      password: "password123",
    });

    expect(error).toBe("Please enter your username.");
  });

  it("should reject an empty password", () => {
    const error = getLoginFieldError("password", {
      username: "testuser",
      password: "",
    });

    expect(error).toBe("Please enter your password.");
  });

  it("should reject passwords shorter than 6 characters", () => {
    const error = getLoginFieldError("password", {
      username: "testuser",
      password: "12345",
    });

    expect(error).toBe(
      "Password must contain at least 6 characters."
    );
  });

  it("should return all login errors for invalid details", () => {
    const errors = validateLoginValues({
      username: "",
      password: "",
    });

    expect(errors).toEqual({
      username: "Please enter your username.",
      password: "Please enter your password.",
    });
  });
});

describe("Registration Validation", () => {
  it("should accept valid registration details", () => {
    const errors = validateRegisterValues({
      name: "John Doe",
      email: "john@example.com",
      username: "johndoe",
      password: "password123",
      confirmPassword: "password123",
    });

    expect(errors).toEqual({});
  });

  it("should reject all empty required fields", () => {
    const errors = validateRegisterValues({
      name: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
    });

    expect(errors).toEqual({
      name: "Please enter your full name.",
      email: "Please enter your email address.",
      username: "Please enter a username.",
      password: "Please enter a password.",
      confirmPassword: "Please confirm your password.",
    });
  });

  it("should reject an invalid email address", () => {
    const error = getRegisterFieldError("email", {
      name: "John Doe",
      email: "invalid-email",
      username: "johndoe",
      password: "password123",
      confirmPassword: "password123",
    });

    expect(error).toBe("Please enter a valid email address.");
  });

  it("should reject usernames shorter than 3 characters", () => {
    const error = getRegisterFieldError("username", {
      name: "John Doe",
      email: "john@example.com",
      username: "ab",
      password: "password123",
      confirmPassword: "password123",
    });

    expect(error).toBe(
      "Username must contain at least 3 characters."
    );
  });

  it("should reject passwords shorter than 6 characters", () => {
    const error = getRegisterFieldError("password", {
      name: "John Doe",
      email: "john@example.com",
      username: "johndoe",
      password: "12345",
      confirmPassword: "12345",
    });

    expect(error).toBe(
      "Password must contain at least 6 characters."
    );
  });

  it("should reject passwords that do not match", () => {
    const error = getRegisterFieldError("confirmPassword", {
      name: "John Doe",
      email: "john@example.com",
      username: "johndoe",
      password: "password123",
      confirmPassword: "different123",
    });

    expect(error).toBe("Passwords do not match.");
  });

  it("should accept email addresses with surrounding spaces", () => {
    const error = getRegisterFieldError("email", {
      name: "John Doe",
      email: " john@example.com ",
      username: "johndoe",
      password: "password123",
      confirmPassword: "password123",
    });

    expect(error).toBeUndefined();
  });
});
