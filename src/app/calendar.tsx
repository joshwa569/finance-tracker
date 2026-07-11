import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { TransactionContext, Transaction } from '@/context/TransactionContext';
import { useColorScheme } from 'react-native';

export default function CalendarView() {
  const { transactions } = useContext(TransactionContext);
  const isDark = useColorScheme() === 'dark';
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Aggregate expenses for the calendar dots
  const markedDates: any = {};
  transactions.forEach(t => {
    if (t.type === 'expense') {
      const dateString = t.date.split('T')[0];
      if (!markedDates[dateString]) {
        markedDates[dateString] = { marked: true, dotColor: '#FF6384' };
      }
    }
  });

  // Keep the selected date highlighted
  markedDates[selectedDate] = {
    ...markedDates[selectedDate],
    selected: true,
    selectedColor: '#6C63FF',
  };

  const dayTransactions = transactions.filter(t => t.date.startsWith(selectedDate));
  
  const textColor = isDark ? '#FFF' : '#333';
  const cardBg = isDark ? '#1E1E1E' : '#FFF';

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#121212' : '#F5F5F5' }]}>
      <Calendar
        current={selectedDate}
        onDayPress={(day: any) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        theme={{
          calendarBackground: cardBg,
          textSectionTitleColor: isDark ? '#AAA' : '#b6c1cd',
          selectedDayBackgroundColor: '#6C63FF',
          selectedDayTextColor: '#ffffff',
          todayTextColor: '#00D09E',
          dayTextColor: textColor,
          textDisabledColor: isDark ? '#555' : '#d9e1e8',
          dotColor: '#FF6384',
          selectedDotColor: '#ffffff',
          arrowColor: '#6C63FF',
          monthTextColor: textColor,
          indicatorColor: '#6C63FF',
        }}
        style={styles.calendar}
      />

      <View style={styles.transactionsContainer}>
        <Text style={[styles.dateTitle, { color: textColor }]}>Transactions for {selectedDate}</Text>
        {dayTransactions.length === 0 ? (
          <Text style={{ color: isDark ? '#AAA' : '#666', marginTop: 10 }}>No transactions on this day.</Text>
        ) : (
          dayTransactions.map((t: Transaction) => (
            <View key={t.id} style={[styles.tItem, { backgroundColor: cardBg }]}>
              <View style={styles.tLeft}>
                <Text style={[styles.tCat, { color: textColor }]}>{t.category}</Text>
              </View>
              <Text style={[styles.tAmount, { color: t.type === 'income' ? '#00D09E' : '#FF6384' }]}>
                {t.type === 'income' ? '+' : '-'}₹{t.amount.toFixed(2)}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  calendar: {
    marginBottom: 10,
  },
  transactionsContainer: {
    padding: 20,
  },
  dateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  tItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2,
  },
  tLeft: { flex: 1 },
  tCat: { fontSize: 16, fontWeight: 'bold' },
  tAmount: { fontSize: 16, fontWeight: 'bold' }
});
