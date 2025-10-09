import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';

const EnhancedInput = ({ label, error, ...props }) => {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput style={styles.input} {...props} />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.lg },
  label: { fontSize: Typography.fontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.sm },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: Spacing.lg, fontSize: Typography.fontSize.base },
  error: { fontSize: Typography.fontSize.sm, color: Colors.error, marginTop: Spacing.sm }
});

export default EnhancedInput;
