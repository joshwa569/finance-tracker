import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { TransactionContext } from '@/context/TransactionContext';
import { useRouter } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Picker } from '@react-native-picker/picker';

export default function AddTransaction() {
  const { addTransaction } = useContext(TransactionContext);
  const router = useRouter();
  const isDark = useColorScheme() === 'dark';

  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [otherCategory, setOtherCategory] = useState('');

  const handleSave = () => {
    const finalCategory = category === 'Other' ? (otherCategory || 'Other') : category;
    if (!amount || !finalCategory) return;
    addTransaction({
      type,
      amount: parseFloat(amount),
      category: finalCategory,
      date: new Date().toISOString(),
    });
    router.replace('/');
  };

  const inputBg = isDark ? '#1E1E1E' : '#FFF';
  const textColor = isDark ? '#FFF' : '#333';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[styles.container, { backgroundColor: isDark ? '#121212' : '#F5F5F5' }]}>
      <View style={styles.toggleRow}>
        <TouchableOpacity style={[styles.toggleBtn, type === 'expense' && styles.expenseActive]} onPress={() => setType('expense')}>
          <Text style={[styles.toggleText, type === 'expense' && styles.activeText]}>Expense</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggleBtn, type === 'income' && styles.incomeActive]} onPress={() => setType('income')}>
          <Text style={[styles.toggleText, type === 'income' && styles.activeText]}>Income</Text>
        </TouchableOpacity>
      </View>

      <TextInput style={[styles.input, { backgroundColor: inputBg, color: textColor }]} placeholder="Amount (₹)" placeholderTextColor="#888" keyboardType="numeric" value={amount} onChangeText={setAmount} />
      
      <View style={[styles.pickerContainer, { backgroundColor: inputBg }]}>
        <Picker
          selectedValue={category}
          style={{ color: textColor }}
          dropdownIconColor={textColor}
          onValueChange={(itemValue) => setCategory(itemValue)}
        >
          <Picker.Item label="Food" value="Food" />
          <Picker.Item label="Travel" value="Travel" />
          <Picker.Item label="Petrol" value="Petrol" />
          <Picker.Item label="Shopping" value="Shopping" />
          <Picker.Item label="Other" value="Other" />
        </Picker>
      </View>

      {category === 'Other' && (
        <TextInput style={[styles.input, { backgroundColor: inputBg, color: textColor }]} placeholder="Specify Other Category" placeholderTextColor="#888" value={otherCategory} onChangeText={setOtherCategory} />
      )}

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Save Transaction</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  toggleRow: { flexDirection: 'row', marginBottom: 20, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#DDD' },
  toggleBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: '#EEE' },
  expenseActive: { backgroundColor: '#FF6384' },
  incomeActive: { backgroundColor: '#00D09E' },
  toggleText: { fontSize: 16, fontWeight: 'bold', color: '#555' },
  activeText: { color: '#FFF' },
  input: { height: 50, borderRadius: 8, paddingHorizontal: 16, marginBottom: 16, fontSize: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  pickerContainer: { borderRadius: 8, marginBottom: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  saveBtn: { backgroundColor: '#6C63FF', paddingVertical: 16, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  saveBtnText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});
