import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { usePortalTheme } from '@portal/context/theme';

export default function RejectWithReason({
  visible,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const { colors, radiusSm, shadows } = usePortalTheme();
  const [reason, setReason] = useState('');
  const canSubmit = reason.trim().length >= 6;
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.modal, { backgroundColor: colors.bgCard, borderColor: colors.border, borderRadius: radiusSm, ...shadows.lg }]}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Reject With Reason</Text>
          <Text style={[styles.text, { color: colors.textMuted }]}>A typed reason is required. The employee will be notified and balance will not be touched.</Text>
          <TextInput
            value={reason}
            onChangeText={setReason}
            multiline
            placeholder="Enter rejection reason"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { backgroundColor: colors.bgHover, borderColor: colors.border, color: colors.textPrimary, borderRadius: radiusSm }]}
          />
          <View style={styles.actions}>
            <TouchableOpacity onPress={onClose} style={[styles.button, { backgroundColor: colors.bgHover, borderRadius: radiusSm }]}>
              <Text style={[styles.buttonText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={!canSubmit}
              onPress={() => {
                onConfirm(reason.trim());
                setReason('');
              }}
              style={[styles.button, { backgroundColor: canSubmit ? colors.ruby : colors.bgHover, borderRadius: radiusSm }]}
            >
              <Text style={[styles.buttonText, { color: canSubmit ? '#FFFFFF' : colors.textMuted }]}>Reject</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  modal: {
    width: '100%',
    maxWidth: 460,
    borderWidth: 1,
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '900',
  },
  text: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  input: {
    marginTop: 14,
    minHeight: 100,
    borderWidth: 1,
    padding: 10,
    textAlignVertical: 'top',
    fontSize: 12,
  },
  actions: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  button: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '900',
  },
});
