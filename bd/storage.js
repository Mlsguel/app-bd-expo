import AsyncStorage from '@react-native-async-storage/async-storage';

export const fetchPersistedData = async (identifier) => {
    try {
        const result = await AsyncStorage.getItem(identifier);
        return result;
    } catch (error) {
        console.error(`[Storage Error] Falha ao recuperar: ${identifier}`, error);
        return null;
    }
};

export const persistData = async (identifier, content) => {
    try {
        const valueToStore = typeof content === 'string' ? content : JSON.stringify(content);
        await AsyncStorage.setItem(identifier, valueToStore);
    } catch (error) {
        console.error(`[Storage Error] Erro ao gravar chave: ${identifier}`, error);
    }
};