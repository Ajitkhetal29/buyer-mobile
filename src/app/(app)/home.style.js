import { StyleSheet } from 'react-native';

export default function createHomeStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    content: {
      paddingBottom: 24,
    },
  });
}
