import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { theme } from '../theme';
import { X, Lock, Eye, EyeOff } from 'lucide-react-native';
import apiClient from '../api/client';

// Modal pour changer le mot de passe
export default function ChangePasswordModal({ visible, onClose }) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  // Réinitialiser le formulaire
  const resetForm = () => {
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
    setLoading(false);
  };

  // Fermer le modal et réinitialiser
  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Soumettre le changement de mot de passe
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    // Validations côté client
    if (!oldPassword || !newPassword || !confirmPassword) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Le nouveau mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Les nouveaux mots de passe ne correspondent pas.');
      return;
    }

    if (oldPassword === newPassword) {
      setError('Le nouveau mot de passe doit être différent de l\'ancien.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post('change-password/', {
        old_password: oldPassword,
        new_password: newPassword,
      });
      setSuccess('Mot de passe modifié avec succès !');
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (err) {
      const msg = err.response?.data?.error || 'Erreur lors du changement de mot de passe.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* En-tête */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Lock size={20} color={theme.colors.primary} />
              <Text style={styles.title}>Changer le mot de passe</Text>
            </View>
            <TouchableOpacity onPress={handleClose}>
              <X size={24} color={theme.colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Messages d'erreur ou de succès */}
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
          {success ? (
            <View style={styles.successBox}>
              <Text style={styles.successText}>{success}</Text>
            </View>
          ) : null}

          {/* Ancien mot de passe */}
          <Text style={styles.label}>Ancien mot de passe</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Votre mot de passe actuel"
              placeholderTextColor={theme.colors.textMuted}
              secureTextEntry={!showOld}
              value={oldPassword}
              onChangeText={setOldPassword}
            />
            <TouchableOpacity onPress={() => setShowOld(!showOld)} style={styles.eyeBtn}>
              {showOld ? <EyeOff size={18} color={theme.colors.textMuted} /> : <Eye size={18} color={theme.colors.textMuted} />}
            </TouchableOpacity>
          </View>

          {/* Nouveau mot de passe */}
          <Text style={styles.label}>Nouveau mot de passe</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Minimum 6 caractères"
              placeholderTextColor={theme.colors.textMuted}
              secureTextEntry={!showNew}
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TouchableOpacity onPress={() => setShowNew(!showNew)} style={styles.eyeBtn}>
              {showNew ? <EyeOff size={18} color={theme.colors.textMuted} /> : <Eye size={18} color={theme.colors.textMuted} />}
            </TouchableOpacity>
          </View>

          {/* Confirmer le nouveau mot de passe */}
          <Text style={styles.label}>Confirmer le nouveau mot de passe</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Retapez le nouveau mot de passe"
              placeholderTextColor={theme.colors.textMuted}
              secureTextEntry={!showNew}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>

          {/* Bouton de soumission */}
          <TouchableOpacity 
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.submitText}>Modifier le mot de passe</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 420,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginLeft: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textMuted,
    marginBottom: 6,
    marginTop: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  input: {
    flex: 1,
    padding: 14,
    color: theme.colors.text,
    fontSize: 15,
  },
  eyeBtn: {
    padding: 14,
  },
  submitBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  errorBox: {
    backgroundColor: `${theme.colors.danger}20`,
    borderRadius: 10,
    padding: 12,
    marginBottom: 4,
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: 13,
    fontWeight: '500',
  },
  successBox: {
    backgroundColor: `${theme.colors.success}20`,
    borderRadius: 10,
    padding: 12,
    marginBottom: 4,
  },
  successText: {
    color: theme.colors.success,
    fontSize: 13,
    fontWeight: '500',
  },
});
