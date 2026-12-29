import { useMemo, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import SearchBar from "./searchBar";
import { useThemeStore } from "../state/theme";
import { fonts } from "../theme/typography";

export default function FilterDrawer() {
  let [filterOptions, setFilterOptions] = useState([
    {
      title: "Sort",
      items: [
        "Newest First",
        "Oldest First",
        "Price: Low to High",
        "Price: High to Low",
        "Rating: High to Low",
        "Rating: Low to High",
      ],
      multiple: false,
    },
    {
      title: "Price",
      items: [
        "Price: Under 299",
        "Price: Under 500",
        "Price: Under 1000",
        "Price: Above 1000",
        "Price: Above 4500",
      ],
      multiple: false,
    },
    {
      title: "Brand",
      items: [
        "Brand 1",
        "Brand 2",
        "Brand 3",
        "Brand 4",
        "Brand 5",
        "Brand 6",
        "Brand 7",
        "Brand 8",
        "Brand 9",
        "Brand 10",
      ],
      multiple: true,
    },
  ]);
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [filterTitle, setFilterTitle] = useState("Sort");
  const [selectedFilters, setSelectedFilters] = useState({});

  const current = filterOptions.find((item) => item.title === filterTitle);
  const selected = selectedFilters[filterTitle] || [];

  const toggle = (item) => {
    const isOn = selected.includes(item);
    const next = current.multiple
      ? isOn
        ? selected.filter((v) => v !== item)
        : [...selected, item]
      : isOn
        ? []
        : [item];
    setSelectedFilters({ ...selectedFilters, [filterTitle]: next });
  };

  const iconFor = (isOn) => {
    if (current.multiple) return isOn ? "checkbox" : "square-outline";
    return isOn ? "radio-button-on" : "radio-button-off";
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Filter and Sort</Text>
      <SearchBar placeholder="Search filters" />

      <View style={styles.body}>
        {/* left side section - 30% width */}
        <View style={styles.left}>
          <FlatList
            data={filterOptions}
            keyExtractor={(item) => item.title}
            extraData={filterTitle}
            renderItem={({ item }) => {
              const active = item.title === filterTitle;
              return (
                <Pressable
                  onPress={() => setFilterTitle(item.title)}
                  style={[styles.tab, active && styles.tabActive]}
                >
                  <Text
                    style={[styles.tabText, active && styles.tabTextActive]}
                  >
                    {item.title}
                  </Text>
                </Pressable>
              );
            }}
          />
        </View>

        {/* right side section - 70% width */}
        <View style={styles.right}>
          <FlatList
            data={current.items}
            keyExtractor={(item) => item}
            extraData={selected}
            renderItem={({ item }) => {
              const isOn = selected.includes(item);
              return (
                <Pressable onPress={() => toggle(item)} style={styles.option}>
                  <Ionicons
                    name={iconFor(isOn)}
                    size={20}
                    color={isOn ? colors.primary : colors.textMuted}
                  />
                  <Text style={styles.optionText}>{item}</Text>
                </Pressable>
              );
            }}
          />
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable style={styles.apply}>
          <Text style={styles.applyText}>Apply</Text>
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    closeButton: {
      padding: 16,
      alignItems: "flex-end",
    },
    heading: {
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 8,
      fontFamily: fonts.semiBold,
      fontSize: 18,
      color: colors.text,
    },
    body: {
      flex: 1,
      flexDirection: "row",
      marginTop: 12,
      borderTopWidth: 1,
      borderColor: colors.borderSoft,
    },
    left: { width: "30%", backgroundColor: colors.bgMuted },
    right: { flex: 1 },
    tab: {
      paddingVertical: 16,
      paddingHorizontal: 12,
      borderRightWidth: 3,
      borderRightColor: "transparent",
    },
    tabActive: { backgroundColor: colors.bg, borderRightColor: colors.primary },
    tabText: {
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.textMuted,
    },
    tabTextActive: { fontFamily: fonts.semiBold, color: colors.text },
    option: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderSoft,
    },
    optionText: {
      flex: 1,
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.text,
    },
    footer: {
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: colors.borderSoft,
    },
    apply: {
      height: 48,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
    },
    applyText: {
      fontFamily: fonts.semiBold,
      fontSize: 15,
      color: colors.primaryText,
    },
  });
}
