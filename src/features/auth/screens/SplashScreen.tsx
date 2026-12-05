
import React, { useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../../navigation/types";
import { StatusBar } from "expo-status-bar";

type Props = NativeStackScreenProps<RootStackParamList, "Splash">;

export default function SplashScreen({ navigation }: Props) {

    const progress = useRef(new Animated.Value(0)).current;
    // Show the splash screen briefly, then open Login.
    useEffect(() => {
        const animation = Animated.timing(progress, {
            toValue: 90,
            duration: 1800,
            useNativeDriver: false,
        });

        animation.start(({ finished }) => {
            if (finished) {
                navigation.replace("Login");
            }
        });

        return () => {
            animation.stop();
        };
    }, [navigation, progress]);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            <View style={styles.brandSection}>

                {/* Rasa logo mark */}
                <View style={styles.logoOuter}>
                    <View style={styles.logoTerracotta} />
                    <View style={styles.logoInner} />
                    <View style={styles.logoCenter} />
                </View>

                {/* App name */}
                <Text style={styles.brandName}>Rasa.</Text>

                {/* Tagline */}
                <Text style={styles.tagline}>
                    DISCOVER  ·  COOK  ·  ENJOY
                </Text>

            </View>

            {/* Loading indicator */}
            <View style={styles.loadingTrack}>
                <Animated.View
                    style={[
                        styles.loadingProgress,
                        { width: progress },
                    ]}
                />
            </View>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F3EB",
        alignItems: "center",
        justifyContent: "space-between",
    },

    brandSection: {
        alignItems: "center",
        marginTop: 110,
    },

    logoOuter: {
        width: 158,
        height: 158,
        borderRadius: 79,
        backgroundColor: "#EFE4D5",
        alignItems: "center",
        justifyContent: "center",
    },

    logoTerracotta: {
        position: "absolute",
        width: 98,
        height: 98,
        borderRadius: 49,
        backgroundColor: "#D96A42",
    },

    logoInner: {
        position: "absolute",
        width: 68,
        height: 68,
        borderRadius: 34,
        backgroundColor: "#F7F3EB",
    },

    logoCenter: {
        position: "absolute",
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#E9A23B",
    },

    brandName: {
        marginTop: 36,
        fontSize: 46,
        fontWeight: "bold",
        color: "#D96A42",
    },

    tagline: {
        marginTop: 10,
        fontSize: 11,
        fontWeight: "600",
        letterSpacing: 1,
        color: "#746F66",
    },

    loadingTrack: {
        width: 90,
        height: 4,
        borderRadius: 2,
        backgroundColor: "#E5DED2",
        marginBottom: 64,
        overflow: "hidden",
    },

    loadingProgress: {
        height: 4,
        borderRadius: 2,
        backgroundColor: "#D96A42",
    },
});
