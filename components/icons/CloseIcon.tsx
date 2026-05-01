import React from 'react';
import { Text } from 'react-native';
import { fonts } from '../../tokens/typography';

export const CloseIcon = ({ size = 22, color = 'currentColor' }: { size?: number; color?: string }) => (
  <Text style={{ fontSize: size, color, lineHeight: size, fontFamily: fonts.body }}>×</Text>
);
