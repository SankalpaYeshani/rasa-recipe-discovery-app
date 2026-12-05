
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
  Alert,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<{
    username?: string;
    password?: string;
  }>({});

  const validateForm = () => {
    const newErrors: {
      username?: string;
      password?: string;
    } = {};

    if (!username.trim()) {
      newErrors.username = 'Please enter your username.';
    }

    if (!password.trim()) {
      newErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      newErrors.password = 'Password must contain at least 6 characters.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = () => {
    if (!validateForm()) return;

    Alert.alert(
      'Validation successful',
      'Your login details look valid. API authentication will be added in Issue #3.'
    );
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
              setErrors((prev) => ({ ...prev, username: undefined }));
            }}
            autoCapitalize="none"
            autoCorrect={false}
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
                setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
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

          <Pressable style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Sign In</Text>
          </Pressable>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Don't have an account?{' '}
            </Text>
            <Pressable onPress={() => navigation.navigate('Register')}>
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
    backgroundColor: '#FFF8EF',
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
    color: '#C65D35',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 11,
    letterSpacing: 3,
    color: '#8C7768',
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
    color: '#38291F',
    marginBottom: 8,
  },
  description: {
    color: '#8C7768',
    fontSize: 14,
    marginBottom: 28,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#49372B',
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E8DCCF',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#38291F',
    backgroundColor: '#FFFCF8',
    marginBottom: 8,
  },
  passwordContainer: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E8DCCF',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFCF8',
    marginBottom: 8,
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
    color: '#38291F',
  },
  showPassword: {
    color: '#C65D35',
    fontWeight: '600',
    padding: 6,
  },
  inputError: {
    borderColor: '#D9534F',
  },
  errorText: {
    color: '#D9534F',
    fontSize: 12,
    marginBottom: 12,
  },
  loginButton: {
    backgroundColor: '#C65D35',
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  loginButtonText: {
    color: '#FFFFFF',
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
    color: '#8C7768',
    fontSize: 13,
  },
  registerLink: {
    color: '#C65D35',
    fontSize: 13,
    fontWeight: 'bold',
  },
  footer: {
    textAlign: 'center',
    color: '#A99B8D',
    marginTop: 30,
    fontSize: 12,
    letterSpacing: 1,
  },
});
