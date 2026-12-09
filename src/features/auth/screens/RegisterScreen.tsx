
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { AuthStackParamList } from "../../../navigation/types";
import { registerUser } from "../authApi";
import { useRegisterValidation } from "../hooks/useRegisterValidation";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Custom registration validation hook
  const {
    errors,
    validateRegister,
    validateFields,
  } = useRegisterValidation();

  const handleRegister = async () => {
    const isValid = validateRegister({
      name,
      email,
      username,
      password,
      confirmPassword,
    });

    if (!isValid) return;

    setApiError(null);
    setIsLoading(true);

    try {
      // Convert the full name into first name and last name
      const nameParts = name.trim().split(/\s+/);

      const firstName = nameParts[0] ?? "";
      const lastName = nameParts.slice(1).join(" ");

      // Send registration details to DummyJSON
      await registerUser({
        firstName,
        lastName,
        email: email.trim(),
        username: username.trim(),
        password,
      });

      Alert.alert(
        "Registration simulated!",
        "Your registration request was successful. DummyJSON simulates user creation and does not permanently save new accounts. You can return to the Login screen.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("Login"),
          },
        ],
      );
    } catch (error) {
      if (error instanceof Error) {
        setApiError(error.message);
      } else {
        setApiError("Registration failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.brand}>Rasa.</Text>
        <Text style={styles.tagline}>JOIN OUR FOOD COMMUNITY</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>Create an account</Text>
          <Text style={styles.description}>
            Start discovering your next favourite recipe.
          </Text>

          {/* Full name */}
          <Text style={styles.label}>Full name</Text>
          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            placeholder="Enter your name"
            placeholderTextColor="#A99B8D"
            value={name}
            onChangeText={(value) => {
              setName(value);
              setApiError(null);

              validateFields(["name"], {
                name: value,
                email,
                username,
                password,
                confirmPassword,
              });
            }}
            editable={!isLoading}
          />
          {errors.name && (
            <Text style={styles.errorText}>{errors.name}</Text>
          )}

          {/* Email address */}
          <Text style={styles.label}>Email address</Text>
          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            placeholder="Enter your email"
            placeholderTextColor="#A99B8D"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setApiError(null);

              validateFields(["email"], {
                name,
                email: value,
                username,
                password,
                confirmPassword,
              });
            }}
            editable={!isLoading}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {errors.email && (
            <Text style={styles.errorText}>{errors.email}</Text>
          )}

          {/* Username */}
          <Text style={styles.label}>Username</Text>
          <TextInput
            style={[styles.input, errors.username && styles.inputError]}
            placeholder="Choose a username"
            placeholderTextColor="#A99B8D"
            value={username}
            onChangeText={(value) => {
              setUsername(value);
              setApiError(null);

              validateFields(["username"], {
                name,
                email,
                username: value,
                password,
                confirmPassword,
              });
            }}
            editable={!isLoading}
            autoCapitalize="none"
          />
          {errors.username && (
            <Text style={styles.errorText}>{errors.username}</Text>
          )}

          {/* Password */}
          <Text style={styles.label}>Password</Text>
          <View
            style={[
              styles.passwordContainer,
              errors.password && styles.inputError,
            ]}
          >
            <TextInput
              style={styles.passwordInput}
              placeholder="Create a password"
              placeholderTextColor="#A99B8D"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setApiError(null);

                validateFields(["password", "confirmPassword"], {
                  name,
                  email,
                  username,
                  password: value,
                  confirmPassword,
                });
              }}
              editable={!isLoading}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              disabled={isLoading}
            >
              <Text style={styles.showPassword}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </Pressable>
          </View>
          {errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}

          {/* Confirm password */}
          <Text style={styles.label}>Confirm password</Text>
          <TextInput
            style={[
              styles.input,
              errors.confirmPassword && styles.inputError,
            ]}
            placeholder="Re-enter your password"
            placeholderTextColor="#A99B8D"
            value={confirmPassword}
            onChangeText={(value) => {
              setConfirmPassword(value);
              setApiError(null);

              validateFields(["confirmPassword"], {
                name,
                email,
                username,
                password,
                confirmPassword: value,
              });
            }}
            editable={!isLoading}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />
          {errors.confirmPassword && (
            <Text style={styles.errorText}>
              {errors.confirmPassword}
            </Text>
          )}

          {/* API error message */}
          {apiError && (
            <Text style={styles.apiErrorText}>{apiError}</Text>
          )}

          {/* Create account button */}
          <Pressable
            style={[
              styles.registerButton,
              isLoading && styles.registerButtonDisabled,
            ]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            <Text style={styles.registerButtonText}>
              {isLoading ? "Creating Account..." : "Create Account"}
            </Text>
          </Pressable>

          {/* Sign in navigation */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>
              Already have an account?{" "}
            </Text>

            <Pressable
              onPress={() => navigation.navigate("Login")}
              disabled={isLoading}
            >
              <Text style={styles.loginLink}>Sign In</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8EC", // Warm Cream
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 35,
  },
  brand: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#EF493D", // Warm Tomato
    textAlign: "center",
  },
  tagline: {
    textAlign: "center",
    color: "#746B63", // Muted Text
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 24,
    marginTop: 4,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    elevation: 3,
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#34251F", // Deep Cocoa
    marginBottom: 8,
  },
  description: {
    color: "#746B63",
    fontSize: 13,
    marginBottom: 22,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#34251F",
    marginBottom: 7,
  },
  input: {
    height: 49,
    borderWidth: 1,
    borderColor: "#E9DED1", // Soft Border
    borderRadius: 11,
    paddingHorizontal: 13,
    fontSize: 14,
    color: "#34251F",
    backgroundColor: "#FFFFFF",
    marginBottom: 8,
  },
  passwordContainer: {
    height: 49,
    borderWidth: 1,
    borderColor: "#E9DED1",
    borderRadius: 11,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginBottom: 8,
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: "#34251F",
  },
  showPassword: {
    color: "#EF493D", // Warm Tomato
    fontWeight: "600",
    padding: 6,
  },
  inputError: {
    borderColor: "#CF0F0F", // Deep Tomato
  },
  errorText: {
    color: "#CF0F0F",
    fontSize: 11,
    marginBottom: 10,
  },
  registerButton: {
    backgroundColor: "#F79A19", // Tangerine - Primary CTA
    height: 50,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 14,
  },
  registerButtonText: {
    color: "#34251F", // Deep Cocoa
    fontSize: 15,
    fontWeight: "bold",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 22,
    flexWrap: "wrap",
  },
  loginText: {
    color: "#746B63",
    fontSize: 12,
  },
  loginLink: {
    color: "#EF493D",
    fontSize: 12,
    fontWeight: "bold",
  },
  apiErrorText: {
    color: "#CF0F0F",
    fontSize: 13,
    marginTop: 8,
    textAlign: "center",
  },
  registerButtonDisabled: {
    opacity: 0.7,
  },
});
