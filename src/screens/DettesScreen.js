import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import apiClient from '../api/client';
import Card from '../components/Card';
import AddDetteModal from '../components/AddDetteModal';
import { WalletCards, AlertCircle, CheckCircle2, Clock, Plus } from 'lucide-react-native';

export default function DettesScreen() {
  const [dettes, setDettes] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const fetchDettes = async () => {
    try {
      const response = await apiClient.get('dettes/');
      setDettes(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des dettes', error);
    }
  };

  const handleAddDette = async (data) => {
    try {
      await apiClient.post('dettes/', data);
      fetchDettes();
    } catch (error) {
      console.error('Erreur lors de l'ajout', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchDettes();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchDettes().then(() => setRefreshing(false));
  }, []);

  const toggleStatus = async (dette) => {
    try {
      await apiClient.patch(`dettes/${dette.id}/`, { est_rembourse: !dette.est_rembourse });
      fetchDettes();
    } catch (error) {
      console.error(error);
    }
  };

  const isOverdue = (dateString, isResolved) => {
    if (!dateString || isResolved) return false;
    return new Date(dateString) < new Date();
  };

  return (
    <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Dettes & Créances</Text>
          <TouchableOpacity 
            style={styles.addButton} 
            onPress={() => setModalVisible(true)}
          >
            <Plus size={24} color="white" />
          </TouchableOpacity>
        </View>

        <AddDetteModal 
          visible={modalVisible} 
          onClose={() => setModalVisible(false)} 
          onSuccess={handleAddDette} 
        />

        {dettes.length === 0 ? (
          <View style={styles.emptyState}>
            <WalletCards size={48} color={theme.colors.textMuted} />
            <Text style={styles.emptyText}>Aucune dette enregistrée</Text>
          </View>
        ) : (
          dettes.map((item) => {
            const enRetard = isOverdue(item.date_echeance, item.est_rembourse);
            return (
              <Card key={item.id} style={enRetard && !item.est_rembourse ? styles.overdueCard : null}>
                <View style={styles.detteHeader}>
                  <View>
                    <Text style={styles.tiers}>{item.creancier_ou_debiteur}</Text>
                    <Text style={styles.description}>{item.description || 'Pas de description'}</Text>
                  </View>
                  <Text style={[styles.amount, { color: item.est_rembourse ? theme.colors.success : theme.colors.text }]}>
                    {parseFloat(item.montant).toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' })}
                  </Text>
                </View>

                <View style={styles.footer}>
                  <View style={styles.statusBadge}>
                    {item.est_rembourse ? (
                      <CheckCircle2 size={14} color={theme.colors.success} />
                    ) : enRetard ? (
                      <AlertCircle size={14} color={theme.colors.danger} />
                    ) : (
                      <Clock size={14} color={theme.colors.warning} />
                    )}
                    <Text style={[
                      styles.statusText, 
                      { color: item.est_rembourse ? theme.colors.success : (enRetard ? theme.colors.danger : theme.colors.warning) }
                    ]}>
                      {item.est_rembourse ? 'Remboursé' : (enRetard ? 'En retard' : 'En cours')}
                    </Text>
                  </View>

                  <TouchableOpacity 
                    onPress={() => toggleStatus(item)}
                    style={[styles.actionButton, { backgroundColor: item.est_rembourse ? theme.colors.surface : theme.colors.primary }]}
                  >
                    <Text style={styles.actionButtonText}>
                      {item.est_rembourse ? 'Annuler' : 'Régler'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </Card>
            );
          })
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  detteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  tiers: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  description: {
    fontSize: 14,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  overdueCard: {
    borderColor: `${theme.colors.danger}40`,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    color: theme.colors.textMuted,
    fontSize: 16,
    marginTop: theme.spacing.md,
  },
});
