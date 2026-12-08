/**
 * Shopzo theme — Monochrome (black / white)
 * Light: white canvas, black type & CTAs
 * Dark: black canvas, white type & CTAs
 */

export const light = {
  bg: '#FFFFFF',
  bgMuted: '#F5F5F5',
  surface: '#FFFFFF',
  border: '#111111',
  borderMuted: '#CFCFCF',
  borderSoft: '#E5E5E5',
  text: '#111111',
  textMuted: '#6B6B6B',
  primary: '#111111',
  primaryText: '#FFFFFF',
  error: '#D92D20',
  radius: 0,
  shadow: '#111111',
};

export const dark = {
  bg: '#000000',
  bgMuted: '#141414',
  surface: '#0A0A0A',
  border: '#FFFFFF',
  borderMuted: '#3A3A3A',
  borderSoft: '#2A2A2A',
  text: '#FFFFFF',
  textMuted: '#A0A0A0',
  primary: '#FFFFFF',
  primaryText: '#000000',
  error: '#FF5A5A',
  radius: 0,
  shadow: '#000000',
};

export function getColors(mode) {
  return mode === 'dark' ? dark : light;
}

/** Default light export for any leftover static imports */
const colors = light;
export default colors;
