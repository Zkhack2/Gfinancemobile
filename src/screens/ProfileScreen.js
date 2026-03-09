import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import { User, LogOut, ChevronRight, Bell, Shield, HelpCircle, FileText } from 'lucide-react-native';
import apiClient from '../api/client';

const ProfileItem = ({ icon: Icon, title, onPress, color = theme.colors.text }) => (
  <TouchableOpacity style={styles.profileItem} onPress={onPress}>
    <View style={styles.profileItemLeft}>
      <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
        <Icon size={20} color={color} />
      </View>
      <Text style={[styles.profileItemTitle, { color }]}>{title}</Text>
    </View>
    <ChevronRight size={20} color={theme.colors.textMuted} />
  </TouchableOpacity>
);

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleExportCSV = async () => {
    try {
      // Dans une version de production, on utiliserait expo-sharing
      // Ici on simule ou on prépare l'appel
      alert('Préparation de l\'exportation CSV... (Cette fonction nécessite expo-sharing en production)');
      const response = await apiClient.get('export-transactions-csv/');
      console.log('Données CSV reçues');
    } catch (error) {
      console.error('Erreur export', error);
    }
  };

  return (
    <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Mon Profil</Text>
        </View>

        <View style={styles.userCard}>
          <View style={styles.avatarContainer}>
            <User size={40} color="white" />
          </View>
          <Text style={styles.userName}>{user?.username || 'Utilisateur'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
        </View>

        <Text style={styles.sectionTitle}>Paramètres</Text>
        <Card style={styles.menuCard}>
          <ProfileItem icon={Bell} title="Notifications" onPress={() => {}} />
          <ProfileItem icon={Shield} title="Sécurité et Confidentialité" onPress={() => {}} />
          <ProfileItem icon={HelpCircle} title="Aide et Support" onPress={() => {}} />
        </Card>

        <Text style={styles.sectionTitle}>Compte</Text>
        <Card style={styles.menuCard}>
          <ProfileItem 
            icon={FileText} 
            title="Exporter mes données (CSV)" 
            onPress={handleExportCSV} 
          />
          <ProfileItem 
            icon={LogOut} 
            title="Déconnexion" 
            onPress={logout} 
            color={theme.colors.danger} 
          />
        </Card>

        <Text style={styles.versionText}>Version 1.0.0</Text>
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
  userCard: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  userEmail: {
    fontSize: 14,
    color: theme.colors.textMuted,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.sm,
    marginLeft: 4,
  },
  menuCard: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: theme.spacing.xl,
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  profileItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  profileItemTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  versionText: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    fontSize: 12,
    marginTop: theme.spacing.md,
  }
});
