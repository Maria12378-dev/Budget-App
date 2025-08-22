import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Dimensions } from "react-native";
import { ProgressBar } from "react-native-paper";
import { PieChart } from "react-native-chart-kit";
import { Ionicons } from "@expo/vector-icons";
import SpeakOnPress from "./SpeakOnPress";
import { UserIDManager, API_CONFIG } from "../../utils/apiConfig";

const screenWidth = Dimensions.get("window").width;

const SpendingInsightsWeekly = () => {
  const [currentWeek, setCurrentWeek] = useState(0);
  const [lastWeek, setLastWeek] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchWeeklySpending();
  }, []);

  const fetchWeeklySpending = async () => {
    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;

      const API_URL = `${API_CONFIG.BASE_URL}/api/week/compare-weekly-spending?userId=${userId}`;
      console.log("📡 Fetching weekly spending:", API_URL);

      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to fetch weekly spending");

      const data = await response.json();
      console.log("✅ Weekly spending data:", data);

      setCurrentWeek(data.currentWeekExpense);
      setLastWeek(data.lastWeekExpense);
      setMessage(data.message);
    } catch (error) {
      console.error("❌ Error fetching weekly spending:", error.message);
    }
  };

  const getProgress = (value, total) => (total > 0 ? value / total : 0);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.pieChartContainer}>
        <PieChart
          data={[
            { name: "This Week", amount: currentWeek, color: "#FF6384", legendFontColor: "#333", legendFontSize: 13 },
            { name: "Last Week", amount: lastWeek, color: "#36A2EB", legendFontColor: "#333", legendFontSize: 13 },
          ]}
          width={screenWidth * 0.9}
          height={200}
          chartConfig={{
            backgroundColor: "#ffffff",
            backgroundGradientFrom: "#f8f9fa",
            backgroundGradientTo: "#f8f9fa",
            decimalPlaces: 2,
            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          }}
          accessor={"amount"}
          backgroundColor={"transparent"}
          paddingLeft={"15"}
        />
      </View>

      <SpeakOnPress textToSpeak={`This week's expense is ${currentWeek.toFixed(2)} rupees`}>
        <View style={styles.card}>
          <Ionicons name="wallet" size={28} color="#FF6384" />
          <Text style={styles.text}>This Week: {currentWeek.toFixed(2)} PKR</Text>
          <ProgressBar progress={getProgress(currentWeek, currentWeek + lastWeek)} color="#FF6384" style={styles.progress} />
        </View>
      </SpeakOnPress>

      <SpeakOnPress textToSpeak={`Last week's expense was ${lastWeek.toFixed(2)} rupees`}>
        <View style={styles.card}>
          <Ionicons name="cash" size={28} color="#36A2EB" />
          <Text style={styles.text}>Last Week: {lastWeek.toFixed(2)} PKR</Text>
          <ProgressBar progress={getProgress(lastWeek, currentWeek + lastWeek)} color="#36A2EB" style={styles.progress} />
        </View>
      </SpeakOnPress>

      <SpeakOnPress textToSpeak={message}>
        <Text style={styles.comparison}>{message}</Text>
      </SpeakOnPress>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8f9fa" },
  pieChartContainer: { alignItems: "center", marginBottom: 20 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    alignItems: "center",
    elevation: 5,
    width: "90%",
    alignSelf: "center",
  },
  text: { fontSize: 18, color: "#333", marginBottom: 10, fontWeight: "500", textAlign: "center" },
  progress: { width: "100%", height: 10, borderRadius: 5, marginTop: 5 },
  comparison: { fontSize: 18, fontWeight: "bold", color: "#007bff", textAlign: "center", marginTop: 20 },
});

export default SpendingInsightsWeekly;
