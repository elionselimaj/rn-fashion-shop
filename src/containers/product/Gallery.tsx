import { useState } from 'react';
import type { FC } from 'react';
import { ScrollView, useWindowDimensions } from 'react-native';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import styled from 'styled-components/native';
import { ZoomableImage } from './ZoomableImage';

type GalleryProps = {
  images: string[];
  title: string;
  onZoomChange: (isZoomed: boolean) => void;
};

export const Gallery: FC<GalleryProps> = ({ images, title, onZoomChange }) => {
  const { width } = useWindowDimensions();
  const [active, setActive] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  const onZoom = (zoomed: boolean) => {
    setIsZoomed(zoomed);
    onZoomChange(zoomed);
  };

  const onScrollEnd = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) =>
    setActive(Math.round(nativeEvent.contentOffset.x / width));

  return (
    <Container>
      <ScrollView
        horizontal
        pagingEnabled
        scrollEnabled={!isZoomed}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
      >
        {images.map((uri, index) => (
          <ZoomableImage
            key={uri}
            uri={uri}
            label={`${title}, photo ${index + 1} of ${images.length}`}
            size={width}
            onZoomChange={onZoom}
          />
        ))}
      </ScrollView>
      <Dots pointerEvents="none">
        {images.map((uri, index) => (
          <Dot key={uri} $isActive={index === active} />
        ))}
      </Dots>
    </Container>
  );
};

const Container = styled.View`
  background-color: ${({ theme }) => theme.colors.photo};
`;

const Dots = styled.View`
  position: absolute;
  left: 0;
  right: 0;
  bottom: ${({ theme }) => theme.spacing.md}px;
  flex-direction: row;
  justify-content: center;
  gap: 6px;
`;

const Dot = styled.View<{ $isActive: boolean }>`
  width: ${({ $isActive }) => ($isActive ? 16 : 6)}px;
  height: 6px;
  border-radius: 3px;
  background-color: ${({ theme }) => theme.colors.onPhoto};
  opacity: ${({ $isActive }) => ($isActive ? 1 : 0.25)};
`;
