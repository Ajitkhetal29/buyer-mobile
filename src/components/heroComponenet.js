import { View, useWindowDimensions } from 'react-native';
import {
  Host,
  HorizontalUncontainedCarousel,
  Box,
  Image,
} from '@expo/ui/jetpack-compose';
import { size, background } from '@expo/ui/jetpack-compose/modifiers';
import { useThemeStore } from '../state/theme';

const banners = [
  {
    id: 'tech',
    image: require('../../assets/images/Shopzo Tech Essentials Ad.png'),
    label: 'Tech essentials',
  },
  {
    id: 'live',
    image: require('../../assets/images/Shopzo_ Shop Smarter, Live Better.png'),
    label: 'Shop smarter, live better',
  },
];

export default function HeroComponent() {
  const { width } = useWindowDimensions();
  const colors = useThemeStore((s) => s.colors);

  const inset = 12;
  const itemWidth = Math.round(width);
  const imageWidth = itemWidth - inset * 2;
  const imageHeight = Math.round(imageWidth * 0.56);
  const itemHeight = imageHeight + inset * 2;

  return (
    <View style={{ backgroundColor: colors.bg }}>
      <Host
        matchContents={{ vertical: true }}
        style={{ width: '100%', height: itemHeight, backgroundColor: colors.bg }}
      >
        <HorizontalUncontainedCarousel
          itemWidth={itemWidth}
          itemSpacing={0}
          flingBehavior="singleAdvance"
          contentPadding={{ start: 0, top: 0, end: 0, bottom: 0 }}
        >
          {banners.map((banner) => (
            <Box
              key={banner.id}
              contentAlignment="center"
              modifiers={[size(itemWidth, itemHeight), background(colors.bg)]}
            >
              <Image
                source={banner.image}
                contentScale="crop"
                contentDescription={banner.label}
                modifiers={[size(imageWidth, imageHeight)]}
              />
            </Box>
          ))}
        </HorizontalUncontainedCarousel>
      </Host>
    </View>
  );
}
