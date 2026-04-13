import { useState, useEffect } from "react";
import { FlatList, StyleSheet, View, Alert } from "react-native";
import {
  Appbar,
  Button,
  List,
  PaperProvider,
  Switch,
  Text,
  MD3LightTheme as DefaultTheme,
} from "react-native-paper";
import myColors from "./assets/colors.json";
import myColorsDark from "./assets/colorsDark.json";

import { fetchPersistedData, persistData } from './bd/storage';
import { connectToDatabase } from './bd/sqlite';
import * as Location from 'expo-location';

export default function App() {
  const [isSwitchOn, setIsSwitchOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [locations, setLocations] = useState([]); 

  const [theme, setTheme] = useState({
    ...DefaultTheme,
    myOwnProperty: true,
    colors: myColors.colors,
  });

  async function loadDarkMode() {
    const savedTheme = await fetchPersistedData('@app_theme');
    if (savedTheme) {
      setIsSwitchOn(savedTheme === 'dark');
    }
  }

  async function onToggleSwitch() {
    const newValue = !isSwitchOn;
    setIsSwitchOn(newValue);
    await persistData('@app_theme', newValue ? 'dark' : 'light');
  }

  async function getLocation() {
    setIsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permissão negada", "Precisamos do GPS para salvar os pontos.");
        setIsLoading(false);
        return;
      }

      const userLocation = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = userLocation.coords;

      const db = connectToDatabase();
      await db.runAsync(
        'INSERT INTO user_positions (lat, lng) VALUES (?, ?)',
        [latitude, longitude]
      );

      await loadLocations();
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível obter a localização.");
    } finally {
      setIsLoading(false);
    }
  }

  async function loadLocations() {
    try {
      const db = connectToDatabase();
      const result = await db.getAllAsync('SELECT * FROM user_positions ORDER BY pk_id DESC');
      setLocations(result);
    } catch (error) {
      console.error("Erro ao carregar banco:", error);
    }
  }

  useEffect(() => {
    loadDarkMode();
    loadLocations();
  }, []);

  useEffect(() => {
    if (isSwitchOn) {
      setTheme({ ...theme, colors: myColorsDark.colors });
    } else {
      setTheme({ ...theme, colors: myColors.colors });
    }
  }, [isSwitchOn]);

  return (
    <PaperProvider theme={theme}>
      <Appbar.Header>
        <Appbar.Content title="My Location BASE" />
      </Appbar.Header>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <View style={styles.containerDarkMode}>
          <Text style={{ color: theme.colors.onBackground }}>Dark Mode</Text>
          <Switch value={isSwitchOn} onValueChange={onToggleSwitch} />
        </View>
        <Button
          style={styles.containerButton}
          icon="target"
          mode="contained"
          loading={isLoading}
          onPress={getLocation}
        >
          Capturar localização
        </Button>

        <FlatList
          style={styles.containerList}
          data={locations}
          keyExtractor={(item) => item.pk_id.toString()}
          renderItem={({ item }) => (
            <List.Item
              title={`Registro #${item.pk_id}`}
              description={`Lat: ${item.lat.toFixed(5)} | Long: ${item.lng.toFixed(5)}`}
              titleStyle={{ color: theme.colors.onSurface }}
              descriptionStyle={{ color: theme.colors.onSurfaceVariant }}
              left={props => <List.Icon {...props} icon="map-marker-radius" />}
            />
          )}
        />
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  containerDarkMode: {
    margin: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  containerButton: {
    marginHorizontal: 15,
    marginBottom: 10,
  },
  containerList: {
    margin: 10,
  },
});