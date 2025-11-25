import React, { useState } from "react";
import {
  View,
  Text,
  useColorScheme,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import {
  ShoppingCart,
  Filter,
  Star,
  ExternalLink,
  Search,
  Grid,
  List,
  Heart,
} from "lucide-react-native";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import { useQuery } from "@tanstack/react-query";

export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"
  const [showFeatured, setShowFeatured] = useState(false);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  // Fetch shop products
  const {
    data: productsData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["shop-products", selectedCategory, showFeatured],
    queryFn: async () => {
      let url = "/api/shop/products?";
      const params = new URLSearchParams();

      if (selectedCategory !== "all") {
        params.append("category", selectedCategory);
      }
      if (showFeatured) {
        params.append("featured", "true");
      }

      const response = await fetch(url + params.toString());
      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }
      return response.json();
    },
  });

  if (!fontsLoaded) {
    return null;
  }

  const products = productsData?.products || [];
  const categories = productsData?.categories || [];

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleBuyProduct = (product) => {
    if (product.buy_url) {
      Alert.alert(
        "External Link",
        `This will open an external link to purchase ${product.name}. Continue?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Open",
            onPress: () => {
              // In a real app, this would open the buy URL
              Alert.alert(
                "Info",
                "This would open the purchase link in your browser",
              );
            },
          },
        ],
      );
    } else {
      Alert.alert(
        "Contact Seller",
        "Please contact the seller directly for purchasing information",
      );
    }
  };

  const CategoryFilter = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 20,
        gap: 12,
        paddingVertical: 8,
      }}
    >
      <TouchableOpacity
        onPress={() => setSelectedCategory("all")}
        style={{
          paddingHorizontal: 16,
          paddingVertical: 8,
          borderRadius: 20,
          backgroundColor:
            selectedCategory === "all"
              ? "#00B86C"
              : isDark
                ? "#1E1E1E"
                : "#F8F9FA",
          borderWidth: 1,
          borderColor:
            selectedCategory === "all"
              ? "#00B86C"
              : isDark
                ? "#333333"
                : "#E5E7EB",
        }}
      >
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_500Medium",
            color:
              selectedCategory === "all"
                ? "#FFFFFF"
                : isDark
                  ? "#9CA3AF"
                  : "#6B7280",
            textTransform: "capitalize",
          }}
        >
          All Items
        </Text>
      </TouchableOpacity>

      {categories.map((category) => (
        <TouchableOpacity
          key={category}
          onPress={() => setSelectedCategory(category)}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor:
              selectedCategory === category
                ? "#00B86C"
                : isDark
                  ? "#1E1E1E"
                  : "#F8F9FA",
            borderWidth: 1,
            borderColor:
              selectedCategory === category
                ? "#00B86C"
                : isDark
                  ? "#333333"
                  : "#E5E7EB",
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_500Medium",
              color:
                selectedCategory === category
                  ? "#FFFFFF"
                  : isDark
                    ? "#9CA3AF"
                    : "#6B7280",
              textTransform: "capitalize",
            }}
          >
            {category}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const ProductCard = ({ product, isGridMode }) => (
    <View
      style={{
        backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: isDark ? "#333333" : "#E5E7EB",
        ...(isGridMode ? { width: "48%" } : { width: "100%" }),
        ...(isGridMode ? {} : { flexDirection: "row" }),
      }}
    >
      {product.is_featured && (
        <View
          style={{
            position: "absolute",
            top: 8,
            ...(isGridMode ? { right: 8 } : { left: 8 }),
            backgroundColor: "#F59E0B",
            borderRadius: 12,
            paddingHorizontal: 8,
            paddingVertical: 4,
            zIndex: 1,
          }}
        >
          <Text
            style={{
              fontSize: 10,
              fontFamily: "Inter_600SemiBold",
              color: "#FFFFFF",
            }}
          >
            FEATURED
          </Text>
        </View>
      )}

      <Image
        source={{ uri: product.image_url }}
        style={{
          ...(isGridMode
            ? { width: "100%", height: 120, borderRadius: 8, marginBottom: 8 }
            : { width: 80, height: 80, borderRadius: 8, marginRight: 12 }),
        }}
        contentFit="cover"
        placeholder="https://via.placeholder.com/120x120/E5E7EB/9CA3AF?text=Product"
      />

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: isGridMode ? 14 : 16,
            fontFamily: "Inter_600SemiBold",
            color: isDark ? "#FFFFFF" : "#000000",
            marginBottom: 4,
            numberOfLines: 2,
          }}
          numberOfLines={2}
        >
          {product.name}
        </Text>

        <Text
          style={{
            fontSize: isGridMode ? 12 : 14,
            fontFamily: "Inter_400Regular",
            color: isDark ? "#9CA3AF" : "#6B7280",
            marginBottom: 8,
            lineHeight: isGridMode ? 16 : 20,
          }}
          numberOfLines={isGridMode ? 2 : 3}
        >
          {product.description}
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "auto",
          }}
        >
          <Text
            style={{
              fontSize: isGridMode ? 16 : 18,
              fontFamily: "Inter_600SemiBold",
              color: "#00B86C",
            }}
          >
            {formatPrice(product.price)}
          </Text>

          <TouchableOpacity
            onPress={() => handleBuyProduct(product)}
            style={{
              backgroundColor: "#00B86C",
              borderRadius: 6,
              paddingHorizontal: isGridMode ? 8 : 12,
              paddingVertical: isGridMode ? 6 : 8,
            }}
          >
            <Text
              style={{
                fontSize: isGridMode ? 12 : 14,
                fontFamily: "Inter_500Medium",
                color: "#FFFFFF",
              }}
            >
              Buy Now
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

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
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: 28,
              fontFamily: "Inter_600SemiBold",
              color: isDark ? "#FFFFFF" : "#000000",
            }}
          >
            Noise Protection
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => setShowFeatured(!showFeatured)}
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: showFeatured
                  ? "#00B86C"
                  : isDark
                    ? "#333333"
                    : "#F0F0F0",
              }}
            >
              <Star
                size={20}
                color={
                  showFeatured ? "#FFFFFF" : isDark ? "#FFFFFF" : "#000000"
                }
                fill={showFeatured ? "#FFFFFF" : "transparent"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: isDark ? "#333333" : "#F0F0F0",
              }}
            >
              {viewMode === "grid" ? (
                <List size={20} color={isDark ? "#FFFFFF" : "#000000"} />
              ) : (
                <Grid size={20} color={isDark ? "#FFFFFF" : "#000000"} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_400Regular",
            color: isDark ? "#9CA3AF" : "#6B7280",
            lineHeight: 20,
          }}
        >
          Protect yourself from noise pollution
        </Text>
      </View>

      {/* Category Filter */}
      <CategoryFilter />

      {/* Products Grid */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: insets.bottom + 20,
        }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        showsVerticalScrollIndicator={false}
      >
        {products.length === 0 && !isLoading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 60,
            }}
          >
            <ShoppingCart size={48} color={isDark ? "#6B7280" : "#9CA3AF"} />
            <Text
              style={{
                fontSize: 18,
                fontFamily: "Inter_600SemiBold",
                color: isDark ? "#FFFFFF" : "#000000",
                marginTop: 16,
                marginBottom: 8,
              }}
            >
              No products found
            </Text>
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_400Regular",
                color: isDark ? "#9CA3AF" : "#6B7280",
                textAlign: "center",
                paddingHorizontal: 40,
              }}
            >
              Try adjusting your filters or check back later
            </Text>
          </View>
        ) : viewMode === "grid" ? (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-between",
            }}
          >
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isGridMode={true}
              />
            ))}
          </View>
        ) : (
          <View>
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isGridMode={false}
              />
            ))}
          </View>
        )}

        {/* Info Footer */}
        <View
          style={{
            marginTop: 32,
            padding: 16,
            backgroundColor: isDark ? "#1E1E1E" : "#F8F9FA",
            borderRadius: 12,
            borderWidth: 1,
            borderColor: isDark ? "#333333" : "#E5E7EB",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_600SemiBold",
              color: isDark ? "#FFFFFF" : "#000000",
              marginBottom: 8,
            }}
          >
            💡 Why Noise Protection Matters
          </Text>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: isDark ? "#9CA3AF" : "#6B7280",
              lineHeight: 20,
            }}
          >
            Prolonged exposure to noise pollution can cause hearing damage,
            stress, and sleep disruption. These products help protect your
            health and improve your quality of life.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
