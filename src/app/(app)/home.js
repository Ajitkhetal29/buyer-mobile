import { useCallback, useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import createHomeStyles from './home.style';
import { useThemeStore } from '../../state/theme';
import HeroComponent from '../../components/heroComponenet';
import FeatureSection from '../../components/featureSection';
import PromoBanner from '../../components/promoBanner';
import CategoryLabelsSection from '../../components/categoryLabelsSection';
import NewArrivalsSection from '../../components/newArrivalsSection';
import ShopByPriceSection from '../../components/shopByPriceSection';
import WishlistHomeSection from '../../components/wishlistHomeSection';
import SearchBarComponent from '../../components/searchBar';

export default function Home() {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createHomeStyles(colors), [colors]);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const refreshedSections = useRef(0);

  const onRefresh = () => {
    refreshedSections.current = 0;
    setRefreshing(true);
    setRefreshKey((key) => key + 1);
  };

  const onSectionRefreshed = useCallback(() => {
    refreshedSections.current += 1;
    if (refreshedSections.current === 4) setRefreshing(false);
  }, []);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <SearchBarComponent placeholder="Search products, brands and more" />
      <HeroComponent />
      <FeatureSection refreshKey={refreshKey} onRefreshComplete={onSectionRefreshed} />
      <PromoBanner />
      <CategoryLabelsSection refreshKey={refreshKey} onRefreshComplete={onSectionRefreshed} />
      <NewArrivalsSection refreshKey={refreshKey} onRefreshComplete={onSectionRefreshed} />
      <ShopByPriceSection />
      <WishlistHomeSection refreshKey={refreshKey} onRefreshComplete={onSectionRefreshed} />
    </ScrollView>
  );
}
