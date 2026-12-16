import AsyncStorage from '@react-native-async-storage/async-storage';
const KEY = 'recent_searches';

export const saveRecentSearch = async (query) => {

    query = query.trim().toLowerCase();
    if (!query) return;

    try {

        const recentSearches = await AsyncStorage.getItem(KEY);
        const searches = recentSearches ? JSON.parse(recentSearches) : [];
        const updatedSearches = [query, ...searches.filter((item) => item !== query)].slice(0, 5);
        await AsyncStorage.setItem(KEY, JSON.stringify(updatedSearches));

    } catch (error) {
        console.error('Error saving recent search:', error);
        return false;
    }

}

export const getRecentSearches = async () => {
    try {
        const recentSearches = await AsyncStorage.getItem(KEY);
        const searches = recentSearches ? JSON.parse(recentSearches) : [];
        const list = Array.isArray(searches) ? searches.slice(0, 5) : [];
        if (Array.isArray(searches) && searches.length > 5) {
            await AsyncStorage.setItem(KEY, JSON.stringify(list));
        }
        return list;
    } catch (error) {
        console.error('Error getting recent searches:', error);
        return [];
    }
}


export const clearRecentSearchHistory = async () => {
    try {
        await AsyncStorage.removeItem(KEY);
    } catch (error) {
        console.error('Error clearing recent searches:', error);
        return false;
    }
}

export const removeRecentSearch = async (query) => {
    try {
        const recentSearches = await AsyncStorage.getItem(KEY);
        if (!recentSearches) return;
        const searches = JSON.parse(recentSearches);
        const index = searches.indexOf(query);
        if (index !== -1) {
            searches.splice(index, 1);
            await AsyncStorage.setItem(KEY, JSON.stringify(searches));
        }
    } catch (error) {
        console.error('Error removing recent search:', error);
        return false;
    }
}



