import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const BackIcon = ({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) => (
  <Svg width={size * 0.6} height={size} viewBox="0 0 12 20" fill="none">
    <Path d="M10 2L2 10l8 8" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
