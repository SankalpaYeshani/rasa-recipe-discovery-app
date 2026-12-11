
import React, { useMemo, useState } from "react";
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
import { StatusBar } from "expo-status-bar";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { AuthStackParamList } from "../../../navigation/types";
import { registerUser } from "../authApi";
import { useRegisterValidation } from "../hooks/useRegisterValidation";
import { useAppTheme } from "../../theme/useAppTheme";
import type { AppTheme } from "../../../theme/themes";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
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
      color: theme.colors.accent,
      textAlign: "center",
    },
    tagline: {
      textAlign: "center",
      color: theme.colors.textSecondary,
      fontSize: 10,
      letterSpacing: 2,
      marginBottom: 24,
      marginTop: 4,
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: 22,
      padding: 22,
      elevation: 3,
    },
    heading: {
      fontSize: 24,
      fontWeight: "bold",
      color: theme.colors.text,
      marginBottom: 8,
    },
    description: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      marginBottom: 22,
    },
    label: {
      fontSize: 13,
      fontWeight: "600",
      color: theme.colors.text,
      marginBottom: 7,
    },
    input: {
      height: 49,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 11,
      paddingHorizontal: 13,
      fontSize: 14,
      color: theme.colors.text,
      backgroundColor: theme.colors.inputBackground,
      marginBottom: 8,
    },
    passwordContainer: {
      height: 49,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 11,
      paddingHorizontal: 13,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.inputBackground,
      marginBottom: 8,
    },
    passwordInput: {
      flex: 1,
      fontSize: 14,
      color: theme.colors.text,
    },
    showPasswordButton: {
      minWidth: 48,
      minHeight: 48,
      justifyContent: "center",
      alignItems: "center",
    },
    showPassword: {
      color: theme.colors.accent,
      fontWeight: "600",
      padding: 6,
    },
    inputError: {
      borderColor: theme.colors.danger,
    },
    errorText: {
      color: theme.colors.danger,
      fontSize: 11,
      marginBottom: 10,
    },
    registerButton: {
      backgroundColor: theme.colors.primary,
      height: 50,
      borderRadius: 11,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 14,
    },
    registerButtonText: {
      color: theme.colors.primaryText,
      fontSize: 15,
      fontWeight: "bold",
    },
    loginContainer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: 22,
      flexWrap: "wrap",
    },
    loginText: {
      color: theme.colors.textSecondary,
      fontSize: 12,
    },
    loginLinkButton: {
      minHeight: 48,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 4,
    },
    loginLink: {
      color: theme.colors.accent,
      fontSize: 12,
      fontWeight: "bold",
    },
    apiErrorText: {
      color: theme.colors.danger,
      fontSize: 13,
      marginTop: 8,
      textAlign: "center",
    },
    registerButtonDisabled: {
      opacity: 0.7,
    },
  });

export default function RegisterScreen({ navigation }: Props) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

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
      <StatusBar style={theme.statusBar} />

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

          <Text style={styles.label}>Full name</Text>
          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            placeholder="Enter your name"
            placeholderTextColor={theme.colors.placeholder}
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
            autoCapitalize="words"
            accessibilityLabel="Full name"
            accessibilityHint="Enter your full name"
          />

          {errors.name && (
            <Text style={styles.errorText}>{errors.name}</Text>
          )}

          <Text style={styles.label}>Email address</Text>
          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            placeholder="Enter your email"
            placeholderTextColor={theme.colors.placeholder}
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
            autoCorrect={false}
            accessibilityLabel="Email address"
            accessibilityHint="Enter your email address"
          />

          {errors.email && (
            <Text style={styles.errorText}>{errors.email}</Text>
          )}

          <Text style={styles.label}>Username</Text>
          <TextInput
            style={[styles.input, errors.username && styles.inputError]}
            placeholder="Choose a username"
            placeholderTextColor={theme.colors.placeholder}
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
            autoCorrect={false}
            accessibilityLabel="Username"
            accessibilityHint="Choose a username for your account"
          />

          {errors.username && (
            <Text style={styles.errorText}>{errors.username}</Text>
          )}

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
              placeholderTextColor={theme.colors.placeholder}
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
              autoCorrect={false}
              accessibilityLabel="Password"
              accessibilityHint="Create a password for your account"
            />

            <Pressable
              style={styles.showPasswordButton}
              onPress={() => setShowPassword(!showPassword)}
              disabled={isLoading}
              accessibilityRole="button"
              accessibilityLabel={
                showPassword ? "Hide password" : "Show password"
              }
              accessibilityHint={
                showPassword
                  ? "Hides the password text"
                  : "Displays the password text"
              }
              accessibilityState={{
                disabled: isLoading,
              }}
            >
              <Text style={styles.showPassword}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </Pressable>
          </View>

          {errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}

          <Text style={styles.label}>Confirm password</Text>
          <TextInput
            style={[
              styles.input,
              errors.confirmPassword && styles.inputError,
            ]}
            placeholder="Re-enter your password"
            placeholderTextColor={theme.colors.placeholder}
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
            autoCorrect={false}
            accessibilityLabel="Confirm password"
            accessibilityHint="Enter your password again"
          />

          {errors.confirmPassword && (
            <Text style={styles.errorText}>
              {errors.confirmPassword}
            </Text>
          )}

          {apiError && (
            <Text
              style={styles.apiErrorText}
              accessibilityRole="alert"
            >
              {apiError}
            </Text>
          )}

          <Pressable
            style={[
              styles.registerButton,
              isLoading && styles.registerButtonDisabled,
            ]}
            onPress={handleRegister}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel={
              isLoading ? "Creating account" : "Create account"
            }
            accessibilityState={{
              disabled: isLoading,
              busy: isLoading,
            }}
          >
            <Text style={styles.registerButtonText}>
              {isLoading ? "Creating Account..." : "Create Account"}
            </Text>
          </Pressable>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>
              Already have an account?{" "}
            </Text>

            <Pressable
              style={styles.loginLinkButton}
              onPress={() => navigation.navigate("Login")}
              disabled={isLoading}
              accessibilityRole="button"
              accessibilityLabel="Sign in"
              accessibilityState={{
                disabled: isLoading,
              }}
            >
              <Text style={styles.loginLink}>Sign In</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
