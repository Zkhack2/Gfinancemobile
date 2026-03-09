import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TextInput, TouchableOpacity, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import apiClient from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import { PiggyBank, Target, Calendar } from 'lucide-react-native';

export default function BudgetsScreen() {
  const [budget, setBudget] = useState(null); // Stocke le budget actuel
  const [currentExpenses, setCurrentExpenses] = useState(0); // Dépenses totales du mois
  const [editing, setEditing] = useState(false); // Mode édition du montant
  const [newAmount, setNewAmount] = useState(''); // Nouveau montant saisi
  const [refreshing, setRefreshing] = useState(false);

  // Fonction pour récupérer les données du budget et des transactions
  const fetchBudgetData = async () => {
    try {
      const now = new Date();
      const currentMonth = now.getMonth() + 1; // Les mois commencent à 0
      const currentYear = now.getFullYear();

      // Récupérer le budget du mois en cours
      const budgetRes = await apiClient.get('budgets/');
      const currentBudget = budgetRes.data.find(b => b.mois === currentMonth && b.annee === currentYear);
      setBudget(currentBudget);
      if (currentBudget) setNewAmount(currentBudget.montant.toString());

      // Récupérer les dépenses du mois en cours
      const transRes = await apiClient.get('transactions/');
      const monthExpenses = transRes.data
        .filter(t => {
          const d = new Date(t.date || t.date_creation);
          return d.getMonth() + 1 === currentMonth && d.getFullYear() === currentYear && (t.type || t.type_transaction) === 'DEPENSE';
        })
        .reduce((sum, t) => sum + parseFloat(t.montant), 0);
      
      setCurrentExpenses(monthExpenses);
    } catch (error) {
      console.error('Erreur budget', error);
    }
  };

  useEffect(() => {
    fetchBudgetData();
  }, []);

  const handleSaveBudget = async () => {
    try {
      const now = new Date();
      const data = {
        montant: parseFloat(newAmount),
        mois: now.getMonth() + 1,
        annee: now.getFullYear()
      };

      if (budget) {
        await apiClient.put(`budgets/${budget.id}/`, data);
      } else {
        await apiClient.post('budgets/', data);
      }
      
      setEditing(false);
      fetchBudgetData();
    } catch (error) {
      alert("Erreur lors de l'enregistrement du budget");
    }
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchBudgetData().then(() => setRefreshing(false));
  }, []);

  const percentage = budget ? Math.min((currentExpenses / parseFloat(budget.montant)) * 100, 100) : 0;
  const isOverBudget = budget && currentExpenses > parseFloat(budget.montant);

  return (
    <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Budget Mensuel</Text>
        </View>

        <Card style={styles.mainCard}>
          <View style={styles.monthBadge}>
            <Calendar size={16} color={theme.colors.primary} />
            <Text style={styles.monthText}>
              {new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
            </Text>
          </View>

          {editing ? (
            <View style={styles.editContainer}>
              <Text style={styles.label}>Définir mon budget maximum (XOF)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={newAmount}
                onChangeText={setNewAmount}
                autoFocus
              />
              <View style={styles.editActions}>
                <Button title="Enregistrer" onPress={handleSaveBudget} style={{ flex: 1, marginRight: 8 }} />
                <Button title="Annuler" type="secondary" onPress={() => setEditing(false)} style={{ flex: 1 }} />
              </View>
            </View>
          ) : (
            <View style={styles.infoContainer}>
              <View style={styles.statsRow}>
                <View>
                  <Text style={styles.statLabel}>Budget total</Text>
                  <Text style={styles.statValue}>
                    {budget ? parseFloat(budget.montant).toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' }) : 'Non défini'}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setEditing(true)} style={styles.editIcon}>
                  <Target size={20} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>

              <View style={styles.progressSection}>
                <View style={styles.progressLabels}>
                  <Text style={styles.statLabel}>Dépensé : {currentExpenses.toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' })}</Text>
                  <Text style={styles.statLabel}>{Math.round(percentage)}%</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[
                    styles.progressBarFill, 
                    { width: `${percentage}%`, backgroundColor: isOverBudget ? theme.colors.danger : theme.colors.primary }
                  ]} />
                </View>
                {isOverBudget && (
                  <Text style={styles.warningText}>Attention : Budget dépassé de {(currentExpenses - parseFloat(budget.montant)).toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' })} !</Text>
                )}
              </View>
            </View>
          )}
        </Card>

        <View style={styles.tipsCard}>
          <PiggyBank size={32} color={theme.colors.warning} />
          <View style={styles.tipsContent}>
            <Text style={styles.tipTitle}>Conseil du jour</Text>
            <Text style={styles.tipText}>Essayez de limiter vos dépenses non essentielles pour rester dans votre budget ce mois-ci.</Text>
          </View>
        </View>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  mainCard: {
    padding: theme.spacing.lg,
  },
  monthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
  },
  monthText: {
    color: theme.colors.primary,
    fontWeight: 'bold',
    marginLeft: 6,
    fontSize: 14,
    textTransform: 'capitalize',
  },
  infoContainer: {
    width: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  statLabel: {
    fontSize: 14,
    color: theme.colors.textMuted,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 4,
  },
  editIcon: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  progressSection: {
    marginTop: 10,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressBarBg: {
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  warningText: {
    color: theme.colors.danger,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 8,
    textAlign: 'center',
  },
  editContainer: {
    width: '100%',
  },
  label: {
    color: theme.colors.textMuted,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: 'bold',
    borderWidth: 1,
    borderColor: theme.colors.primary,
    marginBottom: 20,
  },
  editActions: {
    flexDirection: 'row',
  },
  tipsCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    padding: 16,
    borderRadius: 16,
    marginTop: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
  },
  tipsContent: {
    flex: 1,
    marginLeft: 16,
  },
  tipTitle: {
    color: theme.colors.warning,
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 4,
  },
  tipText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    lineHeight: 18,
  }
});
