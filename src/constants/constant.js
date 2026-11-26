import { Platform } from 'react-native';

const API_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:8000/api'
    : 'http://localhost:8000/api';

const GOOGLE_WEB_CLIENT_ID =
  '687943224948-ciq04kvhe8gv6930qm1oa0ituiga65tg.apps.googleusercontent.com';

const GOOGLE_IOS_CLIENT_ID =
  '687943224948-og7fd26lam5ehbqr43b2bj99rg7mn6af.apps.googleusercontent.com';

export { API_URL, GOOGLE_WEB_CLIENT_ID, GOOGLE_IOS_CLIENT_ID };
