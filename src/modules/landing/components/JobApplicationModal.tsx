import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/theme/ThemeProvider';

const { width } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

interface JobModalProps {
  visible: boolean;
  jobTitle: string;
  jobDepartment: string;
  onClose: () => void;
  onSubmit: () => void;
}

export default function JobApplicationModal({ visible, jobTitle, jobDepartment, onClose, onSubmit }: JobModalProps) {
  const { colors } = useTheme();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    experience: '',
    availability: '',
    coverLetter: '',
  });

  const handleSubmit = () => {
    if (!formData.firstName || !formData.lastName || !formData.email) {
      alert('Please fill in all required fields');
      return;
    }
    onSubmit();
    onClose();
    // Reset form
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      experience: '',
      availability: '',
      coverLetter: '',
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modal, { backgroundColor: '#0C1A30', borderColor: 'rgba(201,162,39,0.18)' }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={[styles.title, { color: '#FFFFFF' }]}>Apply for Position</Text>
              <Text style={[styles.department, { color: '#6E90B8' }]}>
                {jobTitle} · {jobDepartment}
              </Text>
              <Text style={[styles.company, { color: '#6E90B8' }]}>
                S&P Group of Companies Pte. Ltd.
              </Text>
            </View>
            <TouchableOpacity style={[styles.closeBtn, { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.08)' }]} onPress={onClose}>
              <Ionicons name="close" size={18} color="#6E90B8" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
            {/* Name Fields */}
            <View style={styles.formRow}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>First Name *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: '#DDE6F5' }]}
                  placeholder="John"
                  placeholderTextColor="rgba(110,144,184,0.6)"
                  value={formData.firstName}
                  onChangeText={(text) => setFormData({ ...formData, firstName: text })}
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Last Name *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: '#DDE6F5' }]}
                  placeholder="Doe"
                  placeholderTextColor="rgba(110,144,184,0.6)"
                  value={formData.lastName}
                  onChangeText={(text) => setFormData({ ...formData, lastName: text })}
                />
              </View>
            </View>

            {/* Email */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Email Address *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: '#DDE6F5' }]}
                placeholder="you@email.com"
                placeholderTextColor="rgba(110,144,184,0.6)"
                keyboardType="email-address"
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
              />
            </View>

            {/* Phone */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                style={[styles.input, { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: '#DDE6F5' }]}
                placeholder="+65 XXXX XXXX"
                placeholderTextColor="rgba(110,144,184,0.6)"
                keyboardType="phone-pad"
                value={formData.phone}
                onChangeText={(text) => setFormData({ ...formData, phone: text })}
              />
            </View>

            {/* Experience & Availability */}
            <View style={styles.formRow}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Experience</Text>
                <View style={[styles.selectWrapper, { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)' }]}>
                  <TextInput
                    style={[styles.selectInput, { color: '#DDE6F5' }]}
                    placeholder="Select…"
                    placeholderTextColor="rgba(110,144,184,0.6)"
                    value={formData.experience}
                    onChangeText={(text) => setFormData({ ...formData, experience: text })}
                  />
                  <Ionicons name="chevron-down" size={16} color="#6E90B8" />
                </View>
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Availability</Text>
                <View style={[styles.selectWrapper, { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)' }]}>
                  <TextInput
                    style={[styles.selectInput, { color: '#DDE6F5' }]}
                    placeholder="Select…"
                    placeholderTextColor="rgba(110,144,184,0.6)"
                    value={formData.availability}
                    onChangeText={(text) => setFormData({ ...formData, availability: text })}
                  />
                  <Ionicons name="chevron-down" size={16} color="#6E90B8" />
                </View>
              </View>
            </View>

            {/* Cover Letter */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Cover Letter</Text>
              <TextInput
                style={[styles.textarea, { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: '#DDE6F5' }]}
                placeholder="Tell us why you'd be a great fit…"
                placeholderTextColor="rgba(110,144,184,0.6)"
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                value={formData.coverLetter}
                onChangeText={(text) => setFormData({ ...formData, coverLetter: text })}
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit}
            >
              <Text style={styles.submitBtnText}>Submit Application →</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5,10,20,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    width: isWeb ? 600 : width - 40,
    maxWidth: 600,
    borderRadius: 22,
    borderWidth: 1,
    maxHeight: '90%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingHorizontal: 32,
    paddingTop: 32,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontFamily: Platform.OS === 'web' ? 'Georgia, serif' : undefined,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  department: {
    fontSize: 12,
    marginBottom: 2,
  },
  company: {
    fontSize: 12,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  formRow: {
    flexDirection: 'row',
    gap: 14,
  },
  formGroup: {
    flex: 1,
    marginBottom: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6E90B8',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
    fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
  },
  input: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: isWeb ? 11 : 14,
    fontSize: 14,
    fontFamily: Platform.OS === 'web' ? 'DM Sans, sans-serif' : undefined,
  },
  selectWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: isWeb ? 11 : 14,
  },
  selectInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: Platform.OS === 'web' ? 'DM Sans, sans-serif' : undefined,
  },
  textarea: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 14,
    minHeight: 110,
    fontFamily: Platform.OS === 'web' ? 'DM Sans, sans-serif' : undefined,
  },
  submitBtn: {
    width: '100%',
    borderRadius: 12,
    paddingVertical: 14,
    backgroundColor: '#C9A227',
    marginTop: 4,
    alignItems: 'center',
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#07101F',
  },
});
