import React, { useState, useRef } from "react";
import {
  View,
  Text,
  useColorScheme,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Send, Info, CheckCircle } from "lucide-react-native";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";

export default function ComplaintScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [formData, setFormData] = useState({
    fullName: "",
    age: "",
    city: "Chennai",
    state: "Tamil Nadu",
    email: "",
    phone: "",
    description: "",
    location: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  if (!fontsLoaded) {
    return null;
  }

  const showFormInfo = () => {
    Alert.alert(
      "Complaint Form",
      "This form will help us collect information about noise pollution in Chennai. Your submission will be automatically saved to our system.\n\nFields include:\n• Personal Details\n• Contact Information\n• Complaint Description\n• Location Mapping",
      [{ text: "OK" }],
    );
  };

  const handleSubmit = () => {
    // Validate required fields
    if (
      !formData.fullName.trim() ||
      !formData.age ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.description.trim()
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    // Simulate submission
    setTimeout(() => {
      const referenceId =
        "NCF-" + Math.random().toString(36).substr(2, 9).toUpperCase();

      Alert.alert(
        "✅ Complaint Submitted",
        `Reference ID: ${referenceId}\n\nYour complaint has been logged and will be reviewed within 24-48 hours. You will receive updates via email.`,
        [{ text: "OK" }],
      );

      // Reset form
      setFormData({
        fullName: "",
        age: "",
        city: "Chennai",
        state: "Tamil Nadu",
        email: "",
        phone: "",
        description: "",
        location: "",
      });

      setIsSubmitting(false);
    }, 1000);
  };

  const FormField = ({
    label,
    value,
    onChangeText,
    placeholder,
    keyboardType,
    multiline,
    required,
  }) => (
    <View style={{ marginBottom: 20 }}>
      <Text
        style={{
          fontSize: 16,
          fontFamily: "Inter_500Medium",
          color: isDark ? "#E0E0E0" : "#374151",
          marginBottom: 6,
        }}
      >
        {label} {required && <Text style={{ color: "#EF4444" }}>*</Text>}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
        keyboardType={keyboardType || "default"}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        textAlignVertical={multiline ? "top" : "center"}
        style={{
          backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
          borderWidth: 1,
          borderColor: isDark ? "#333333" : "#D1D5DB",
          borderRadius: 8,
          padding: 12,
          fontSize: 16,
          fontFamily: "Inter_400Regular",
          color: isDark ? "#FFFFFF" : "#000000",
          minHeight: multiline ? 100 : 48,
        }}
      />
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
            marginBottom: 8,
          }}
        >
          <Text
            style={{
              fontSize: 28,
              fontFamily: "Inter_600SemiBold",
              color: isDark ? "#FFFFFF" : "#000000",
            }}
          >
            File Complaint
          </Text>
          <TouchableOpacity
            onPress={showFormInfo}
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: isDark ? "#333333" : "#F0F0F0",
            }}
          >
            <Info size={20} color={isDark ? "#FFFFFF" : "#000000"} />
          </TouchableOpacity>
        </View>

        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_400Regular",
            color: isDark ? "#9CA3AF" : "#6B7280",
            lineHeight: 20,
          }}
        >
          Report noise pollution issues in your area
        </Text>
      </View>

      {/* Form */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Banner */}
        <View
          style={{
            backgroundColor: isDark ? "#1A2E1A" : "#F0FDF4",
            borderWidth: 1,
            borderColor: isDark ? "#22C55E" : "#BBF7D0",
            borderRadius: 8,
            padding: 16,
            marginBottom: 24,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: isDark ? "#BBF7D0" : "#166534",
              lineHeight: 20,
            }}
          >
            📝{" "}
            <Text style={{ fontFamily: "Inter_600SemiBold" }}>
              Noise Complaint Form
            </Text>
            {"\n"}Your complaint will be automatically saved and processed by
            the Chennai Municipal Corporation.
          </Text>
        </View>

        <FormField
          label="Full Name"
          value={formData.fullName}
          onChangeText={(text) => setFormData({ ...formData, fullName: text })}
          placeholder="Enter your full name"
          required
        />

        <FormField
          label="Age"
          value={formData.age}
          onChangeText={(text) => setFormData({ ...formData, age: text })}
          placeholder="Enter your age"
          keyboardType="numeric"
          required
        />

        <FormField
          label="City"
          value={formData.city}
          onChangeText={(text) => setFormData({ ...formData, city: text })}
          placeholder="Chennai"
          required
        />

        <FormField
          label="State"
          value={formData.state}
          onChangeText={(text) => setFormData({ ...formData, state: text })}
          placeholder="Tamil Nadu"
          required
        />

        <FormField
          label="Email ID"
          value={formData.email}
          onChangeText={(text) => setFormData({ ...formData, email: text })}
          placeholder="your.email@example.com"
          keyboardType="email-address"
          required
        />

        <FormField
          label="Phone Number"
          value={formData.phone}
          onChangeText={(text) => setFormData({ ...formData, phone: text })}
          placeholder="+91 XXXXX XXXXX"
          keyboardType="phone-pad"
          required
        />

        <FormField
          label="Noise Complaint Description"
          value={formData.description}
          onChangeText={(text) =>
            setFormData({ ...formData, description: text })
          }
          placeholder="Please describe the noise issue, including time of occurrence, type of noise, and how it affects you..."
          multiline
          required
        />

        <View style={{ marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_500Medium",
              color: isDark ? "#E0E0E0" : "#374151",
              marginBottom: 6,
            }}
          >
            Location Details
          </Text>
          <TextInput
            value={formData.location}
            onChangeText={(text) =>
              setFormData({ ...formData, location: text })
            }
            placeholder="Area, street name, landmark..."
            placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
            style={{
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              borderWidth: 1,
              borderColor: isDark ? "#333333" : "#D1D5DB",
              borderRadius: 8,
              padding: 12,
              fontSize: 16,
              fontFamily: "Inter_400Regular",
              color: isDark ? "#FFFFFF" : "#000000",
              minHeight: 48,
            }}
          />
          <Text
            style={{
              fontSize: 12,
              fontFamily: "Inter_400Regular",
              color: isDark ? "#9CA3AF" : "#6B7280",
              marginTop: 4,
            }}
          >
            📍 For precise location mapping, you can use the Heat Map page to
            find coordinates
          </Text>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={{
            backgroundColor: isSubmitting ? "#9CA3AF" : "#00B86C",
            borderRadius: 8,
            paddingVertical: 14,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
            gap: 8,
            marginTop: 8,
          }}
        >
          {isSubmitting ? (
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_500Medium",
                color: "#FFFFFF",
              }}
            >
              Submitting...
            </Text>
          ) : (
            <>
              <Send size={18} color="#FFFFFF" />
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_500Medium",
                  color: "#FFFFFF",
                }}
              >
                Submit Complaint
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
