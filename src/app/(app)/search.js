import { useCallback, useEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useThemeStore } from '../../state/theme';
import { fonts } from '../../theme/typography';
import { clearRecentSearchHistory, getRecentSearches, removeRecentSearch, saveRecentSearch } from '../../state/other';

const suggestions = ['New arrivals', 'T-shirts', 'Bags'];
const trendingSearches = ['Linen shirts', 'Minimal sneakers', 'Crossbody bags'];

export default function Search() {
  const colors = useThemeStore((state) => state.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const typedQuery = searchQuery.trim();
  const matchingSuggestions = suggestions.filter((item) =>
    item.toLowerCase().includes(typedQuery.toLowerCase()),
  );
  const suggestionRows = matchingSuggestions.length ? matchingSuggestions : [typedQuery];

  const loadRecentSearches = useCallback(async () => {
    setRecentSearches(await getRecentSearches());
  }, []);

  useEffect(() => {
    loadRecentSearches();
  }, [loadRecentSearches]);

  const chooseSearch = (query) => {
    setSearchQuery(query);
    saveRecentSearch(query).then(loadRecentSearches);
    Keyboard.dismiss();
  };

  const submitSearch = () => {
    if (searchQuery.trim()) saveRecentSearch(searchQuery).then(loadRecentSearches);
    Keyboard.dismiss();
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back" size={23} color={colors.text} />
        </Pressable>
        <View style={styles.inputWrap}>
          <Ionicons name="search-outline" size={19} color={colors.textMuted} />
          <TextInput
            autoFocus
            style={styles.input}
            placeholder="Search products"
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            onSubmitEditing={submitSearch}
            accessibilityLabel="Search products"
          />
          {!!searchQuery && (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearchQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={19} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {typedQuery ? (
          <>
            <Section title="Suggestions" styles={styles}>
              {suggestionRows.map((item) => (
                <Pressable key={item} style={styles.resultRow} onPress={() => chooseSearch(item)}>
                  <Ionicons name="search-outline" size={18} color={colors.textMuted} />
                  <Text style={styles.rowText}>{matchingSuggestions.length ? item : `Search for “${item}”`}</Text>
                  <Ionicons name="arrow-up-outline" size={17} color={colors.textMuted} />
                </Pressable>
              ))}
            </Section>
            <Section title="Matching products" styles={styles}>
              <View style={styles.emptyState}>
                <Ionicons name="pricetag-outline" size={22} color={colors.textMuted} />
                <Text style={styles.emptyText}>Matching products will appear here</Text>
              </View>
            </Section>
          </>
        ) : (
          <>
            {recentSearches.length > 0 && (
              <Section title="Recent searches" action="Clear" onAction={async () => { await clearRecentSearchHistory(); setRecentSearches([]); }} styles={styles}>
                {recentSearches.map((item) => (
                  <Pressable key={item} style={styles.resultRow} onPress={() => chooseSearch(item)}>
                    <Ionicons name="time-outline" size={19} color={colors.textMuted} />
                    <Text style={styles.rowText}>{item}</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${item}`}
                      hitSlop={8}
                      onPress={async () => {
                        await removeRecentSearch(item);
                        setRecentSearches((current) => current.filter((search) => search !== item));
                      }}
                    >
                      <Ionicons name="close" size={18} color={colors.textMuted} />
                    </Pressable>
                  </Pressable>
                ))}
              </Section>
            )}
            <Section title="Popular searches" styles={styles}>
              <View style={styles.chips}>
                {suggestions.map((item) => <Chip key={item} label={item} onPress={() => chooseSearch(item)} styles={styles} />)}
              </View>
            </Section>
            <Section title="Trending now" styles={styles}>
              <View style={styles.chips}>
                {trendingSearches.map((item) => <Chip key={item} label={item} onPress={() => chooseSearch(item)} styles={styles} />)}
              </View>
            </Section>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Section({ title, action, onAction, styles, children }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {action ? <Pressable onPress={onAction}><Text style={styles.actionText}>{action}</Text></Pressable> : null}
      </View>
      {children}
    </View>
  );
}

function Chip({ label, onPress, styles }) {
  return <Pressable onPress={onPress} style={styles.chip}><Text style={styles.chipText}>{label}</Text></Pressable>;
}

function createStyles(colors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 12 },
    inputWrap: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderMuted },
    input: { flex: 1, paddingVertical: 0, color: colors.text, fontFamily: fonts.regular, fontSize: 15 },
    content: { paddingHorizontal: 16, paddingBottom: 28 },
    section: { marginTop: 24 },
    sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    sectionTitle: { color: colors.text, fontFamily: fonts.bold, fontSize: 16, letterSpacing: 1.1, textTransform: 'uppercase' },
    actionText: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 13 },
    resultRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
    rowText: { flex: 1, color: colors.text, fontFamily: fonts.regular, fontSize: 15 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
    chip: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 13, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderMuted },
    chipText: { color: colors.text, fontFamily: fonts.medium, fontSize: 13, letterSpacing: 0.2 },
    emptyState: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: colors.bgMuted },
    emptyText: { flex: 1, color: colors.textMuted, fontFamily: fonts.regular, fontSize: 14 },
  });
}
