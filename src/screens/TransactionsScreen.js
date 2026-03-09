import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import apiClient from '../api/client';
import TransactionItem from '../components/TransactionItem';
import AddTransactionModal from '../components/AddTransactionModal';
import { Plus, Filter } from 'lucide-react-native';

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('ALL'); // ALL, REVENU, DEPENSE
  const [modalVisible, setModalVisible] = useState(false);

  const fetchTransactions = async () => {
    try {
      const response = await apiClient.get('transactions/');
      setTransactions(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des transactions', error);
    }
  };

  const handleAddTransaction = async (data) => {
    try {
      await apiClient.post('transactions/', data);
      fetchTransactions();
    } catch (error) {
      console.error("Erreur lors de l'ajout", error);
      throw error;
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchTransactions().then(() => setRefreshing(false));
  }, []);

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'ALL') return true;
    return (t.type || t.type_transaction) === filter;
  });

  return (
    <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={() => setModalVisible(true)}
        >
          <Plus size={24} color="white" />
        </TouchableOpacity>
      </View>

      <AddTransactionModal 
        visible={modalVisible} 
        onClose={() => setModalVisible(false)} 
        onSuccess={handleAddTransaction}
      />

      <View style={styles.filterContainer}>
        {['ALL', 'REVENU', 'DEPENSE'].map((f) => (
          <TouchableOpacity 
            key={f} 
            onPress={() => setFilter(f)}
            style={[
              styles.filterChip, 
              filter === f && styles.activeFilterChip
            ]}
          >
            <Text style={[
              styles.filterText,
              filter === f && styles.activeFilterText
            ]}>
              {f === 'ALL' ? 'Tout' : f === 'REVENU' ? 'Revenus' : 'Dépenses'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredTransactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <TransactionItem item={item} />}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Aucune transaction trouvée</Text>
          </View>
        }
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: theme.spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  addButton: {
    backgroundColor: theme.colors.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.card,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  activeFilterChip: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterText: {
    color: theme.colors.textMuted,
    fontWeight: '600',
    fontSize: 12,
  },
  activeFilterText: {
    color: 'white',
  },
  listContent: {
    padding: theme.spacing.lg,
    paddingTop: 0,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    color: theme.colors.textMuted,
    fontSize: 16,
  },
});
