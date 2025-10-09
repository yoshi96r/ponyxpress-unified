import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  Wind,
  Eye,
  Droplets,
  AlertTriangle,
  MapPin,
} from "lucide-react-native";
import * as Location from "expo-location";

interface WeatherData {
  current: {
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    visibility: number;
    feelsLike: number;
  };
  hourly: {
    time: string;
    temperature: number;
    condition: string;
    precipitation: number;
  }[];
  alerts: {
    id: string;
    title: string;
    description: string;
    severity: "minor" | "moderate" | "severe" | "extreme";
    startTime: string;
    endTime: string;
  }[];
}

export default function WeatherScreen() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<string>("Current Location");

  useEffect(() => {
    loadWeatherData();
  }, []);

  const loadWeatherData = async () => {
    try {
      setLoading(true);

      if (Platform.OS !== "web") {
        // Get location permission
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const currentLocation = await Location.getCurrentPositionAsync({});
          const { latitude, longitude } = currentLocation.coords;

          // Get location name
          const reverseGeocode = await Location.reverseGeocodeAsync({
            latitude,
            longitude,
          });
          if (reverseGeocode.length > 0) {
            const addr = reverseGeocode[0];
            setLocation(`${addr.city}, ${addr.region}`);
          }
        }
      }

      // Mock weather data (in production, use a real weather API)
      const mockWeatherData: WeatherData = {
        current: {
          temperature: 72,
          condition: "Partly Cloudy",
          humidity: 65,
          windSpeed: 8,
          visibility: 10,
          feelsLike: 75,
        },
        hourly: [
          {
            time: "9 AM",
            temperature: 68,
            condition: "Sunny",
            precipitation: 0,
          },
          {
            time: "10 AM",
            temperature: 70,
            condition: "Sunny",
            precipitation: 0,
          },
          {
            time: "11 AM",
            temperature: 72,
            condition: "Partly Cloudy",
            precipitation: 0,
          },
          {
            time: "12 PM",
            temperature: 75,
            condition: "Partly Cloudy",
            precipitation: 10,
          },
          {
            time: "1 PM",
            temperature: 77,
            condition: "Cloudy",
            precipitation: 20,
          },
          {
            time: "2 PM",
            temperature: 76,
            condition: "Light Rain",
            precipitation: 60,
          },
        ],
        alerts: [
          {
            id: "1",
            title: "Thunderstorm Watch",
            description:
              "Thunderstorms possible this afternoon. Use caution when delivering packages.",
            severity: "moderate",
            startTime: "2:00 PM",
            endTime: "6:00 PM",
          },
        ],
      };

      setWeatherData(mockWeatherData);
    } catch (error) {
      console.error("Failed to load weather data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition: string) => {
    const lowerCondition = condition.toLowerCase();
    if (lowerCondition.includes("sunny") || lowerCondition.includes("clear")) {
      return <Sun size={32} color="#FFA000" />;
    } else if (lowerCondition.includes("rain")) {
      return <CloudRain size={32} color="#2196F3" />;
    } else if (lowerCondition.includes("snow")) {
      return <CloudSnow size={32} color="#90CAF9" />;
    } else {
      return <Cloud size={32} color="#757575" />;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case "extreme":
        return "#D32F2F";
      case "severe":
        return "#F57C00";
      case "moderate":
        return "#FFA000";
      case "minor":
        return "#388E3C";
      default:
        return "#757575";
    }
  };

  const getDeliveryRecommendation = () => {
    if (!weatherData) return null;

    const { current, alerts } = weatherData;
    const recommendations = [];

    if (current.temperature > 85) {
      recommendations.push(
        "High temperature - Stay hydrated and take breaks in shade",
      );
    }
    if (current.temperature < 32) {
      recommendations.push("Freezing temperature - Watch for icy conditions");
    }
    if (current.windSpeed > 20) {
      recommendations.push("High winds - Secure packages and use caution");
    }
    if (current.visibility < 5) {
      recommendations.push("Low visibility - Drive slowly and use headlights");
    }
    if (alerts.length > 0) {
      recommendations.push(
        "Weather alerts active - Check conditions frequently",
      );
    }

    return recommendations;
  };

  if (loading && !weatherData) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading weather data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Location Header */}
        <View style={styles.locationHeader}>
          <MapPin size={20} color="#666" />
          <Text style={styles.locationText}>{location}</Text>
        </View>

        {/* Current Weather */}
        <View style={styles.currentWeatherCard}>
          <View style={styles.currentWeatherHeader}>
            <View>
              <Text style={styles.temperature}>
                {weatherData?.current.temperature}°F
              </Text>
              <Text style={styles.condition}>
                {weatherData?.current.condition}
              </Text>
              <Text style={styles.feelsLike}>
                Feels like {weatherData?.current.feelsLike}°F
              </Text>
            </View>
            <View style={styles.weatherIcon}>
              {getWeatherIcon(weatherData?.current.condition || "")}
            </View>
          </View>

          <View style={styles.weatherDetails}>
            <View style={styles.detailItem}>
              <Droplets size={20} color="#2196F3" />
              <Text style={styles.detailLabel}>Humidity</Text>
              <Text style={styles.detailValue}>
                {weatherData?.current.humidity}%
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Wind size={20} color="#4CAF50" />
              <Text style={styles.detailLabel}>Wind</Text>
              <Text style={styles.detailValue}>
                {weatherData?.current.windSpeed} mph
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Eye size={20} color="#FF9800" />
              <Text style={styles.detailLabel}>Visibility</Text>
              <Text style={styles.detailValue}>
                {weatherData?.current.visibility} mi
              </Text>
            </View>
          </View>
        </View>

        {/* Weather Alerts */}
        {weatherData?.alerts && weatherData.alerts.length > 0 && (
          <View style={styles.alertsCard}>
            <Text style={styles.sectionTitle}>Weather Alerts</Text>
            {weatherData.alerts.map((alert) => (
              <View
                key={alert.id}
                style={[
                  styles.alertItem,
                  { borderLeftColor: getAlertColor(alert.severity) },
                ]}
              >
                <View style={styles.alertHeader}>
                  <AlertTriangle
                    size={20}
                    color={getAlertColor(alert.severity)}
                  />
                  <Text
                    style={[
                      styles.alertTitle,
                      { color: getAlertColor(alert.severity) },
                    ]}
                  >
                    {alert.title}
                  </Text>
                </View>
                <Text style={styles.alertDescription}>{alert.description}</Text>
                <Text style={styles.alertTime}>
                  {alert.startTime} - {alert.endTime}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Hourly Forecast */}
        <View style={styles.hourlyCard}>
          <Text style={styles.sectionTitle}>Hourly Forecast</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.hourlyContainer}>
              {weatherData?.hourly.map((hour, index) => (
                <View key={index} style={styles.hourlyItem}>
                  <Text style={styles.hourlyTime}>{hour.time}</Text>
                  <View style={styles.hourlyIcon}>
                    {getWeatherIcon(hour.condition)}
                  </View>
                  <Text style={styles.hourlyTemp}>{hour.temperature}°</Text>
                  {hour.precipitation > 0 && (
                    <Text style={styles.hourlyPrecip}>
                      {hour.precipitation}%
                    </Text>
                  )}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Delivery Recommendations */}
        <View style={styles.recommendationsCard}>
          <Text style={styles.sectionTitle}>Delivery Recommendations</Text>
          {getDeliveryRecommendation()?.map((recommendation, index) => (
            <View key={index} style={styles.recommendationItem}>
              <Text style={styles.recommendationText}>{recommendation}</Text>
            </View>
          )) || (
            <View style={styles.recommendationItem}>
              <Text style={styles.recommendationText}>
                Good conditions for deliveries
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadWeatherData}
        >
          <Text style={styles.refreshButtonText}>Refresh Weather</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    gap: 8,
  },
  locationText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  currentWeatherCard: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  currentWeatherHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  temperature: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#333",
  },
  condition: {
    fontSize: 18,
    color: "#666",
    marginTop: 4,
  },
  feelsLike: {
    fontSize: 14,
    color: "#999",
    marginTop: 2,
  },
  weatherIcon: {
    padding: 16,
  },
  weatherDetails: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  detailItem: {
    alignItems: "center",
    gap: 4,
  },
  detailLabel: {
    fontSize: 12,
    color: "#666",
  },
  detailValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  alertsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  alertItem: {
    borderLeftWidth: 4,
    paddingLeft: 16,
    paddingVertical: 12,
    marginBottom: 12,
    backgroundColor: "#fafafa",
    borderRadius: 8,
  },
  alertHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  alertDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  alertTime: {
    fontSize: 12,
    color: "#999",
  },
  hourlyCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  hourlyContainer: {
    flexDirection: "row",
    gap: 16,
  },
  hourlyItem: {
    alignItems: "center",
    minWidth: 60,
  },
  hourlyTime: {
    fontSize: 12,
    color: "#666",
    marginBottom: 8,
  },
  hourlyIcon: {
    marginBottom: 8,
  },
  hourlyTemp: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  hourlyPrecip: {
    fontSize: 12,
    color: "#2196F3",
    marginTop: 4,
  },
  recommendationsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  recommendationItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 14,
    color: "#333",
  },
  refreshButton: {
    backgroundColor: "#003F87",
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  refreshButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
