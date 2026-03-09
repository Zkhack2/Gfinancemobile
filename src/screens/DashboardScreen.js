import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, RefreshControl, Dimensions, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import apiClient from '../api/client';
import { Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, CreditCard } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const StatCard = ({ title, amount, icon: Icon, color, trend }) => (
  <View style={styles.statCard}>
    <View style={[styles.iconBadge, { backgroundColor: `${color}20` }]}>
      <Icon size={24} color={color} />
    </View>
    <View style={styles.statTextContainer}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statAmount, { color: theme.colors.text }]}>
        {amount.toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' })}
      </Text>
      {trend && (
        <View style={styles.trendContainer}>
          {trend > 0 ? <ArrowUpRight size={14} color={theme.colors.success} /> : <ArrowDownRight size={14} color={theme.colors.danger} />}
          <Text style={[styles.trendText, { color: trend > 0 ? theme.colors.success : theme.colors.danger }]}>
            {Math.abs(trend)}% vs mois dernier
          </Text>
        </View>
      )}
    </View>
  </View>
);

export default function DashboardScreen() {
  console.log('DashboardScreen - Render Started');
  const [data, setData] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
    recentTransactions: [],
  });
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const response = await apiClient.get('transactions/');
      const transactions = response.data;
      
      const income = transactions
        .filter(t => t.type === 'REVENU')
        .reduce((sum, t) => sum + parseFloat(t.montant), 0);
      
      const expenses = transactions
        .filter(t => t.type === 'DEPENSE')
        .reduce((sum, t) => sum + parseFloat(t.montant), 0);

      setData({
        balance: income - expenses,
        income,
        expenses,
        recentTransactions: transactions.slice(0, 5),
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des données', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchData().then(() => setRefreshing(false));
  }, []);

  return (
    <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Bonjour 👋</Text>
          <Text style={styles.headerSubtitle}>Voici l'état de vos finances</Text>
        </View>

        {/* Carte de Solde Principal */}
        <LinearGradient 
          colors={[theme.colors.primary, theme.colors.secondary]} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1 }}
          style={styles.mainCard}
        >
          <View style={styles.mainCardContent}>
            <Text style={styles.mainCardLabel}>Solde Total actuelle</Text>
            <Text style={styles.mainCardAmount}>
              {data.balance.toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' })}
            </Text>
            <View style={styles.mainCardChips}>
              <View style={styles.chip}>
                <TrendingUp size={16} color="white" />
                <Text style={styles.chipText}>Revenus</Text>
              </View>
            </View>
          </View>
          <View style={styles.mainCardIcon}>
            <Wallet size={80} color="rgba(255, 255, 255, 0.2)" />
          </View>
        </LinearGradient>

        <View style={styles.statsRow}>
          <StatCard 
            title="Entrées" 
            amount={data.income} 
            icon={TrendingUp} 
            color={theme.colors.success}
            trend={12}
          />
          <StatCard 
            title="Sorties" 
            amount={data.expenses} 
            icon={TrendingDown} 
            color={theme.colors.danger}
            trend={-5}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transactions Récentes</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>Tout voir</Text>
          </TouchableOpacity>
        </View>

        {data.recentTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <CreditCard size={48} color={theme.colors.textMuted} />
            <Text style={styles.emptyText}>Aucune transaction récente</Text>
          </View>
        ) : (
          data.recentTransactions.map((item, index) => (
            <View key={item.id || index} style={styles.transactionItem}>
              <View style={[styles.transactionIcon, { backgroundColor: item.type === 'REVENU' ? `${theme.colors.success}20` : `${theme.colors.danger}20` }]}>
                {item.type === 'REVENU' ? <ArrowDownRight size={20} color={theme.colors.success} /> : <ArrowUpRight size={20} color={theme.colors.danger} />}
              </View>
              <View style={styles.transactionInfo}>
                <Text style={styles.transactionLabel}>{item.description || item.categorie}</Text>
                <Text style={styles.transactionDate}>{new Date(item.date).toLocaleDateString('fr-FR')}</Text>
              </View>
              <Text style={[styles.transactionAmount, { color: item.type === 'REVENU' ? theme.colors.success : theme.colors.danger }]}>
                {item.type === 'REVENU' ? '+' : '-'} {Math.abs(item.montant).toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' })}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingTop: 60,
  },
  header: {
    marginBottom: theme.spacing.xl,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  headerSubtitle: {
    fontSize: 16,
    color: theme.colors.textMuted,
    marginTop: 4,
  },
  mainCard: {
    height: 180,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    overflow: 'hidden',
  },
  mainCardContent: {
    flex: 1,
    zIndex: 1,
  },
  mainCardLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    fontWeight: '500',
  },
  mainCardAmount: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  mainCardChips: {
    flexDirection: 'row',
  },
  chip: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  mainCardIcon: {
    position: 'absolute',
    right: -20,
    bottom: -10,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xl,
  },
  statCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    width: (width - theme.spacing.lg * 2 - theme.spacing.md) / 2,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  statTextContainer: {
    flex: 1,
  },
  statTitle: {
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  statAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontSize: 10,
    marginLeft: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  seeAll: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  transactionItem: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  transactionIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  transactionDate: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: theme.colors.textMuted,
  },
  emptyText: {
    color: theme.colors.textMuted,
    marginTop: theme.spacing.md,
    fontSize: 16,
  },
});
