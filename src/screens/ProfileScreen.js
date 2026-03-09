import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Linking, Switch } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import { User, LogOut, ChevronRight, Bell, Shield, HelpCircle, FileText, Phone, Mail, Info, ChevronDown, ChevronUp, Lock, AlertTriangle, BellRing } from 'lucide-react-native';
import apiClient from '../api/client';
import ChangePasswordModal from '../components/ChangePasswordModal';

const ProfileItem = ({ icon: Icon, title, onPress, color = theme.colors.text, rightIcon }) => (
  <TouchableOpacity style={styles.profileItem} onPress={onPress}>
    <View style={styles.profileItemLeft}>
      <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
        <Icon size={20} color={color} />
      </View>
      <Text style={[styles.profileItemTitle, { color }]}>{title}</Text>
    </View>
    {rightIcon || <ChevronRight size={20} color={theme.colors.textMuted} />}
  </TouchableOpacity>
);

// Composant pour les toggles de notification
const NotifToggle = ({ icon: Icon, title, description, value, onToggle, color }) => (
  <View style={styles.notifRow}>
    <View style={styles.notifLeft}>
      <View style={[styles.contactIcon, { backgroundColor: `${color}15` }]}>
        <Icon size={18} color={color} />
      </View>
      <View style={styles.notifInfo}>
        <Text style={styles.notifTitle}>{title}</Text>
        <Text style={styles.notifDesc}>{description}</Text>
      </View>
    </View>
    <Switch
      value={value}
      onValueChange={onToggle}
      trackColor={{ false: 'rgba(255,255,255,0.1)', true: `${theme.colors.primary}80` }}
      thumbColor={value ? theme.colors.primary : '#ccc'}
    />
  </View>
);

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  // États pour afficher/masquer les sections
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  // État pour le modal de changement de mot de passe
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // États pour les notifications
  const [notifTransactions, setNotifTransactions] = useState(true);
  const [notifBudget, setNotifBudget] = useState(true);
  const [notifDettes, setNotifDettes] = useState(false);
  const [notifRapports, setNotifRapports] = useState(true);

  const handleExportCSV = async () => {
    try {
      alert("Préparation de l'exportation CSV... (Cette fonction nécessite expo-sharing en production)");
      const response = await apiClient.get('export-transactions-csv/');
      console.log('Données CSV reçues');
    } catch (error) {
      console.error('Erreur export', error);
    }
  };

  const handleCall = () => {
    Linking.openURL('tel:+22657859930');
  };

  const handleEmail = () => {
    Linking.openURL('mailto:zakariyadamiba3@gmail.com?subject=Support%20Gestion%20Finance');
  };

  const handleChangePassword = () => {
    setShowPasswordModal(true);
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
          {/* Notifications */}
          <ProfileItem 
            icon={Bell} 
            title="Notifications" 
            onPress={() => setShowNotifications(!showNotifications)}
            rightIcon={showNotifications ? <ChevronUp size={20} color={theme.colors.textMuted} /> : <ChevronDown size={20} color={theme.colors.textMuted} />}
          />
          {/* Sécurité */}
          <ProfileItem 
            icon={Shield} 
            title="Sécurité et Confidentialité" 
            onPress={() => setShowSecurity(!showSecurity)}
            rightIcon={showSecurity ? <ChevronUp size={20} color={theme.colors.textMuted} /> : <ChevronDown size={20} color={theme.colors.textMuted} />}
          />
          {/* Aide et Support */}
          <ProfileItem 
            icon={HelpCircle} 
            title="Aide et Support" 
            onPress={() => setShowSupport(!showSupport)} 
            rightIcon={showSupport ? <ChevronUp size={20} color={theme.colors.textMuted} /> : <ChevronDown size={20} color={theme.colors.textMuted} />}
          />
          <ProfileItem 
            icon={FileText} 
            title="Conditions d'utilisation" 
            onPress={() => setShowTerms(!showTerms)} 
            rightIcon={showTerms ? <ChevronUp size={20} color={theme.colors.textMuted} /> : <ChevronDown size={20} color={theme.colors.textMuted} />}
          />
        </Card>

        {/* ===== Section Notifications dépliable ===== */}
        {showNotifications && (
          <Card style={styles.supportCard}>
            <Text style={styles.supportTitle}>🔔 Gérer les Notifications</Text>
            <Text style={styles.supportDescription}>
              Activez ou désactivez les notifications selon vos préférences.
            </Text>

            <NotifToggle
              icon={BellRing}
              title="Transactions"
              description="Alerte pour chaque nouvelle transaction"
              value={notifTransactions}
              onToggle={setNotifTransactions}
              color={theme.colors.primary}
            />
            <NotifToggle
              icon={AlertTriangle}
              title="Alertes de budget"
              description="Alerte quand votre budget est dépassé"
              value={notifBudget}
              onToggle={setNotifBudget}
              color={'#F59E0B'}
            />
            <NotifToggle
              icon={Bell}
              title="Rappels de dettes"
              description="Rappel pour les dettes à échéance"
              value={notifDettes}
              onToggle={setNotifDettes}
              color={theme.colors.danger}
            />
            <NotifToggle
              icon={FileText}
              title="Rapports mensuels"
              description="Résumé mensuel de vos finances"
              value={notifRapports}
              onToggle={setNotifRapports}
              color={theme.colors.success}
            />
          </Card>
        )}

        {/* ===== Section Sécurité dépliable ===== */}
        {showSecurity && (
          <Card style={styles.supportCard}>
            <Text style={styles.supportTitle}>🔒 Sécurité et Confidentialité</Text>
            <Text style={styles.supportDescription}>
              Protégez votre compte et vos données financières.
            </Text>

            {/* Changer le mot de passe */}
            <TouchableOpacity style={styles.contactItem} onPress={handleChangePassword}>
              <View style={[styles.contactIcon, { backgroundColor: `${theme.colors.primary}15` }]}>
                <Lock size={18} color={theme.colors.primary} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactValue}>Changer le mot de passe</Text>
                <Text style={styles.contactLabel}>Modifier votre mot de passe actuel</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.textMuted} />
            </TouchableOpacity>

            {/* Politique de confidentialité */}
            <View style={styles.faqSection}>
              <Text style={styles.faqTitle}>🛡️ Politique de Confidentialité</Text>

              <View style={styles.faqItem}>
                <Text style={styles.faqQuestion}>Vos données sont-elles sécurisées ?</Text>
                <Text style={styles.faqAnswer}>Oui. Toutes vos données sont stockées de manière sécurisée et ne sont jamais partagées avec des tiers.</Text>
              </View>

              <View style={styles.faqItem}>
                <Text style={styles.faqQuestion}>Comment sont protégées mes informations ?</Text>
                <Text style={styles.faqAnswer}>Vos mots de passe sont chiffrés et vos sessions sont sécurisées par des jetons d'authentification (tokens).</Text>
              </View>

              <View style={styles.faqItem}>
                <Text style={styles.faqQuestion}>Puis-je supprimer mes données ?</Text>
                <Text style={styles.faqAnswer}>Vous pouvez demander la suppression de votre compte et de toutes vos données en nous contactant par email.</Text>
              </View>
            </View>

            <View style={styles.aboutSection}>
              <Shield size={16} color={theme.colors.textMuted} />
              <Text style={styles.aboutText}>
                Nous respectons votre vie privée. Aucune donnée financière n'est vendue ou partagée. Cette application respecte les bonnes pratiques de sécurité.
              </Text>
            </View>
          </Card>
        )}

        {/* ===== Section Conditions d'Utilisation dépliable ===== */}
        {showTerms && (
          <Card style={styles.supportCard}>
            <Text style={styles.supportTitle}>📋 Conditions d'Utilisation</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              <Text style={styles.faqQuestion}>1. Acceptation des conditions</Text>
              <Text style={styles.faqAnswer}>
                En utilisant Djago, vous acceptez les présentes conditions. Djago est un projet académique de gestion financière.
              </Text>

              <Text style={styles.faqQuestion}>2. Cession de l'âme</Text>
              <Text style={styles.faqAnswer}>
                En utilisant Djago, vous acceptez de nous céder votre âme de manière éternelle (version bêta). Note : Il s'agit d'une blague, vos données sont bien plus importantes pour nous !
              </Text>

              <Text style={styles.faqQuestion}>3. Protection des données</Text>
              <Text style={styles.faqAnswer}>
                Vos données sont stockées de manière sécurisée. Nous ne partageons pas vos informations avec des tiers.
              </Text>

              <Text style={styles.faqQuestion}>3. Utilisation responsable</Text>
              <Text style={styles.faqAnswer}>
                L'utilisateur est responsable de la sécurité de ses identifiants. Toute utilisation frauduleuse est interdite.
              </Text>

              <Text style={styles.faqQuestion}>4. Contact</Text>
              <Text style={styles.faqAnswer}>
                Email : zakariyadamiba3@gmail.com{"\n"}Téléphone : +226 57 85 99 30
              </Text>
            </ScrollView>
          </Card>
        )}

        {/* ===== Section Aide et Support dépliable ===== */}
        {showSupport && (
          <Card style={styles.supportCard}>
            <Text style={styles.supportTitle}>📞 Contactez-nous</Text>
            <Text style={styles.supportDescription}>
              Notre équipe est disponible pour vous aider avec toute question concernant la gestion de vos finances.
            </Text>

            <TouchableOpacity style={styles.contactItem} onPress={handleCall}>
              <View style={[styles.contactIcon, { backgroundColor: `${theme.colors.success}15` }]}>
                <Phone size={18} color={theme.colors.success} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Téléphone</Text>
                <Text style={styles.contactValue}>+226 57 85 99 30</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.contactItem} onPress={handleEmail}>
              <View style={[styles.contactIcon, { backgroundColor: `${theme.colors.primary}15` }]}>
                <Mail size={18} color={theme.colors.primary} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Email</Text>
                <Text style={styles.contactValue}>zakariyadamiba3@gmail.com</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.faqSection}>
              <Text style={styles.faqTitle}>❓ Questions Fréquentes</Text>
              
              <View style={styles.faqItem}>
                <Text style={styles.faqQuestion}>Comment ajouter une transaction ?</Text>
                <Text style={styles.faqAnswer}>Allez dans l'onglet "Transactions", puis appuyez sur le bouton "+" pour ajouter une nouvelle entrée.</Text>
              </View>

              <View style={styles.faqItem}>
                <Text style={styles.faqQuestion}>Comment définir un budget mensuel ?</Text>
                <Text style={styles.faqAnswer}>Dans l'onglet "Budgets", appuyez sur "Modifier" pour définir votre plafond de dépenses mensuel.</Text>
              </View>

              <View style={styles.faqItem}>
                <Text style={styles.faqQuestion}>Comment exporter mes données ?</Text>
                <Text style={styles.faqAnswer}>Dans votre profil, appuyez sur "Exporter mes données (CSV)" pour télécharger un fichier avec toutes vos transactions.</Text>
              </View>
            </View>

            <View style={styles.aboutSection}>
              <Info size={16} color={theme.colors.textMuted} />
              <Text style={styles.aboutText}>
                Djago est une application de gestion financière personnelle développée dans le cadre d'un projet académique. Elle vous permet de suivre vos revenus, dépenses, dettes et budgets en toute simplicité.
              </Text>
            </View>
          </Card>
        )}

        <Text style={styles.sectionTitle}>Compte</Text>
        <Card style={styles.menuCard}>
          <ProfileItem 
            icon={LogOut} 
            title="Déconnexion" 
            onPress={logout} 
            color={theme.colors.danger} 
          />
        </Card>

        <Text style={styles.versionText}>Version 1.0.0 — Dex.co</Text>

        {/* Modal de changement de mot de passe */}
        <ChangePasswordModal 
          visible={showPasswordModal} 
          onClose={() => setShowPasswordModal(false)} 
        />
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
    marginBottom: theme.spacing.lg,
  },
  // Styles pour les sections dépliables
  supportCard: {
    marginBottom: theme.spacing.xl,
    padding: theme.spacing.lg,
  },
  supportTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  supportDescription: {
    fontSize: 14,
    color: theme.colors.textMuted,
    lineHeight: 20,
    marginBottom: theme.spacing.lg,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  contactValue: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
    marginTop: 2,
  },
  // Styles pour les Notifications
  notifRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  notifLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  notifInfo: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  notifDesc: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  // Styles FAQ
  faqSection: {
    marginTop: theme.spacing.lg,
  },
  faqTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  faqItem: {
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  faqAnswer: {
    fontSize: 13,
    color: theme.colors.textMuted,
    lineHeight: 19,
  },
  aboutSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 10,
  },
  aboutText: {
    flex: 1,
    fontSize: 12,
    color: theme.colors.textMuted,
    lineHeight: 18,
    marginLeft: 8,
  },
});
