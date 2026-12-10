
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import type { ProfileStackParamList } from "./types";

import ProfileScreen from "../features/profile/screens/ProfileScreen";

const ProfileStack =
  createNativeStackNavigator<ProfileStackParamList>();

export default function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator
      screenOptions={{ headerShown: false }}
    >
      <ProfileStack.Screen
        name="ProfileMain"
        component={ProfileScreen}
      />
    </ProfileStack.Navigator>
  );
}
