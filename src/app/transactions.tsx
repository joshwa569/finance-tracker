import React, { useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { TransactionContext, Transaction } from '@/context/TransactionContext';
import { useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Transactions() {
  const { transactions, deleteTransaction } = useContext(TransactionContext);
  const isDark = useColorScheme() === 'dark';

  const renderItem = ({ item }: { item: Transaction }) => {
    const isIncome = item.type === 'income';
    return (
      <View style={[styles.card, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}>
        <View style={styles.left}>
          <View style={[styles.iconBox, { backgroundColor: isIncome ? '#E6FAF5' : '#FFEBEF' }]}>
            <Ionicons name={isIncome ? 'arrow-down' : 'arrow-up'} size={20} color={isIncome ? '#00D09E' : '#FF6384'} />
          </View>
          <View style={styles.details}>
            <Text style={[styles.title, { color: isDark ? '#FFF' : '#333' }]}>{item.description}</Text>
            <Text style={styles.category}>{item.category} • {new Date(item.date).toLocaleDateString()}</Text>
          </View>
        </View>
        <View style={styles.right}>
          <Text style={[styles.amount, { color: isIncome ? '#00D09E' : '#FF6384' }]}>
            {isIncome ? '+' : '-'}${item.amount.toFixed(2)}
          </Text>
          <TouchableOpacity onPress={() => deleteTransaction(item.id)}>
            <Ionicons name="trash-outline" size={20} color="#FF6384" style={{ marginLeft: 10 }} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#121212' : '#F5F5F5' }]}>
      {transactions.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ color: isDark ? '#AAA' : '#666' }}>No transactions yet.</Text>
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, borderRadius: 12, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  left: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  details: { justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: 'bold' },
  category: { fontSize: 12, color: '#888', marginTop: 4 },
  right: { flexDirection: 'row', alignItems: 'center' },
  amount: { fontSize: 16, fontWeight: 'bold' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' }
});
