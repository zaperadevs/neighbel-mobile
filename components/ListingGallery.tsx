import { useState } from 'react';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type ListingGalleryProps = {
  images: string[];
  address: string;
  showSoldBadge?: boolean;
};

export function ListingGallery({ images, address, showSoldBadge = false }: ListingGalleryProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [currentIndex, setCurrentIndex] = useState(0);

  if (images.length === 0) return null;

  const goToPrevious = () => setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  const goToNext = () => setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.main}>
        <Image
          source={{ uri: images[currentIndex] }}
          style={styles.mainImg}
          contentFit="cover"
          accessibilityLabel={`${address} photo ${currentIndex + 1}`}
        />
        {showSoldBadge ? (
          <View style={styles.soldAbs}>
            <Badge variant="secondary">Sold</Badge>
          </View>
        ) : null}
        {images.length > 1 ? (
          <>
            <View style={styles.arrowLeft}>
              <Button variant="ghost" size="icon" onPress={goToPrevious}>
                <Ionicons name="chevron-back" size={22} color={palette.text} />
              </Button>
            </View>
            <View style={styles.arrowRight}>
              <Button variant="ghost" size="icon" onPress={goToNext}>
                <Ionicons name="chevron-forward" size={22} color={palette.text} />
              </Button>
            </View>
            <View style={[styles.counter, { backgroundColor: palette.card }]}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: palette.text }}>
                {currentIndex + 1} / {images.length}
              </Text>
            </View>
          </>
        ) : null}
      </View>
      {images.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {images.map((uri, index) => (
            <Pressable key={index} onPress={() => setCurrentIndex(index)}>
              <Image
                source={{ uri }}
                style={[
                  styles.thumb,
                  index === currentIndex
                    ? { borderColor: palette.primary, borderWidth: 2 }
                    : { opacity: 0.72 },
                ]}
                contentFit="cover"
              />
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  main: {
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    aspectRatio: 16 / 10,
    backgroundColor: '#E4DFD7',
  },
  mainImg: { width: '100%', height: '100%' },
  soldAbs: { position: 'absolute', left: 12, top: 12, zIndex: 2 },
  arrowLeft: { position: 'absolute', left: 8, top: '50%', marginTop: -22, zIndex: 2 },
  arrowRight: { position: 'absolute', right: 8, top: '50%', marginTop: -22, zIndex: 2 },
  counter: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  thumb: { width: 80, height: 64, borderRadius: 8 },
});
