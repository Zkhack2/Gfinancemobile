import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react-native';
import { theme } from '../theme';

const TransactionItem = ({ item }) => {
  const isIncome = item.type === 'REVENU' || item.type_transaction === 'REVENU';
  const amount = parseFloat(item.montant);
  const date = new Date(item.date || item.date_creation).toLocaleDateString('fr-FR');
  const label = item.description || item.categorie || 'Transaction';

  return (
    <View style={styles.container}>
      <View style={[
        styles.iconContainer, 
        { backgroundColor: isIncome ? `${theme.colors.success}20` : `${theme.colors.danger}20` }
      ]}>
        {isIncome ? (
          <ArrowDownRight size={20} color={theme.colors.success} />
        ) : (
          <ArrowUpRight size={20} color={theme.colors.danger} />
        )}
      </View>
      
      <View style={styles.info}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      
      <Text style={[
        styles.amount, 
        { color: isIncome ? theme.colors.success : theme.colors.danger }
      ]}>
        {isIncome ? '+' : '-'} {Math.abs(amount).toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' })}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  date: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
  },
});

export default TransactionItem;
