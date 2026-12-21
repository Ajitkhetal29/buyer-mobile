import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { getWishlist, removeFromWishlist } from '@/api/wishlist';
import WishlistCard from '@/components/wishlistCard';
import ScreenHeading from '@/components/screenHeading';
import { useThemeStore } from '@/state/theme';
import { fonts } from '@/theme/typography';

export default function Wishlist() {
    const colors = useThemeStore((state) => state.colors);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [removing, setRemoving] = useState(null);
    const [error, setError] = useState('');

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
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [load]);

    const onRemove = async (productId) => {
        setRemoving(productId);
        const result = await removeFromWishlist({ productId });
        if (result.success) setItems((current) => current.filter((item) => String(item.product?._id) !== String(productId)));
        else setError(result.message || 'Could not remove');
        setRemoving(null);
    };

    return (
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
            {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} /> : (
                <FlatList
                    data={items}
                    keyExtractor={(item) => String(item.product._id)}
                    contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 }}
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
