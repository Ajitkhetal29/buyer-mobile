
import React, { useEffect, useRef } from 'react';
import { View, Image, FlatList, useWindowDimensions } from 'react-native';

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

  const listRef = useRef(null);

  const currentIndex = useRef(0);
  const direction = useRef(1);

  // Autoplay with reverse direction at both ends
  useEffect(() => {
    const interval = setInterval(() => {
      const lastIndex = banners.length - 1;

      let nextIndex =
        currentIndex.current + direction.current;

      if (nextIndex >= lastIndex) {
        nextIndex = lastIndex;
        direction.current = -1;
      } else if (nextIndex <= 0) {
        nextIndex = 0;
        direction.current = 1;
      }

      currentIndex.current = nextIndex;

      listRef.current?.scrollToOffset({
        offset: nextIndex * itemWidth,
        animated: true,
      });
    }, 4500);

    return () => clearInterval(interval);
  }, [itemWidth]);

  // Keep current position correct when user swipes manually
  const handleScrollEnd = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;

    const index = Math.max(
      0,
      Math.min(
        banners.length - 1,
        Math.round(offsetX / itemWidth)
      )
    );

    currentIndex.current = index;

    if (index === banners.length - 1) {
      direction.current = -1;
    } else if (index === 0) {
      direction.current = 1;
    }
  };

  // Maintain position on orientation / width changes
  useEffect(() => {
    listRef.current?.scrollToOffset({
      offset: currentIndex.current * itemWidth,
      animated: false,
    });
  }, [itemWidth]);

  return (
    <View
      style={{
        backgroundColor: colors.bg,
        height: itemHeight,
      }}
    >
      <FlatList
        ref={listRef}
        data={banners}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        initialNumToRender={banners.length}
        getItemLayout={(_, index) => ({
          length: itemWidth,
          offset: itemWidth * index,
          index,
        })}
        onMomentumScrollEnd={handleScrollEnd}
        renderItem={({ item }) => (
          <View
            style={{
              width: itemWidth,
              height: itemHeight,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.bg,
            }}
          >
            <Image
              source={item.image}
              resizeMode="cover"
              accessibilityLabel={item.label}
              style={{
                width: imageWidth,
                height: imageHeight,
              }}
            />
          </View>
        )}
      />
    </View>
  );
}
