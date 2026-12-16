import { useMemo } from 'react';
import { ScrollView } from 'react-native';
import createHomeStyles from './home.style';
import { useThemeStore } from '../../state/theme';
import HeroComponent from '../../components/heroComponenet';
import FeatureSection from '../../components/featureSection';
import CategoryLabelsSection from '../../components/categoryLabelsSection';
import SearchBarComponent from '../../components/searchBar';

export default function Home() {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createHomeStyles(colors), [colors]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
      <SearchBarComponent />
      <HeroComponent />
      <FeatureSection />
      <CategoryLabelsSection />
    </ScrollView>
  );
}
