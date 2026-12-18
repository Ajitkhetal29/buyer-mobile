import { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image as RNImage,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getProductDetails, getProductVariants } from '@/api/product';
import { addToCart } from '@/api/cart';
import { useThemeStore } from '../../state/theme';
import { fonts } from '../../theme/typography';

function one(value) {
    return Array.isArray(value) ? value[0] : value || '';
}

function formatPrice(value) {
    if (value == null || Number.isNaN(Number(value))) return '';
    return `₹${Number(value).toLocaleString('en-IN')}`;
}

function uniqueValues(items, key) {
    return [...new Set(items.map((item) => item?.[key]).filter(Boolean))];
}

function Stars({ rating, color }) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;

    return (
        <View style={styles.stars}>
            {Array.from({ length: 5 }, (_, index) => {
                let name = 'star-outline';
                if (index < full) name = 'star';
                else if (index === full && half) name = 'star-half';
                return <Ionicons key={index} name={name} size={14} color={color} />;
            })}
        </View>
    );
}

export default function ProductDetails() {
    const { width, height: screenHeight } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const colors = useThemeStore((s) => s.colors);
    const productId = one(useLocalSearchParams().productId);
    const minHeight = Math.round(screenHeight * 0.38);
    const maxHeight = Math.round(screenHeight * 0.68);

    const [loading, setLoading] = useState(true);
    const [product, setProduct] = useState(null);
    const [variants, setVariants] = useState([]);
    const [selectedColor, setSelectedColor] = useState('');
    const [selectedSize, setSelectedSize] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const [imageSizes, setImageSizes] = useState({});
    const [descExpanded, setDescExpanded] = useState(false);
    const [descOverflows, setDescOverflows] = useState(false);
    const [saved, setSaved] = useState(false);
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        if (!productId) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setActiveIndex(0);
        setImageSizes({});
        setDescExpanded(false);
        setDescOverflows(false);
        setSaved(false);

        Promise.all([
            getProductDetails({ productId }),
            getProductVariants({ productId }),
        ])
            .then(([productData, variantData]) => {
                const nextProduct = productData.success ? productData.product : null;
                const nextVariants = variantData.success ? variantData.variants : [];
                setProduct(nextProduct);
                setVariants(nextVariants);

                const first = nextVariants[0];
                setSelectedColor(first?.color || '');
                setSelectedSize(first?.size || '');
            })
            .finally(() => {
                setLoading(false);
            });
    }, [productId]);

    const colorOptions = useMemo(() => uniqueValues(variants, 'color'), [variants]);
    const sizeOptions = useMemo(() => uniqueValues(variants, 'size'), [variants]);

    const selectedVariant = useMemo(() => {
        return variants.find((variant) => {
            const colorOk = !colorOptions.length || variant.color === selectedColor;
            const sizeOk = !sizeOptions.length || variant.size === selectedSize;
            return colorOk && sizeOk;
        }) || null;
    }, [variants, colorOptions.length, sizeOptions.length, selectedColor, selectedSize]);

    const images = (selectedVariant?.images?.length ? selectedVariant.images : product?.images) || [];

    useEffect(() => {
        setActiveIndex(0);
        setImageSizes({});
        images.forEach((item, index) => {
            if (!item?.url) return;
            RNImage.getSize(
                item.url,
                (imgWidth, imgHeight) => {
                    setImageSizes((current) => ({
                        ...current,
                        [index]: { width: imgWidth, height: imgHeight },
                    }));
                },
                () => { }
            );
        });
    }, [selectedVariant?._id, product?._id]);

    const getNaturalHeight = (index) => {
        const size = imageSizes[index];
        if (!size?.width) return minHeight;
        return width * (size.height / size.width);
    };

    const getSlideHeight = (index) =>
        Math.round(Math.min(maxHeight, Math.max(minHeight, getNaturalHeight(index))));

    const imageHeight = getSlideHeight(activeIndex);

    const onScrollEnd = (event) => {
        const index = Math.round(event.nativeEvent.contentOffset.x / width);
        setActiveIndex(index);
    };

    const onSelectColor = (color) => {
        setSelectedColor(color);
        const sizesForColor = uniqueValues(
            variants.filter((variant) => variant.color === color),
            'size'
        );
        if (sizesForColor.length && !sizesForColor.includes(selectedSize)) {
            setSelectedSize(sizesForColor[0]);
        }
    };

    const onAddToCart = async () => {
        if (!selectedVariant?._id) {
            Alert.alert('Select options', 'Please choose a variant first.');
            return;
        }

        setAdding(true);
        const result = await addToCart({ variantId: selectedVariant._id, quantity: 1 });
        setAdding(false);

        if (result.unauthorized) {
            router.push('/auth');
            return;
        }

        Alert.alert(result.success ? 'Added to cart' : 'Could not add', result.success ? 'Item added to your cart.' : result.message);
    };

    if (loading) {
        return (
            <View style={[styles.center, { backgroundColor: colors.bg }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (!product) {
        return (
            <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top + 12 }]}>
                <Pressable style={styles.backAlone} onPress={() => router.back()} hitSlop={10}>
                    <Ionicons name="arrow-back" size={22} color={colors.text} />
                </Pressable>
                <Text style={[styles.empty, { color: colors.textMuted }]}>Product not found</Text>
            </View>
        );
    }

    const price = formatPrice(selectedVariant?.price ?? product.price);
    const rating = Number(product.rating) || 0;
    const reviewCount = Number(product.reviewCount) || 0;
    const description = product.description || '';

    return (
        <View style={[styles.container, { backgroundColor: colors.bg }]}>
            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={[styles.carousel, { height: imageHeight, backgroundColor: colors.bgMuted }]}>
                    {images.length ? (
                        <FlatList
                            key={String(selectedVariant?._id || product._id)}
                            data={images}
                            horizontal
                            pagingEnabled
                            bounces={false}
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item, index) => String(item._id || item.url || index)}
                            getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
                            onMomentumScrollEnd={onScrollEnd}
                            renderItem={({ item, index }) => {
                                const naturalHeight = getNaturalHeight(index);
                                return (
                                    <Image
                                        source={{ uri: item.url }}
                                        style={{ width, height: imageHeight }}
                                        contentFit={naturalHeight > maxHeight ? 'contain' : 'cover'}
                                    />
                                );
                            }}
                        />
                    ) : (
                        <View style={styles.fallback}>
                            <Ionicons name="image-outline" size={36} color={colors.textMuted} />
                        </View>
                    )}

                    <Pressable
                        style={[styles.iconBtn, styles.back, { top: insets.top + 10, backgroundColor: colors.surface, borderColor: colors.borderSoft }]}
                        onPress={() => router.back()}
                        hitSlop={10}
                        accessibilityLabel="Go back"
                    >
                        <Ionicons name="arrow-back" size={20} color={colors.text} />
                    </Pressable>

                    <Pressable
                        style={[styles.iconBtn, styles.heart, { top: insets.top + 10, backgroundColor: colors.surface, borderColor: colors.borderSoft }]}
                        onPress={() => setSaved((current) => !current)}
                        hitSlop={10}
                        accessibilityLabel={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                        <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? colors.error : colors.text} />
                    </Pressable>

                    {images.length > 1 && (
                        <View style={styles.dots}>
                            {images.map((item, index) => (
                                <View
                                    key={String(item._id || index)}
                                    style={[
                                        styles.dot,
                                        { backgroundColor: index === activeIndex ? colors.primary : colors.borderMuted },
                                        index === activeIndex && styles.dotActive,
                                    ]}
                                />
                            ))}
                        </View>
                    )}
                </View>

                <View style={styles.productDetails}>
                    {!!product.vendor?.name && (
                        <View style={styles.brandRow}>
                            <Ionicons name="storefront-outline" size={14} color={colors.textMuted} />
                            <Text style={[styles.productBrand, { color: colors.textMuted }]}>{product.vendor.name}</Text>
                        </View>
                    )}

                    <Text style={[styles.productName, { color: colors.text }]}>{product.name}</Text>

                    <View style={styles.ratingRow}>
                        <Stars rating={rating} color={colors.text} />
                        <Text style={[styles.ratingText, { color: colors.textMuted }]}>
                            {rating.toFixed(1)} ({reviewCount})
                        </Text>
                    </View>

                    {!!price && <Text style={[styles.productPrice, { color: colors.text }]}>{price}</Text>}

                    {!!colorOptions.length && (
                        <View style={styles.optionBlock}>
                            <Text style={[styles.optionLabel, { color: colors.text }]}>Color</Text>
                            <View style={styles.chipRow}>
                                {colorOptions.map((color) => {
                                    const active = color === selectedColor;
                                    return (
                                        <Pressable
                                            key={color}
                                            onPress={() => onSelectColor(color)}
                                            style={[
                                                styles.chip,
                                                { borderColor: active ? colors.primary : colors.borderMuted, backgroundColor: active ? colors.primary : colors.surface },
                                            ]}
                                        >
                                            <Text style={[styles.chipText, { color: active ? colors.primaryText : colors.text }]}>{color}</Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </View>
                    )}

                    {!!sizeOptions.length && (
                        <View style={styles.optionBlock}>
                            <Text style={[styles.optionLabel, { color: colors.text }]}>Size</Text>
                            <View style={styles.chipRow}>
                                {sizeOptions.map((size) => {
                                    const available = variants.some((variant) =>
                                        variant.size === size && (!selectedColor || !colorOptions.length || variant.color === selectedColor)
                                    );
                                    const active = size === selectedSize;
                                    return (
                                        <Pressable
                                            key={size}
                                            disabled={!available}
                                            onPress={() => setSelectedSize(size)}
                                            style={[
                                                styles.chip,
                                                {
                                                    borderColor: active ? colors.primary : colors.borderMuted,
                                                    backgroundColor: active ? colors.primary : colors.surface,
                                                    opacity: available ? 1 : 0.35,
                                                },
                                            ]}
                                        >
                                            <Text style={[styles.chipText, { color: active ? colors.primaryText : colors.text }]}>{size}</Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </View>
                    )}

                    {!!description && (
                        <View style={styles.descBlock}>
                            <Text
                                style={[styles.productDescription, styles.descMeasure, { color: colors.textMuted }]}
                                onTextLayout={(event) => {
                                    setDescOverflows(event.nativeEvent.lines.length > 4);
                                }}
                            >
                                {description}
                            </Text>
                            <Text
                                style={[styles.productDescription, { color: colors.textMuted }]}
                                numberOfLines={descExpanded ? undefined : 4}
                            >
                                {description}
                            </Text>
                            {descOverflows && (
                                <Pressable onPress={() => setDescExpanded((current) => !current)} hitSlop={8} style={styles.readMore}>
                                    <Text style={[styles.readMoreText, { color: colors.text }]}>
                                        {descExpanded ? 'Read less' : 'Read more'}
                                    </Text>
                                    <Ionicons
                                        name={descExpanded ? 'chevron-up' : 'chevron-down'}
                                        size={14}
                                        color={colors.text}
                                    />
                                </Pressable>
                            )}
                        </View>
                    )}

                    <Pressable
                        style={[styles.cartBtn, { backgroundColor: colors.primary, opacity: adding || !selectedVariant ? 0.6 : 1 }]}
                        onPress={onAddToCart}
                        disabled={adding || !selectedVariant}
                    >
                        <Ionicons name="bag-outline" size={18} color={colors.primaryText} />
                        <Text style={[styles.cartBtnText, { color: colors.primaryText }]}>
                            {adding ? 'Adding...' : 'Add to cart'}
                        </Text>
                    </Pressable>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { paddingBottom: 32 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    carousel: { width: '100%' },
    fallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    iconBtn: {
        position: 'absolute',
        width: 38,
        height: 38,
        borderRadius: 19,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    back: { left: 16 },
    heart: { right: 16 },
    backAlone: { marginLeft: 16, marginBottom: 16 },
    dots: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 14,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 6,
    },
    dot: { width: 6, height: 6, borderRadius: 3 },
    dotActive: { width: 16 },
    empty: { paddingHorizontal: 16, fontFamily: fonts.regular, fontSize: 14 },
    productDetails: { paddingHorizontal: 16, paddingTop: 18 },
    brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
    productBrand: { fontFamily: fonts.medium, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase' },
    productName: { fontFamily: fonts.bold, fontSize: 22, letterSpacing: 0.4, textTransform: 'uppercase' },
    ratingRow: { marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
    stars: { flexDirection: 'row', gap: 2 },
    ratingText: { fontFamily: fonts.regular, fontSize: 12 },
    productPrice: { marginTop: 12, fontFamily: fonts.bold, fontSize: 22 },
    optionBlock: { marginTop: 20 },
    optionLabel: { fontFamily: fonts.semiBold, fontSize: 13, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 10 },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { minHeight: 36, paddingHorizontal: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    chipText: { fontFamily: fonts.medium, fontSize: 13 },
    descBlock: { marginTop: 20 },
    descMeasure: { position: 'absolute', left: 0, right: 0, opacity: 0 },
    productDescription: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
    readMore: { marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
    readMoreText: { fontFamily: fonts.semiBold, fontSize: 13, letterSpacing: 0.3 },
    cartBtn: {
        marginTop: 24,
        minHeight: 50,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    cartBtnText: { fontFamily: fonts.bold, fontSize: 14, letterSpacing: 0.4, textTransform: 'uppercase' },
});
