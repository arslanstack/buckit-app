import { useThemeStore } from '../store/useThemeStore';
import { colorLight, colorDark, altAccents } from '../tokens/color';

export const useTheme = () => {
  const { mode, accent, cardStyle, completedStyle } = useThemeStore();
  const baseTokens = mode === 'dark' ? colorDark : colorLight;
  const currentAccent = altAccents[accent];

  return {
    ...baseTokens,
    accent: currentAccent.hex,
    accentSoft: currentAccent.soft,
    isDark: mode === 'dark',
    mode,
    cardStyle,
    completedStyle,
  };
};
