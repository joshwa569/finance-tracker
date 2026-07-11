import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { TransactionContext } from '@/context/TransactionContext';
import { useColorScheme } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

export default function AIAdvisor() {
  const { transactions, budget } = useContext(TransactionContext);
  const isDark = useColorScheme() === 'dark';
  const [advice, setAdvice] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  // ML/Statistical Prediction (Simple moving average / projection)
  const expenses = transactions.filter(t => t.type === 'expense');
  
  // Group by day for the chart
  const last7Days = Array.from({length: 7}, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const chartData = last7Days.map(date => {
    return expenses
      .filter(t => t.date.startsWith(date))
      .reduce((sum, t) => sum + t.amount, 0);
  });

  const avgDaily = chartData.reduce((a,b) => a+b, 0) / 7;
  const projectedMonthly = avgDaily * 30;

  const getAIAdvice = () => {
    if (expenses.length === 0) {
      setAdvice("I need more transaction data to give you personalized advice. Start tracking your spending!");
      setWarnings([]);
      return;
    }
    
    // Check for categories > 500 Rs
    const categoryTotals = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    const newWarnings: string[] = [];
    Object.keys(categoryTotals).forEach(cat => {
      if (categoryTotals[cat] > 500) {
        newWarnings.push(`⚠️ You have exceeded ₹500 in the ${cat} category (Total: ₹${categoryTotals[cat]}). Consider cutting back!`);
      }
    });
    setWarnings(newWarnings);

    let msg = `Based on your recent habits, you are projected to spend ₹${projectedMonthly.toFixed(2)} this month. `;
    
    if (budget > 0 && projectedMonthly > budget) {
      msg += `This exceeds your monthly budget of ₹${budget}. You should reduce your daily spending. `;
    } else if (budget > 0) {
      msg += `This is well within your monthly budget of ₹${budget}. Great job! `;
    }

    if (avgDaily > 500) {
      msg += "Your daily spending is quite high. Try cutting back on non-essential categories to improve your savings rate.";
    } else {
      msg += "You're keeping your daily expenses well-managed. Consider investing your surplus.";
    }
    setAdvice(msg);
  };

  const cardBg = isDark ? '#1E1E1E' : '#FFF';
  const textColor = isDark ? '#FFF' : '#333';

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#121212' : '#F5F5F5' }]}>
      <View style={[styles.card, { backgroundColor: cardBg }]}>
        <Text style={[styles.title, { color: textColor }]}>Spending Trend & Prediction</Text>
        <LineChart
          data={{
            labels: ['Day 1', '', '', '', '', '', 'Today'],
            datasets: [{ data: chartData.length > 0 && Math.max(...chartData) > 0 ? chartData : [0,0,0,0,0,0,0] }]
          }}
          width={screenWidth - 60}
          height={200}
          chartConfig={{
            backgroundColor: cardBg,
            backgroundGradientFrom: cardBg,
            backgroundGradientTo: cardBg,
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
            labelColor: (opacity = 1) => isDark ? `rgba(255,255,255,${opacity})` : `rgba(0,0,0,${opacity})`,
          }}
          bezier
          style={{ marginVertical: 10, borderRadius: 8 }}
        />
        <View style={styles.predictionBox}>
          <Text style={styles.predLabel}>Projected 30-Day Expense:</Text>
          <Text style={styles.predValue}>₹{projectedMonthly.toFixed(2)}</Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: cardBg }]}>
        <Text style={[styles.title, { color: textColor }]}>AI Financial Advisor</Text>
        <Text style={{ color: isDark ? '#AAA' : '#666', marginBottom: 15 }}>
          Get personalized insights based on your spending patterns.
        </Text>
        
        {warnings.length > 0 && (
          <View style={styles.warningBox}>
            {warnings.map((w, idx) => (
              <Text key={idx} style={styles.warningText}>{w}</Text>
            ))}
          </View>
        )}

        {advice ? (
          <View style={styles.adviceBox}>
            <Text style={[styles.adviceText, { color: textColor }]}>{advice}</Text>
          </View>
        ) : null}

        <TouchableOpacity style={styles.aiBtn} onPress={getAIAdvice}>
          <Text style={styles.aiBtnText}>Generate Insights ✨</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: { padding: 20, borderRadius: 16, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  predictionBox: { marginTop: 15, padding: 15, backgroundColor: '#E0E7FF', borderRadius: 8, alignItems: 'center' },
  predLabel: { color: '#4338CA', fontSize: 14, fontWeight: 'bold' },
  predValue: { color: '#4338CA', fontSize: 28, fontWeight: 'bold', marginTop: 5 },
  aiBtn: { backgroundColor: '#00D09E', paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  aiBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  adviceBox: { padding: 15, backgroundColor: 'rgba(0, 208, 158, 0.1)', borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#00D09E' },
  adviceText: { fontSize: 15, lineHeight: 22 },
  warningBox: { padding: 15, backgroundColor: 'rgba(255, 99, 132, 0.1)', borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#FF6384' },
  warningText: { fontSize: 15, lineHeight: 22, color: '#FF6384', marginBottom: 5, fontWeight: 'bold' }
});
