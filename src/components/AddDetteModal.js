import React, { useState } from 'react';
import { StyleSheet, View, Text, Modal, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { theme } from '../theme';
import { X, Calendar } from 'lucide-react-native';
import Button from './Button';

const AddDetteModal = ({ visible, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    creancier_ou_debiteur: '',
    montant: '',
    description: '',
    date_emprunt: new Date().toISOString().split('T')[0],
    date_echeance: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!formData.creancier_ou_debiteur || !formData.montant) {
      alert('Veuillez remplir les champs obligatoires');
      return;
    }

    setLoading(true);
    try {
      await onSuccess(formData);
      setFormData({
        creancier_ou_debiteur: '',
        montant: '',
        description: '',
        date_emprunt: new Date().toISOString().split('T')[0],
        date_echeance: '',
      });
      onClose();
    } catch (error) {
      console.error(error);
      alert('Erreur lors de l'ajout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContent}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Nouvelle Dette / Créance</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={theme.colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form}>
            <Text style={styles.label}>Tiers (Qui ?)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Jean Dupont"
              placeholderTextColor={theme.colors.textMuted}
              value={formData.creancier_ou_debiteur}
              onChangeText={(text) => setFormData({ ...formData, creancier_ou_debiteur: text })}
            />

            <Text style={styles.label}>Montant (XOF)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor={theme.colors.textMuted}
              keyboardType="numeric"
              value={formData.montant}
              onChangeText={(text) => setFormData({ ...formData, montant: text })}
            />

            <Text style={styles.label}>Description (Optionnel)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Détails..."
              placeholderTextColor={theme.colors.textMuted}
              multiline={true}
              numberOfLines={3}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
            />

            <Text style={styles.label}>Date d'échéance (AAAA-MM-JJ)</Text>
            <View style={styles.inputWithIcon}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="2026-12-31"
                placeholderTextColor={theme.colors.textMuted}
                value={formData.date_echeance}
                onChangeText={(text) => setFormData({ ...formData, date_echeance: text })}
              />
              <Calendar size={20} color={theme.colors.textMuted} style={styles.icon} />
            </View>

            <Button 
              title="Enregistrer" 
              onPress={handleSubmit} 
              loading={loading}
              style={styles.submitButton}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    padding: theme.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  closeButton: {
    padding: 4,
  },
  form: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textMuted,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    color: theme.colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    position: 'absolute',
    right: 16,
  },
  submitButton: {
    marginTop: 30,
    marginBottom: 40,
  },
});

export default AddDetteModal;
