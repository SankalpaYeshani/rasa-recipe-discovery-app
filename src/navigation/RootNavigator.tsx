
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '../store/hooks';
import { RootStackParamList } from './types';
import LoginScreen from '../features/auth/screens/LoginScreen';
import HomeScreen from '../features/recipes/screens/HomeScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const isAuthenticated = useAppSelector(
    (state) => state.auth.isAuthenticated
  );

  return (
    <Stack.Navigator>
      {isAuthenticated ? (  //when user is logged in, show the Home screen. Otherwise, show the Login screen.
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Rasa' }}
        />
      ) : (
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      )}
    </Stack.Navigator>
  );
}
