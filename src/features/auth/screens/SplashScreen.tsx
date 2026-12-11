import { useMemo } from "react";
import {
    View,
    Text,
    StyleSheet,
    Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import ForkKnifeIcon from "../../../components/ForkKnifeIcon";
import { useAppTheme } from "../../theme/useAppTheme";
import type { AppTheme } from "../../../theme/themes";

type Props = {
    progress: Animated.Value;
};

const createStyles = (theme: AppTheme) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.colors.background,
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 20,
        },

        topSpacer: {
            height: 32,
        },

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
            backgroundColor: theme.colors.primary,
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
            borderColor: theme.colors.warning,
        },

        logoInner: {
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: theme.colors.surface,
            alignItems: "center",
            justifyContent: "center",
            elevation: 2,
        },

        logoBadge: {
            position: "absolute",
            bottom: -4,
            right: -4,
            width: 28,
            height: 28,
            borderRadius: 14,
            backgroundColor: theme.colors.accent,
            borderWidth: 2,
            borderColor: theme.colors.background,
            alignItems: "center",
            justifyContent: "center",
        },

        logoBadgeDot: {
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: theme.colors.warning,
        },

        brandTextContainer: {
            alignItems: "center",
            gap: 8,
        },

        brandName: {
            fontSize: 32,
            lineHeight: 38,
            fontWeight: "800",
            letterSpacing: -0.6,
            color: theme.colors.accent,
        },

        tagline: {
            fontSize: 12,
            lineHeight: 16,
            fontWeight: "700",
            letterSpacing: 1.5,
            color: theme.colors.text,
        },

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
            backgroundColor: theme.colors.border,
            overflow: "hidden",
        },

        loadingProgress: {
            height: "100%",
            borderRadius: 999,
            backgroundColor: theme.colors.primary,
        },

    });

export default function SplashScreen({ progress }: Props) {
    const { theme } = useAppTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style={theme.statusBar} />

            <View style={styles.topSpacer} />

            <View style={styles.brandSection}>
                <View style={styles.logoOuter}>
                    <View style={styles.logoBorder} />

                    <View style={styles.logoInner}>
                        <ForkKnifeIcon
                            size={34}
                            color={theme.colors.accent}
                        />
                    </View>

                    <View style={styles.logoBadge}>
                        <View style={styles.logoBadgeDot} />
                    </View>
                </View>

                <View style={styles.brandTextContainer}>
                    <Text style={styles.brandName}>Rasa</Text>

                    <Text style={styles.tagline}>
                        DISCOVER • COOK • ENJOY
                    </Text>
                </View>
            </View>

            <View style={styles.footer}>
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
            </View>
        </SafeAreaView>
    );
}