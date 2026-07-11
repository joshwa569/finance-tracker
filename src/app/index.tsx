import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { TransactionContext } from '@/context/TransactionContext';
import { PieChart } from 'react-native-chart-kit';
import { useColorScheme } from 'react-native';

const screenWidth = Dimensions.get('window').width;

export default function Dashboard() {
  const { transactions, initialBalance, setInitialBalance, budget, setBudget } = useContext(TransactionContext);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const [editingBalance, setEditingBalance] = useState(false);
  const [balanceInput, setBalanceInput] = useState(initialBalance.toString());
  
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState(budget.toString());

  const handleSaveBalance = () => {
    setInitialBalance(parseFloat(balanceInput) || 0);
    setEditingBalance(false);
  };
  
  const handleSaveBudget = () => {
    setBudget(parseFloat(budgetInput) || 0);
    setEditingBudget(false);
  };

  const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = initialBalance + income - expense;

  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const chartData = Object.keys(expensesByCategory).map((cat, index) => ({
    name: cat,
    amount: expensesByCategory[cat],
    color: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#6C63FF'][index % 7],
    legendFontColor: isDark ? '#FFF' : '#333',
    legendFontSize: 14,
  }));

  const inputBg = isDark ? '#2A2A2A' : '#EEE';
  const textColor = isDark ? '#FFF' : '#333';

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#121212' : '#F5F5F5' }]}>
      <View style={[styles.summaryCard, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.balanceLabel, { color: isDark ? '#AAA' : '#666' }]}>Total Bank Balance</Text>
          <TouchableOpacity onPress={() => { setBalanceInput(initialBalance.toString()); setEditingBalance(!editingBalance); }}>
            <Text style={{ color: '#00D09E', fontWeight: 'bold' }}>{editingBalance ? 'Cancel' : 'Edit'}</Text>
          </TouchableOpacity>
        </View>

        {editingBalance ? (
          <View style={styles.editRow}>
            <TextInput style={[styles.input, { backgroundColor: inputBg, color: textColor }]} keyboardType="numeric" value={balanceInput} onChangeText={setBalanceInput} placeholder="Initial Balance" />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveBalance}><Text style={styles.saveText}>Save</Text></TouchableOpacity>
          </View>
        ) : (
          <Text style={[styles.balanceValue, { color: balance >= 0 ? '#00D09E' : '#FF6384' }]}>
            ₹{balance.toFixed(2)}
          </Text>
        )}
        
        <View style={styles.row}>
          <View style={styles.statBox}>
            <Text style={{ color: '#00D09E', fontWeight: 'bold' }}>Income</Text>
            <Text style={{ color: isDark ? '#FFF' : '#333', fontSize: 18 }}>₹{income.toFixed(2)}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={{ color: '#FF6384', fontWeight: 'bold' }}>Expense</Text>
            <Text style={{ color: isDark ? '#FFF' : '#333', fontSize: 18 }}>₹{expense.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.balanceLabel, { color: isDark ? '#AAA' : '#666' }]}>Monthly Budget</Text>
          <TouchableOpacity onPress={() => { setBudgetInput(budget.toString()); setEditingBudget(!editingBudget); }}>
            <Text style={{ color: '#6C63FF', fontWeight: 'bold' }}>{editingBudget ? 'Cancel' : 'Edit'}</Text>
          </TouchableOpacity>
        </View>

        {editingBudget ? (
          <View style={styles.editRow}>
            <TextInput style={[styles.input, { backgroundColor: inputBg, color: textColor }]} keyboardType="numeric" value={budgetInput} onChangeText={setBudgetInput} placeholder="Budget Amount" />
            <TouchableOpacity style={[styles.saveBtn, {backgroundColor: '#6C63FF'}]} onPress={handleSaveBudget}><Text style={styles.saveText}>Save</Text></TouchableOpacity>
          </View>
        ) : (
          <Text style={[styles.budgetVal, { color: textColor }]}>
            ₹{budget.toFixed(2)}
          </Text>
        )}
        {budget > 0 && (
          <Text style={{ color: expense > budget ? '#FF6384' : '#00D09E', marginTop: 5 }}>
            {expense > budget ? `Over budget by ₹${(expense - budget).toFixed(2)}` : `₹${(budget - expense).toFixed(2)} remaining`}
          </Text>
        )}
      </View>

      {chartData.length > 0 ? (
        <View style={[styles.chartCard, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}>
          <Text style={[styles.chartTitle, { color: isDark ? '#FFF' : '#333' }]}>Expenses by Category</Text>
          <PieChart
            data={chartData}
            width={screenWidth - 40}
            height={220}
            chartConfig={{
              backgroundColor: isDark ? '#1E1E1E' : '#FFF',
              backgroundGradientFrom: isDark ? '#1E1E1E' : '#FFF',
              backgroundGradientTo: isDark ? '#1E1E1E' : '#FFF',
              color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            }}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={{ color: isDark ? '#AAA' : '#666' }}>No expenses to show.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  summaryCard: {
    padding: 20, borderRadius: 16, marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
    alignItems: 'center',
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: 8 },
  balanceLabel: { fontSize: 16 },
  balanceValue: { fontSize: 36, fontWeight: 'bold', marginBottom: 20 },
  budgetVal: { fontSize: 24, fontWeight: 'bold' },
  row: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  statBox: { alignItems: 'center' },
  editRow: { flexDirection: 'row', width: '100%', marginBottom: 15 },
  input: { flex: 1, height: 40, borderRadius: 8, paddingHorizontal: 12 },
  saveBtn: { backgroundColor: '#00D09E', paddingHorizontal: 15, justifyContent: 'center', borderRadius: 8, marginLeft: 10 },
  saveText: { color: '#FFF', fontWeight: 'bold' },
  chartCard: {
    padding: 20, borderRadius: 16, marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },
  chartTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  emptyState: { alignItems: 'center', marginTop: 40, marginBottom: 40 },
});
