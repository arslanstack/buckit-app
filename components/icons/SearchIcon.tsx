import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

export const SearchIcon = ({ size = 18, color = 'currentColor' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
    <Circle cx="11" cy="11" r="7" />
    <Path d="m20 20-3.5-3.5" />
  </Svg>
);
