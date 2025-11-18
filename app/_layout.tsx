
import { useFonts } from "expo-font";
import { SplashScreen, Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync();

const MainLayout = () => {
  const navigation = useRouter();
  
  useEffect(() => {
    navigation.navigate('/(main)/mainMenuScreen');
  },[])
  
  return <Stack screenOptions={{ headerShown: false }} />;
};

function _layout() {
  const [loaded, error] = useFonts({
    "LuckiestGuy-Regular": require("../src/assets/fonts/LuckiestGuy-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded) {
    return null;
  }
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
          <MainLayout />
    </GestureHandlerRootView>
  );
}

export default _layout;
