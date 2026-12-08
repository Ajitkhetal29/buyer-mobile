import { StyleSheet } from 'react-native';
import { fonts } from '../theme/typography';

/** Splash uses dark monochrome welcome look */
export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 36,
    color: '#FFFFFF',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  subtitle: {
    fontFamily: fonts.medium,
    marginTop: 10,
    fontSize: 12,
    color: '#A0A0A0',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
