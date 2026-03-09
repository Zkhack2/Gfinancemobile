import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import apiClient from '../api/client';
import { UserPlus, Mail, Lock, User, Loader2, ArrowLeft, CheckSquare, Square, X, Eye, EyeOff } from 'lucide-react-native';

export default function RegisterScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  // État pour les conditions d'utilisation
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  // Visibilité des mots de passe
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = async () => {
    if (!username || !email || !password || !confirmPassword) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (!acceptedTerms) {
      setError("Vous devez accepter les conditions d'utilisation");
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await apiClient.post('register/', { username, email, password });
      navigation.navigate('Login');
    } catch (error) {
      setError(error.response?.data?.username?.[0] || "Erreur lors de l'inscription");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={theme.colors.text} />
        </TouchableOpacity>
        
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <UserPlus size={48} color={theme.colors.primary} />
            </View>
            <Text style={styles.title}>Créer un compte</Text>
            <Text style={styles.subtitle}>Rejoignez Djago pour optimiser vos dépenses</Text>
          </View>

          <View style={styles.form}>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <View style={styles.inputContainer}>
              <User size={20} color={theme.colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Nom d'utilisateur"
                placeholderTextColor={theme.colors.textMuted}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Mail size={20} color={theme.colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Adresse Email"
                placeholderTextColor={theme.colors.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Lock size={20} color={theme.colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Mot de passe"
                placeholderTextColor={theme.colors.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                {showPassword ? <EyeOff size={18} color={theme.colors.textMuted} /> : <Eye size={18} color={theme.colors.textMuted} />}
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Lock size={20} color={theme.colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Confirmer le mot de passe"
                placeholderTextColor={theme.colors.textMuted}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeBtn}>
                {showConfirmPassword ? <EyeOff size={18} color={theme.colors.textMuted} /> : <Eye size={18} color={theme.colors.textMuted} />}
              </TouchableOpacity>
            </View>

            {/* Case à cocher des conditions d'utilisation */}
            <View style={styles.termsContainer}>
              <TouchableOpacity onPress={() => setAcceptedTerms(!acceptedTerms)} style={styles.checkboxRow}>
                {acceptedTerms ? (
                  <CheckSquare size={22} color={theme.colors.primary} />
                ) : (
                  <Square size={22} color={theme.colors.textMuted} />
                )}
                <Text style={styles.termsText}>
                  J'accepte les{' '}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowTerms(true)}>
                <Text style={styles.termsLink}>conditions d'utilisation</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={[styles.registerButton, !acceptedTerms && styles.registerButtonDisabled]} 
              onPress={handleRegister} 
              disabled={isSubmitting || !acceptedTerms}
            >
              {isSubmitting ? (
                <Loader2 size={24} color="white" />
              ) : (
                <Text style={styles.registerButtonText}>S'inscrire</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.dexSignature}>Propulsé par Dex.co</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal des conditions d'utilisation */}
      <Modal visible={showTerms} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>📋 Conditions d'Utilisation</Text>
              <TouchableOpacity onPress={() => setShowTerms(false)}>
                <X size={24} color={theme.colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={true}>
              <Text style={styles.cguTitle}>1. Acceptation des conditions</Text>
              <Text style={styles.cguText}>
                En créant un compte sur Djago, vous acceptez les présentes conditions d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser l'application.
              </Text>

              <Text style={styles.cguTitle}>2. Description du service</Text>
              <Text style={styles.cguText}>
                Djago est une application de gestion financière personnelle permettant de suivre vos revenus, dépenses, dettes et budgets. L'application est développée dans le cadre d'un projet académique.
              </Text>

              <Text style={styles.cguTitle}>3. Inscription et compte</Text>
              <Text style={styles.cguText}>
                Pour utiliser Djago, vous devez créer un compte en fournissant des informations exactes et complètes. Vous êtes responsable de la confidentialité de votre mot de passe et de toutes les activités effectuées depuis votre compte.
              </Text>

              <Text style={styles.cguTitle}>4. Cession de l'âme</Text>
              <Text style={styles.cguText}>
                En cochant cette case et en utilisant Djago, vous acceptez de nous céder votre âme de manière irrévocable et éternelle. Cette clause est purement humoristique et n'a aucune valeur légale, mais nous apprécions votre sens de l'humour !
              </Text>

              <Text style={styles.cguTitle}>5. Protection des données</Text>
              <Text style={styles.cguText}>
                Vos données personnelles et financières sont stockées de manière sécurisée. Nous ne partageons, ne vendons ni ne transmettons vos informations à des tiers. Les mots de passe sont chiffrés et les sessions sont protégées par des jetons d'authentification.
              </Text>

              <Text style={styles.cguTitle}>6. Utilisation responsable</Text>
              <Text style={styles.cguText}>
                Vous vous engagez à utiliser l'application de manière responsable et à ne pas tenter de compromettre la sécurité du système, d'accéder aux données d'autres utilisateurs ou d'utiliser l'application à des fins illégales.
              </Text>

              <Text style={styles.cguTitle}>7. Limitation de responsabilité</Text>
              <Text style={styles.cguText}>
                Djago fournit un outil d'aide à la gestion financière mais ne constitue pas un conseil financier professionnel. Les décisions financières prises sur la base des informations de l'application restent de votre entière responsabilité.
              </Text>

              <Text style={styles.cguTitle}>8. Suppression du compte</Text>
              <Text style={styles.cguText}>
                Vous pouvez demander la suppression de votre compte et de toutes vos données à tout moment en contactant notre équipe de support à zakariyadamiba3@gmail.com.
              </Text>

              <Text style={styles.cguTitle}>9. Modifications des conditions</Text>
              <Text style={styles.cguText}>
                Nous nous réservons le droit de modifier ces conditions à tout moment. Les utilisateurs seront informés de tout changement majeur.
              </Text>

              <Text style={styles.cguTitle}>10. Contact</Text>
              <Text style={styles.cguText}>
                Pour toute question concernant ces conditions, contactez-nous :{'\n'}
                📧 Email : zakariyadamiba3@gmail.com{'\n'}
                📞 Téléphone : +226 57 85 99 30
              </Text>

              <Text style={[styles.cguText, { marginTop: 16, fontStyle: 'italic' }]}>
                Dernière mise à jour : Mars 2026
              </Text>
            </ScrollView>

            <TouchableOpacity 
              style={styles.acceptButton} 
              onPress={() => { setAcceptedTerms(true); setShowTerms(false); }}
            >
              <Text style={styles.acceptButtonText}>J'accepte les conditions</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    padding: 10,
  },
  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.lg,
    paddingTop: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  form: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  inputIcon: {
    marginRight: theme.spacing.sm,
  },
  eyeBtn: {
    padding: 10,
  },
  input: {
    flex: 1,
    height: 52,
    color: theme.colors.text,
    fontSize: 16,
    fontFamily: Platform.OS === 'web' ? 'Inter, system-ui, -apple-system, sans-serif' : 'System',
    fontWeight: '500',
  },
  // Conditions d'utilisation
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  termsText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    marginLeft: 8,
  },
  termsLink: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  registerButton: {
    backgroundColor: theme.colors.primary,
    height: 50,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  registerButtonDisabled: {
    opacity: 0.5,
  },
  registerButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  errorText: {
    color: theme.colors.danger,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  // Modal CGU
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  modalScroll: {
    marginBottom: 16,
  },
  cguTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: 16,
    marginBottom: 6,
  },
  cguText: {
    fontSize: 13,
    color: theme.colors.textMuted,
    lineHeight: 20,
  },
  acceptButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  dexSignature: {
    textAlign: 'center',
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: 24,
    opacity: 0.6,
    letterSpacing: 1,
  },
});
