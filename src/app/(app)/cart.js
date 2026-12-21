import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getCart, removeFromCart } from '@/api/cart';
import { useThemeStore } from '@/state/theme';
import { fonts } from '@/theme/typography';

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

export default function Cart() {
  const colors = useThemeStore((state) => state.colors);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);
  const [error, setError] = useState('');

  const loadCart = useCallback(async () => {
    setLoading(true);
    const result = await getCart();
    if (result.success) setItems(result.items || []);
    else setError(result.message || 'Could not load cart');
    setLoading(false);
  }, []);

  useEffect(() => { loadCart(); }, [loadCart]);

  const removeItem = async (item) => {
    const variantId = item.variant?._id;
    if (!variantId) return;
    setRemoving(variantId);
    const result = await removeFromCart({ variantId });
    if (result.success) setItems((current) => current.filter((entry) => entry.variant?._id !== variantId));
    else setError(result.message || 'Could not remove item');
    setRemoving(null);
  };

  const total = items.reduce((sum, item) => sum + Number(item.variant?.price || 0) * Number(item.quantity || 1), 0);

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <Text style={[styles.title, { color: colors.text }]}>Cart</Text>
      {loading ? <ActivityIndicator color={colors.primary} style={styles.center} /> : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.variant?._id || item._id)}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={[styles.empty, { color: colors.textMuted }]}>{error || 'Your bag is empty'}</Text>}
          ListFooterComponent={items.length ? (
            <View style={[styles.total, { borderTopColor: colors.borderSoft }]}>
              <Text style={[styles.totalLabel, { color: colors.text }]}>Subtotal</Text>
              <Text style={[styles.totalValue, { color: colors.text }]}>{money(total)}</Text>
            </View>
          ) : null}
          renderItem={({ item }) => {
            const product = item.variant?.product || {};
            const image = item.variant?.images?.[0]?.url || product.images?.[0]?.url;
            const meta = [item.variant?.color, item.variant?.size].filter(Boolean).join(' · ');
            return (
              <View style={[styles.row, { borderColor: colors.borderSoft, backgroundColor: colors.surface }]}>
                {image ? <Image source={{ uri: image }} style={styles.image} /> : <View style={[styles.image, { backgroundColor: colors.bgMuted }]} />}
                <View style={styles.details}>
                  <Text numberOfLines={2} style={[styles.name, { color: colors.text }]}>{product.name || 'Product'}</Text>
                  {!!meta && <Text style={[styles.meta, { color: colors.textMuted }]}>{meta}</Text>}
                  <Text style={[styles.meta, { color: colors.textMuted }]}>Qty {item.quantity || 1}</Text>
                  <Text style={[styles.price, { color: colors.text }]}>{money(item.variant?.price)}</Text>
                </View>
                <Pressable disabled={removing === item.variant?._id} onPress={() => removeItem(item)} hitSlop={8}>
                  <Text style={[styles.remove, { color: colors.error }]}>{removing === item.variant?._id ? '...' : 'Remove'}</Text>
                </Pressable>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16, paddingTop: 8 },
  title: { fontFamily: fonts.bold, fontSize: 18, letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 14 },
  list: { paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, padding: 12, marginBottom: 12 },
  image: { width: 76, height: 88 },
  details: { flex: 1, marginHorizontal: 14 },
  name: { fontFamily: fonts.semiBold, fontSize: 13, letterSpacing: 0.4, textTransform: 'uppercase' },
  meta: { marginTop: 4, fontFamily: fonts.regular, fontSize: 12 },
  price: { marginTop: 6, fontFamily: fonts.bold, fontSize: 14 },
  remove: { fontFamily: fonts.medium, fontSize: 12, letterSpacing: 0.4, textTransform: 'uppercase' },
  total: { marginTop: 4, paddingVertical: 16, borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontFamily: fonts.semiBold, fontSize: 13, letterSpacing: 0.6, textTransform: 'uppercase' },
  totalValue: { fontFamily: fonts.bold, fontSize: 16 },
  empty: { marginTop: 48, textAlign: 'center', fontFamily: fonts.regular, fontSize: 14 },
  center: { marginTop: 48 },
});
