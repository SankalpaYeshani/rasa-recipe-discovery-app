
import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Animated,
    Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { AuthStackParamList } from "../../../navigation/types";

type Props = NativeStackScreenProps<AuthStackParamList, "Splash">;

export default function SplashScreen({ navigation }: Props) {
    const [progress] = useState(() => new Animated.Value(0));

    useEffect(() => {
        const animation = Animated.timing(progress, {
            toValue: 100,
            duration: 1800,
            useNativeDriver: false,
        });

        animation.start();

        return () => {
            animation.stop();
        };
    }, [progress]);

    const handleContinue = () => {
        navigation.replace("Login");
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Top spacing */}
            <View style={styles.topSpacer} />

            {/* Brand section */}
            <View style={styles.brandSection}>

                {/* Circular Rasa logo */}
                <View style={styles.logoOuter}>

                    {/* Yellow circular border */}
                    <View style={styles.logoBorder} />

                    {/* White inner circle */}
                    <View style={styles.logoInner}>
                        <Text style={styles.logoLetter}>R</Text>
                    </View>

                    {/* Decorative tomato badge */}
                    <View style={styles.logoBadge}>
                        <View style={styles.logoBadgeDot} />
                    </View>

                </View>

                {/* Brand name */}
                <View style={styles.brandTextContainer}>
                    <Text style={styles.brandName}>Rasa</Text>

                    <Text style={styles.tagline}>
                        DISCOVER • COOK • ENJOY
                    </Text>
                </View>

            </View>

            {/* Bottom loading section */}
            <View style={styles.footer}>

                {/* Animated progress indicator */}
                <View style={styles.loadingTrack}>
                    <Animated.View
                        style={[
                            styles.loadingProgress,
                            {
                                width: progress.interpolate({
                                    inputRange: [0, 100],
                                    outputRange: ["0%", "100%"],
                                }),
                            },
                        ]}
                    />
                </View>

                {/* Continue action */}
                <Pressable
                    onPress={handleContinue}
                    style={({ pressed }) => [
                        styles.continueButton,
                        pressed && styles.continueButtonPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Tap to continue to sign in"
                >
                    <Text style={styles.continueText}>
                        Tap to continue
                    </Text>
                </Pressable>

            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFF8EC",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
    },

    topSpacer: {
        height: 32,
    },

    // Brand section
    brandSection: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 24,
    },

    logoOuter: {
        width: 112,
        height: 112,
        borderRadius: 56,
        backgroundColor: "#F79A19",
        alignItems: "center",
        justifyContent: "center",

        elevation: 3,
        shadowColor: "#34251F",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.12,
        shadowRadius: 5,
    },

    logoBorder: {
        position: "absolute",
        width: 96,
        height: 96,
        borderRadius: 48,
        borderWidth: 2,
        borderColor: "#FFE52A",
    },

    logoInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",

        elevation: 2,
    },

    logoLetter: {
        fontSize: 38,
        fontWeight: "800",
        color: "#EF493D",
    },

    logoBadge: {
        position: "absolute",
        bottom: -4,
        right: -4,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "#EF493D",
        borderWidth: 2,
        borderColor: "#FFF8EC",
        alignItems: "center",
        justifyContent: "center",
    },

    logoBadgeDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: "#FFE52A",
    },

    // Brand name and tagline
    brandTextContainer: {
        alignItems: "center",
        gap: 8,
    },

    brandName: {
        fontSize: 32,
        lineHeight: 38,
        fontWeight: "800",
        letterSpacing: -0.6,
        color: "#EF493D",
    },

    tagline: {
        fontSize: 12,
        lineHeight: 16,
        fontWeight: "700",
        letterSpacing: 1.5,
        color: "#34251F",
    },

    // Footer
    footer: {
        width: "100%",
        alignItems: "center",
        paddingBottom: 24,
        gap: 12,
    },

    loadingTrack: {
        width: 144,
        height: 6,
        borderRadius: 999,
        backgroundColor: "#E9DED1",
        overflow: "hidden",
    },

    loadingProgress: {
        height: "100%",
        borderRadius: 999,
        backgroundColor: "#F79A19",
    },

    continueButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
    },

    continueButtonPressed: {
        opacity: 0.6,
    },

    continueText: {
        fontSize: 12,
        lineHeight: 16,
        fontWeight: "600",
        color: "#746B63",
    },
});
