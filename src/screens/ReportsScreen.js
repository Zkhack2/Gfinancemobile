import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import apiClient from '../api/client';
import { PieChart, BarChart } from 'react-native-chart-kit';
import Card from '../components/Card';

const screenWidth = Dimensions.get('window').width;

export default function ReportsScreen() {
  const [data, setData] = useState({
    income: 0,
    expenses: 0,
    monthlyData: {
      labels: [],
      datasets: [{ data: [0] }]
    }
  });
  const [refreshing, setRefreshing] = useState(false);

  const fetchReportData = async () => {
    try {
      const response = await apiClient.get('transactions/');
      const transactions = response.data;

      // Calculer le total par type
      const income = transactions
        .filter(t => (t.type || t.type_transaction) === 'REVENU')
        .reduce((sum, t) => sum + parseFloat(t.montant), 0);
      
      const expenses = transactions
        .filter(t => (t.type || t.type_transaction) === 'DEPENSE')
        .reduce((sum, t) => sum + parseFloat(t.montant), 0);

      // Groupement par mois (6 derniers mois)
      const months = ['Jan', 'Féb', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
      const currentYear = new Date().getFullYear();
      
      const monthlyStats = {};
      transactions.forEach(t => {
        const date = new Date(t.date || t.date_creation);
        if (date.getFullYear() === currentYear) {
          const monthIdx = date.getMonth();
          if (!monthlyStats[monthIdx]) monthlyStats[monthIdx] = 0;
          if ((t.type || t.type_transaction) === 'DEPENSE') {
            monthlyStats[monthIdx] += parseFloat(t.montant);
          }
        }
      });

      const labels = [];
      const chartValues = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const mIdx = d.getMonth();
        labels.push(months[mIdx]);
        chartValues.push(monthlyStats[mIdx] || 0);
      }

      setData({
        income,
        expenses,
        monthlyData: {
          labels,
          datasets: [{ data: chartValues }]
        }
      });
    } catch (error) {
      console.error('Erreur rapport', error);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchReportData().then(() => setRefreshing(false));
  }, []);

  const chartConfig = {
    backgroundGradientFrom: theme.colors.surface,
    backgroundGradientTo: theme.colors.surface,
    color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false
  };

  const pieData = [
    {
      name: 'Revenus',
      population: data.income,
      color: theme.colors.success,
      legendFontColor: theme.colors.textMuted,
      legendFontSize: 12
    },
    {
      name: 'Dépenses',
      population: data.expenses,
      color: theme.colors.danger,
      legendFontColor: theme.colors.textMuted,
      legendFontSize: 12
    }
  ];

  return (
    <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Analyses</Text>
        </View>

        <Text style={styles.sectionTitle}>Répartition Globale</Text>
        <Card style={styles.chartCard}>
          <PieChart
            data={pieData}
            width={screenWidth - theme.spacing.lg * 2 - 20}
            height={220}
            chartConfig={chartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"15"}
            center={[10, 0]}
            absolute
          />
        </Card>

        <Text style={styles.sectionTitle}>Évolution des Dépenses (6 mois)</Text>
        <Card style={styles.chartCard}>
          <BarChart
            data={data.monthlyData}
            width={screenWidth - theme.spacing.lg * 2 - 20}
            height={220}
            yAxisLabel=""
            yAxisSuffix=" F"
            chartConfig={chartConfig}
            verticalLabelRotation={30}
            style={{ borderRadius: 16 }}
          />
        </Card>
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  chartCard: {
    alignItems: 'center',
    paddingVertical: 20,
  }
});
