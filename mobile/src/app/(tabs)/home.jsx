import React, { useState, useRef } from "react";
import {
  View,
  Text,
  useColorScheme,
  TouchableOpacity,
  Alert,
} from "react-native";
import MapView, { PROVIDER_GOOGLE, Marker, Circle } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { MapPin, Info } from "lucide-react-native";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";

// Sample noise data points for Chennai with location names
const noiseData = [
  {
    latitude: 13.0827,
    longitude: 80.2707,
    weight: 0.9,
    name: "T. Nagar",
    noise: 78,
  },
  {
    latitude: 13.0569,
    longitude: 80.2091,
    weight: 0.8,
    name: "Vadapalani",
    noise: 72,
  },
  {
    latitude: 13.0475,
    longitude: 80.2075,
    weight: 0.7,
    name: "Ashok Nagar",
    noise: 65,
  },
  {
    latitude: 13.0878,
    longitude: 80.2785,
    weight: 0.9,
    name: "Anna Nagar",
    noise: 75,
  },
  {
    latitude: 13.0732,
    longitude: 80.2609,
    weight: 0.6,
    name: "Egmore",
    noise: 58,
  },
  {
    latitude: 13.0544,
    longitude: 80.2881,
    weight: 0.4,
    name: "Marina Beach",
    noise: 45,
  },
  {
    latitude: 13.0067,
    longitude: 80.2206,
    weight: 0.3,
    name: "Guindy",
    noise: 42,
  },
  {
    latitude: 13.1185,
    longitude: 80.2574,
    weight: 0.5,
    name: "Royapuram",
    noise: 52,
  },
  {
    latitude: 13.0418,
    longitude: 80.2341,
    weight: 0.8,
    name: "Mount Road",
    noise: 70,
  },
  {
    latitude: 13.0632,
    longitude: 80.2772,
    weight: 0.7,
    name: "Mylapore",
    noise: 63,
  },
];

// Helper function to get color based on noise level
const getNoiseColor = (weight) => {
  if (weight >= 0.7) return "#EF4444"; // Red - High noise
  if (weight >= 0.5) return "#F59E0B"; // Yellow - Medium noise
  return "#10B981"; // Green - Safe zone
};

export default function HeatMapScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const mapRef = useRef(null);
  const [showLegend, setShowLegend] = useState(true);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  if (!fontsLoaded) {
    return null;
  }

  const focusOnChennai = () => {
    mapRef.current?.animateToRegion(
      {
        latitude: 13.0827,
        longitude: 80.2707,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      },
      1000,
    );
  };

  const showNoiseInfo = () => {
    Alert.alert(
      "Noise Levels",
      "🔴 Red: High noise pollution (>70 dB)\n🟡 Yellow: Medium noise (50-70 dB)\n🟢 Green: Safe zones (<50 dB)\n\nTap anywhere on the map to see noise levels in that area.",
      [{ text: "OK" }],
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? "#121212" : "#FFFFFF" }}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          backgroundColor: isDark ? "#121212" : "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: isDark ? "#333333" : "#F0F0F0",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontSize: 28,
            fontFamily: "Inter_600SemiBold",
            color: isDark ? "#FFFFFF" : "#000000",
          }}
        >
          Chennai Noise Map
        </Text>
        <TouchableOpacity
          onPress={showNoiseInfo}
          style={{
            padding: 8,
            borderRadius: 8,
            backgroundColor: isDark ? "#333333" : "#F0F0F0",
          }}
        >
          <Info size={20} color={isDark ? "#FFFFFF" : "#000000"} />
        </TouchableOpacity>
      </View>

      {/* Map Container */}
      <View style={{ flex: 1, position: "relative" }}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={{ flex: 1 }}
          initialRegion={{
            latitude: 13.0827,
            longitude: 80.2707,
            latitudeDelta: 0.15,
            longitudeDelta: 0.15,
          }}
          mapType="standard"
          showsUserLocation={true}
          showsMyLocationButton={false}
        >
          {noiseData.map((point, index) => (
            <React.Fragment key={index}>
              <Circle
                center={{
                  latitude: point.latitude,
                  longitude: point.longitude,
                }}
                radius={800}
                fillColor={`${getNoiseColor(point.weight)}40`}
                strokeColor={getNoiseColor(point.weight)}
                strokeWidth={2}
              />
              <Marker
                coordinate={{
                  latitude: point.latitude,
                  longitude: point.longitude,
                }}
                onPress={() => {
                  Alert.alert(
                    point.name,
                    `Noise Level: ${point.noise} dB\n${point.noise >= 70 ? "⚠️ High noise pollution" : point.noise >= 50 ? "⚡ Medium noise level" : "✅ Safe zone"}`,
                    [{ text: "OK" }],
                  );
                }}
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: getNoiseColor(point.weight),
                    borderWidth: 2,
                    borderColor: "#FFFFFF",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontSize: 10,
                      fontWeight: "bold",
                    }}
                  >
                    {point.noise}
                  </Text>
                </View>
              </Marker>
            </React.Fragment>
          ))}
        </MapView>

        {/* Legend Card */}
        {showLegend && (
          <View
            style={{
              position: "absolute",
              bottom: 20,
              left: 20,
              backgroundColor: isDark
                ? "rgba(30, 30, 30, 0.95)"
                : "rgba(255, 255, 255, 0.95)",
              borderRadius: 12,
              padding: 16,
              borderWidth: 1,
              borderColor: isDark ? "#333333" : "#E0E0E0",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
              maxWidth: 200,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_600SemiBold",
                color: isDark ? "#FFFFFF" : "#000000",
                marginBottom: 12,
              }}
            >
              Noise Levels
            </Text>

            <View style={{ gap: 8 }}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <View
                  style={{
                    width: 16,
                    height: 16,
                    backgroundColor: "#EF4444",
                    borderRadius: 8,
                  }}
                />
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_400Regular",
                    color: isDark ? "#E0E0E0" : "#4B5563",
                    flex: 1,
                  }}
                >
                  High (&gt;70 dB)
                </Text>
              </View>

              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <View
                  style={{
                    width: 16,
                    height: 16,
                    backgroundColor: "#F59E0B",
                    borderRadius: 8,
                  }}
                />
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_400Regular",
                    color: isDark ? "#E0E0E0" : "#4B5563",
                    flex: 1,
                  }}
                >
                  Medium (50-70 dB)
                </Text>
              </View>

              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <View
                  style={{
                    width: 16,
                    height: 16,
                    backgroundColor: "#10B981",
                    borderRadius: 8,
                  }}
                />
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_400Regular",
                    color: isDark ? "#E0E0E0" : "#4B5563",
                    flex: 1,
                  }}
                >
                  Safe (&lt;50 dB)
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setShowLegend(false)}
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                padding: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  color: isDark ? "#9CA3AF" : "#6B7280",
                  fontWeight: "bold",
                }}
              >
                ×
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Center on Chennai Button */}
        <TouchableOpacity
          onPress={focusOnChennai}
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            backgroundColor: "#00B86C",
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <MapPin size={16} color="#FFFFFF" />
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_500Medium",
              color: "#FFFFFF",
            }}
          >
            Chennai
          </Text>
        </TouchableOpacity>

        {/* Show Legend Button (when hidden) */}
        {!showLegend && (
          <TouchableOpacity
            onPress={() => setShowLegend(true)}
            style={{
              position: "absolute",
              bottom: 20,
              left: 20,
              backgroundColor: isDark ? "#333333" : "#F0F0F0",
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 8,
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_500Medium",
                color: isDark ? "#FFFFFF" : "#000000",
              }}
            >
              Show Legend
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
