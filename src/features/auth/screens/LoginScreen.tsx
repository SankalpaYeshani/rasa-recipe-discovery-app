
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useAppDispatch } from '../../../store/hooks';
import { loginUser } from '../authApi';
import { setCredentials } from '../authSlice';
import { saveAuthSession } from '../authStorage';
import { useLoginValidation } from '../hooks/useLoginValidation';
import type { AuthStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const {
    errors,
    validateLogin,
    validateFields,
  } = useLoginValidation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Login using the DummyJSON API
  const handleLogin = async () => {
    if (!validateLogin({ username, password })) return;

    setApiError(null);
    setIsLoading(true);

    try {
      const response = await loginUser({
        username: username.trim(),
        password,
      });

      // Check that the API returned the required information.
      const firstName = response.firstName?.trim();

      if (!response.accessToken || !response.refreshToken || !firstName) {
        throw new Error(
          "The server returned incomplete login information. Please try again."
        );
      }

      // Save authentication information securely, including the user ID.
      await saveAuthSession(
        response.accessToken,
        response.refreshToken,
        firstName,
        response.id
      );

      // Update the Redux authentication state.
      dispatch(
        setCredentials({
          token: response.accessToken,
          firstName,
          userId: response.id,
        })
      );

      // RootNavigator automatically displays Home.
    } catch (error) {
      if (error instanceof Error) {
        setApiError(error.message);
      } else {
        setApiError("Login failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.brand}>Rasa.</Text>
          <Text style={styles.tagline}>GOOD FOOD. GOOD MOOD.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Welcome back!</Text>
          <Text style={styles.description}>
            Sign in and discover something delicious.
          </Text>

          <Text style={styles.label}>Username</Text>
          <TextInput
            style={[styles.input, errors.username && styles.inputError]}
            placeholder="Enter your username"
            placeholderTextColor="#A99B8D"
            value={username}
            onChangeText={(value) => {
              setUsername(value);
              setApiError(null);

              validateFields(["username"], {
                username: value,
                password,
              });
            }}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isLoading}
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
              placeholder="Enter your password"
              placeholderTextColor="#A99B8D"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setApiError(null);

                validateFields(["password"], {
                  username,
                  password: value,
                });
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              editable={!isLoading}
            />

            <Pressable onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.showPassword}>
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </Pressable>
          </View>

          {errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}

          {apiError && (
            <Text style={styles.apiErrorText}>{apiError}</Text>
          )}

          <Pressable
            style={[
              styles.loginButton,
              isLoading && styles.loginButtonDisabled,
            ]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Text>
          </Pressable>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Don&apos;t have an account?{' '}
            </Text>
            <Pressable
              onPress={() => navigation.navigate('Register')}
              disabled={isLoading}
            >
              <Text style={styles.registerLink}>Create one</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.footer}>
          Discover • Cook • Enjoy
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8EC', // Warm Cream
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  brand: {
    fontSize: 46,
    fontWeight: 'bold',
    color: '#EF493D', // Warm Tomato
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 11,
    letterSpacing: 3,
    color: '#746B63', // Muted Text
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 24,
    elevation: 3,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#34251F', // Deep Cocoa
    marginBottom: 8,
  },
  description: {
    color: '#746B63',
    fontSize: 14,
    marginBottom: 28,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#34251F',
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E9DED1', // Soft Border
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#34251F',
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  passwordContainer: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E9DED1',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
    color: '#34251F',
  },
  showPassword: {
    color: '#EF493D',
    fontWeight: '600',
    padding: 6,
  },
  inputError: {
    borderColor: '#CF0F0F', // Deep Tomato
  },
  errorText: {
    color: '#CF0F0F',
    fontSize: 12,
    marginBottom: 12,
  },
  apiErrorText: {
    color: '#CF0F0F',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: '#F79A19', // Tangerine - Primary CTA
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#34251F', // Deep Cocoa for good contrast
    fontSize: 16,
    fontWeight: 'bold',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
    flexWrap: 'wrap',
  },
  registerText: {
    color: '#746B63',
    fontSize: 13,
  },
  registerLink: {
    color: '#EF493D',
    fontSize: 13,
    fontWeight: 'bold',
  },
  footer: {
    textAlign: 'center',
    color: '#746B63',
    marginTop: 30,
    fontSize: 12,
    letterSpacing: 1,
  },
});
