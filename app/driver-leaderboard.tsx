import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Trophy,
  Medal,
  Award,
  TrendingUp,
  Clock,
  Package,
  Star,
  Target,
} from "lucide-react-native";

interface Driver {
  id: string;
  name: string;
  avatar: string;
  rank: number;
  score: number;
  deliveries: number;
  onTimeRate: number;
  customerRating: number;
  efficiency: number;
  badge?: string;
  trend: "up" | "down" | "stable";
}

interface LeaderboardCategory {
  id: string;
  title: string;
  icon: any;
  color: string;
}

export default function DriverLeaderboardScreen() {
  const [selectedCategory, setSelectedCategory] = useState("overall");
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly">(
    "weekly",
  );
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [currentUserRank, setCurrentUserRank] = useState(0);

  useEffect(() => {
    loadLeaderboardData();
  }, [selectedCategory, timeframe]);

  const loadLeaderboardData = () => {
    // Mock leaderboard data - in real app, this would come from API
    const mockDrivers: Driver[] = [
      {
        id: "1",
        name: "Sarah Johnson",
        avatar:
          "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
        rank: 1,
        score: 2850,
        deliveries: 156,
        onTimeRate: 98.5,
        customerRating: 4.9,
        efficiency: 95,
        badge: "🏆",
        trend: "up",
      },
      {
        id: "2",
        name: "Mike Davis",
        avatar:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
        rank: 2,
        score: 2720,
        deliveries: 142,
        onTimeRate: 96.8,
        customerRating: 4.8,
        efficiency: 92,
        badge: "🥈",
        trend: "stable",
      },
      {
        id: "3",
        name: "Lisa Wilson",
        avatar:
          "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
        rank: 3,
        score: 2650,
        deliveries: 138,
        onTimeRate: 95.2,
        customerRating: 4.7,
        efficiency: 90,
        badge: "🥉",
        trend: "up",
      },
      {
        id: "4",
        name: "John Smith",
        avatar:
          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
        rank: 4,
        score: 2580,
        deliveries: 134,
        onTimeRate: 94.1,
        customerRating: 4.6,
        efficiency: 88,
        trend: "down",
      },
      {
        id: "5",
        name: "Emma Brown",
        avatar:
          "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face",
        rank: 5,
        score: 2520,
        deliveries: 129,
        onTimeRate: 93.5,
        customerRating: 4.5,
        efficiency: 87,
        trend: "up",
      },
    ];

    setDrivers(mockDrivers);
    setCurrentUserRank(4); // Assuming current user is John Smith
  };

  const categories: LeaderboardCategory[] = [
    { id: "overall", title: "Overall", icon: Trophy, color: "#FFD700" },
    { id: "deliveries", title: "Deliveries", icon: Package, color: "#4CAF50" },
    { id: "ontime", title: "On-Time", icon: Clock, color: "#2196F3" },
    { id: "rating", title: "Rating", icon: Star, color: "#FF9800" },
    { id: "efficiency", title: "Efficiency", icon: Target, color: "#9C27B0" },
  ];

  const timeframes = [
    { key: "daily", label: "Today" },
    { key: "weekly", label: "This Week" },
    { key: "monthly", label: "This Month" },
  ];

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "#FFD700";
      case 2:
        return "#C0C0C0";
      case 3:
        return "#CD7F32";
      default:
        return "#666";
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return "📈";
      case "down":
        return "📉";
      default:
        return "➡️";
    }
  };

  const renderDriverItem = ({
    item,
    index,
  }: {
    item: Driver;
    index: number;
  }) => {
    const isCurrentUser = item.rank === currentUserRank;

    return (
      <View
        style={[styles.driverItem, isCurrentUser && styles.currentUserItem]}
      >
        <View style={styles.rankContainer}>
          <Text style={[styles.rank, { color: getRankColor(item.rank) }]}>
            #{item.rank}
          </Text>
          {item.badge && <Text style={styles.badge}>{item.badge}</Text>}
        </View>

        <Image source={{ uri: item.avatar }} style={styles.avatar} />

        <View style={styles.driverInfo}>
          <View style={styles.nameContainer}>
            <Text style={styles.driverName}>{item.name}</Text>
            {isCurrentUser && <Text style={styles.youLabel}>YOU</Text>}
          </View>
          <Text style={styles.score}>{item.score.toLocaleString()} pts</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Package size={14} color="#666" />
            <Text style={styles.statValue}>{item.deliveries}</Text>
          </View>
          <View style={styles.statItem}>
            <Clock size={14} color="#666" />
            <Text style={styles.statValue}>{item.onTimeRate}%</Text>
          </View>
          <View style={styles.statItem}>
            <Star size={14} color="#666" />
            <Text style={styles.statValue}>{item.customerRating}</Text>
          </View>
        </View>

        <View style={styles.trendContainer}>
          <Text style={styles.trendIcon}>{getTrendIcon(item.trend)}</Text>
        </View>
      </View>
    );
  };

  const topThree = drivers.slice(0, 3);
  const restOfDrivers = drivers.slice(3);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Driver Leaderboard</Text>
        <Text style={styles.subtitle}>Compete with your fellow drivers</Text>
      </View>

      {/* Timeframe Selector */}
      <View style={styles.timeframeContainer}>
        {timeframes.map((tf) => (
          <TouchableOpacity
            key={tf.key}
            style={[
              styles.timeframeButton,
              timeframe === tf.key && styles.timeframeButtonActive,
            ]}
            onPress={() => setTimeframe(tf.key as any)}
          >
            <Text
              style={[
                styles.timeframeText,
                timeframe === tf.key && styles.timeframeTextActive,
              ]}
            >
              {tf.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Category Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryContainer}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryButton,
              selectedCategory === category.id && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <category.icon
              size={20}
              color={selectedCategory === category.id ? "#fff" : category.color}
            />
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category.id && styles.categoryTextActive,
              ]}
            >
              {category.title}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Top 3 Podium */}
      <View style={styles.podiumContainer}>
        {topThree.map((driver, index) => (
          <View
            key={driver.id}
            style={[styles.podiumItem, { order: index === 0 ? 2 : index }]}
          >
            <Image
              source={{ uri: driver.avatar }}
              style={styles.podiumAvatar}
            />
            <Text style={styles.podiumBadge}>{driver.badge}</Text>
            <Text style={styles.podiumName}>{driver.name.split(" ")[0]}</Text>
            <Text style={styles.podiumScore}>
              {driver.score.toLocaleString()}
            </Text>
            <View
              style={[
                styles.podiumBase,
                { height: index === 0 ? 60 : index === 1 ? 45 : 30 },
              ]}
            >
              <Text style={styles.podiumRank}>#{driver.rank}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Rest of Leaderboard */}
      <FlatList
        data={restOfDrivers}
        renderItem={renderDriverItem}
        keyExtractor={(item) => item.id}
        style={styles.leaderboardList}
        showsVerticalScrollIndicator={false}
      />

      {/* Current User Position (if not in top 3) */}
      {currentUserRank > 3 && (
        <View style={styles.currentUserContainer}>
          <Text style={styles.currentUserTitle}>Your Position</Text>
          {renderDriverItem({
            item: drivers.find((d) => d.rank === currentUserRank)!,
            index: currentUserRank - 1,
          })}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#003F87",
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#B3D9FF",
  },
  timeframeContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 6,
    marginHorizontal: 4,
  },
  timeframeButtonActive: {
    backgroundColor: "#003F87",
  },
  timeframeText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  timeframeTextActive: {
    color: "#fff",
  },
  categoryContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    marginRight: 10,
    gap: 6,
  },
  categoryButtonActive: {
    backgroundColor: "#003F87",
  },
  categoryText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  categoryTextActive: {
    color: "#fff",
  },
  podiumContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    backgroundColor: "#fff",
    paddingVertical: 30,
    paddingHorizontal: 20,
    gap: 20,
  },
  podiumItem: {
    alignItems: "center",
    flex: 1,
  },
  podiumAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: "#FFD700",
    marginBottom: 8,
  },
  podiumBadge: {
    fontSize: 24,
    marginBottom: 4,
  },
  podiumName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 2,
  },
  podiumScore: {
    fontSize: 12,
    color: "#666",
    marginBottom: 10,
  },
  podiumBase: {
    width: "100%",
    backgroundColor: "#003F87",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  podiumRank: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  leaderboardList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  driverItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentUserItem: {
    borderWidth: 2,
    borderColor: "#4CAF50",
    backgroundColor: "#F8FFF8",
  },
  rankContainer: {
    alignItems: "center",
    marginRight: 12,
    minWidth: 40,
  },
  rank: {
    fontSize: 16,
    fontWeight: "bold",
  },
  badge: {
    fontSize: 16,
    marginTop: 2,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  driverInfo: {
    flex: 1,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  driverName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  youLabel: {
    fontSize: 10,
    color: "#4CAF50",
    fontWeight: "bold",
    backgroundColor: "#E8F5E8",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  score: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 12,
    marginRight: 12,
  },
  statItem: {
    alignItems: "center",
    gap: 2,
  },
  statValue: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  trendContainer: {
    alignItems: "center",
  },
  trendIcon: {
    fontSize: 16,
  },
  currentUserContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  currentUserTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
});
