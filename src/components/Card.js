import React from 'react';
import { StyleSheet, View } from 'react-native';
import { theme } from '../theme';

const Card = ({ children, style, glass = true }) => {
  return (
    <View style={[
      styles.card, 
      glass && styles.glass,
      style
    ]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  glass: {
    backgroundColor: theme.colors.card,
  }
});

export default Card;
