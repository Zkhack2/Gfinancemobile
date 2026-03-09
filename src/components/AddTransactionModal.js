import React, { useState } from 'react';
import { StyleSheet, View, Text, Modal, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { theme } from '../theme';
import { X } from 'lucide-react-native';
import Button from './Button';

const AddTransactionModal = ({ visible, onClose, onSuccess }) => {
  // État local pour stocker les données du formulaire avant envoi
  const [formData, setFormData] = useState({
    description: '',
    montant: '',
    type_transaction: 'DEPENSE', // Valeur par défaut
  });
  const [loading, setLoading] = useState(false); // Gère l'affichage du chargement sur le bouton

  // Fonction appelée lors de la validation du formulaire
  const handleSubmit = async () => {
    if (!formData.description || !formData.montant) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setLoading(true);
    try {
      // onSuccess sera une fonction passée par le parent qui fait l'appel API
      await onSuccess(formData);
      setFormData({ description: '', montant: '', type_transaction: 'DEPENSE' });
      onClose();
    } catch (error) {
      console.error(error);
      alert('Une erreur est survenue lors de l'ajout');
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
            <Text style={styles.title}>Nouvelle Transaction</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={theme.colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Courses supermarché"
              placeholderTextColor={theme.colors.textMuted}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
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

            <Text style={styles.label}>Type</Text>
            <View style={styles.typeContainer}>
              <TouchableOpacity 
                style={[
                  styles.typeButton, 
                  formData.type_transaction === 'DEPENSE' && styles.typeButtonActive,
                  { borderColor: theme.colors.danger }
                ]}
                onPress={() => setFormData({ ...formData, type_transaction: 'DEPENSE' })}
              >
                <Text style={[
                  styles.typeButtonText,
                  formData.type_transaction === 'DEPENSE' && styles.typeButtonTextActive
                ]}>Dépense</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.typeButton, 
                  formData.type_transaction === 'REVENU' && styles.typeButtonActive,
                  { borderColor: theme.colors.success }
                ]}
                onPress={() => setFormData({ ...formData, type_transaction: 'REVENU' })}
              >
                <Text style={[
                  styles.typeButtonText,
                  formData.type_transaction === 'REVENU' && styles.typeButtonTextActive
                ]}>Revenu</Text>
              </TouchableOpacity>
            </View>

            <Button 
              title="Ajouter la transaction" 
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
    minHeight: '60%',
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
  typeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 24,
  },
  typeButton: {
    flex: 0.48,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  typeButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  typeButtonText: {
    color: theme.colors.textMuted,
    fontWeight: '700',
    fontSize: 14,
  },
  typeButtonTextActive: {
    color: theme.colors.text,
  },
  submitButton: {
    marginTop: 20,
    marginBottom: 40,
  },
});

export default AddTransactionModal;
