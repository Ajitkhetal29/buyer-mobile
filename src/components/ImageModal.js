import { View, Text, StyleSheet, Modal, Image, Pressable, FlatList, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { useThemeStore } from '../state/theme';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';


export default function ImageModal({ isVisible, onClose, images = [] }) {
    const colors = useThemeStore((s) => s.colors);
    const insets = useSafeAreaInsets();
    const { width, height } = useWindowDimensions();
    const [currentIndex, setCurrentIndex] = useState(0);

    const scale = useSharedValue(1);
    const savedScale = useSharedValue(1);
    const pinchGesture = Gesture.Pinch()
        .onUpdate((e) => {
            // Multiply the current pinch scale by the previously saved scale
            scale.value = savedScale.value * e.scale;
        })
        .onEnd(() => {
            // Optional: Snap back to original size if zoomed out too far
            if (scale.value < 1) {
                scale.value = withTiming(1);
                savedScale.value = 1;
            } else {
                // Save the zoom level so the next pinch starts from here
                savedScale.value = scale.value;
            }
        });

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    useEffect(() => {
        if (isVisible) {
            scale.value = 1;
            savedScale.value = 1;
        }
    }, [isVisible, scale, savedScale]);




    return (
        <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onClose}>
            <GestureHandlerRootView style={styles.container}>
                <SafeAreaProvider>
                    <View style={styles.container}>
                        <FlatList
                            data={images}
                            horizontal
                            pagingEnabled
                            bounces={false}
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item, index) => String(item._id || item.url || index)}
                            renderItem={({ item }) => {
                                return (
                                    <GestureDetector gesture={pinchGesture}>
                                        <Animated.View style={[styles.imageContainer, { width, height }]}>
                                            <Animated.Image
                                                source={{ uri: item.url }}
                                                style={[styles.image, { width, height }, animatedStyle]}
                                                resizeMode="contain"
                                            />
                                        </Animated.View>
                                    </GestureDetector>
                                );
                            }}
                        />

                        <Pressable
                            onPress={onClose}
                            style={[
                                styles.closeButton,
                                {
                                    top: insets.top + 10,
                                    backgroundColor: colors.primary,
                                    borderColor: colors.primary,
                                },
                            ]}
                            hitSlop={12}
                            accessibilityLabel="Close image"
                        >
                            <Ionicons name="close" size={20} color={colors.primaryText} />
                        </Pressable>
                    </View>
                </SafeAreaProvider>
            </GestureHandlerRootView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        width: '100%',
        height: '100%',
    },
    closeButton: {
        position: 'absolute',
        right: 16,
        zIndex: 1000,
        elevation: 8,
        width: 38,
        height: 38,
        borderRadius: 19,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    imageContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
})
