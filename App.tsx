import React, { useState } from "react";
import { StyleSheet, View, SafeAreaView, Text, Pressable } from "react-native";
import { ThemeProvider } from "styled-components/native";
import { lightTheme, darkTheme } from "./src/Theme";
import Picker from "./src/Components/Picker";
import { TranslationProvider, useTranslation } from "./src/Hooks/useTranslation";

function AppContent() {
  const [selectedValue, setSelectedValue] = useState<string | number | undefined>(undefined);
  const { switchLanguage, language, translate } = useTranslation();
  const [isDark, setIsDark] = useState(false);

  const items = [
    { label: "Option 1", value: "1" },
    { label: "Option 2", value: "2" },
    { label: "Option 3", value: "3" },
    { label: "Option 4", value: "4" },
  ];

  return (
    <ThemeProvider theme={isDark ? darkTheme : lightTheme}>
      <SafeAreaView style={[styles.container, isDark && { backgroundColor: "#121212" }]}>
        <View style={styles.content}>
          <Text style={[styles.title, isDark && { color: "#fff" }]}>Custom Picker Demo</Text>

          <View style={styles.controls}>
            <Pressable 
              style={[styles.button, language === 'ar' && styles.activeButton]} 
              onPress={() => switchLanguage(language === 'ar' ? 'en' : 'ar')}
            >
              <Text style={styles.buttonText}>
                {language === 'ar' ? 'Switch to English' : 'Switch to Arabic'}
              </Text>
            </Pressable>

            <Pressable 
              style={[styles.button, isDark && styles.activeButton]} 
              onPress={() => setIsDark(!isDark)}
            >
              <Text style={styles.buttonText}>
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </Text>
            </Pressable>
          </View>

          <Picker
            value={selectedValue}
            items={items}
            onValueChange={val => setSelectedValue(val)}
            placeholder={{ label: translate("Select an option"), value: "" }}
            marginVertical={20}
            borderRadius={100}
            borderColor="#7979794f"
            darkMode={isDark}
          />

          <View style={[styles.result, isDark && { backgroundColor: "#1E1E1E" }]}>
            <Text style={[styles.resultText, isDark && { color: "#AAA" }]}>
              Selected Value: {selectedValue || "None"}
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <TranslationProvider>
      <AppContent />
    </TranslationProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ebebebff",
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
    color: "#1A1A1A",
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 20,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  activeButton: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  result: {
    marginTop: 40,
    padding: 20,
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    alignItems: "center",
  },
  resultText: {
    fontSize: 16,
    color: "#666",
  },
});
