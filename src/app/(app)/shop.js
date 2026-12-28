import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useMemo } from 'react';
import { useThemeStore } from '@/state/theme';
import { fonts } from '@/theme/typography';
import SearchBarComponent from '@/components/searchBar';

export default function Shop() {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.container}>
     {/* search bar */}
     <SearchBarComponent />
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },

    // 
  
  });
}

