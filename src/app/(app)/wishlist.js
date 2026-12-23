import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, Text, View } from 'react-native';
import { getWishlist, removeFromWishlist } from '@/api/wishlist';
import WishlistCard from '@/components/wishlistCard';
import ScreenHeading from '@/components/screenHeading';
import { useThemeStore } from '@/state/theme';
import { fonts } from '@/theme/typography';
import WishlistShimmer from '@/components/shimmer-comonenets/wishlist';

export default function Wishlist() {
    const colors = useThemeStore((state) => state.colors);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [removing, setRemoving] = useState(null);
    const [error, setError] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    const load = useCallback(async () => {
        const response = await getWishlist();
        if (!response.success) {
            setError(response.message || 'Could not load wishlist');
            return [];
        }
        setError('');
        return (response.items || []).filter((item) => item.product && typeof item.product === 'object');
    }, []);

    useEffect(() => {
        let active = true;
        setLoading(true);
        load()
            .then((next) => { if (active) setItems(next); })
            .catch(() => { if (active) setError('Could not load wishlist'); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [load]);

    const onRefresh = async () => {
        setRefreshing(true);
        try {
            setItems(await load());
        } catch {
            setError('Could not load wishlist');
        } finally {
            setRefreshing(false);
        }
    };

    const onRemove = async (productId) => {
        setRemoving(productId);
        try {
            const result = await removeFromWishlist({ productId });
            if (result.success) {
                setItems((current) => current.filter((item) => String(item.product?._id) !== String(productId)));
                setError('');
            } else {
                setError(result.message || 'Could not remove');
            }
        } catch {
            setError('Could not remove');
        } finally {
            setRemoving(null);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
            {loading ? (
                <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
                    <ScreenHeading title="Wishlist" />
                    {Array.from({ length: 5 }, (_, index) => (
                        <WishlistShimmer key={index} />
                    ))}
                </View>
            ) : (
                <FlatList
                    data={items}
                    keyExtractor={(item) => String(item.product._id)}
                    contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    ListHeaderComponent={<ScreenHeading title="Wishlist" />}
                    ListEmptyComponent={<Text style={{ marginTop: 32, textAlign: 'center', fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted }}>{error || 'Your wishlist is empty'}</Text>}
                    renderItem={({ item }) => (
                        <WishlistCard
                            product={item.product}
                            removing={removing === item.product._id}
                            onRemove={() => onRemove(item.product._id)}
                        />
                    )}
                />
            )}
        </View>
    );
}
