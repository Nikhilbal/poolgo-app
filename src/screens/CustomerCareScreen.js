import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, TextInput, Alert, Linking
} from 'react-native';

export default function CustomerCareScreen() {
  const [issue, setIssue] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const CATEGORIES = [
    'Ride Issue', 'Payment Problem', 'Driver Complaint',
    'App Bug', 'Safety Concern', 'Account Issue', 'Other'
  ];

  const callSupport = () => {
    Linking.openURL('tel:18001234567');
  };

  const emailSupport = () => {
    Linking.openURL('mailto:support@poolgo.in?subject=Support Request');
  };

  const openWhatsApp = () => {
    Linking.openURL('https://wa.me/919876543210?text=Hi PoolGo Support, I need help with my ride.');
  };

  const submitTicket = () => {
    if (!selectedCategory || !issue) {
      Alert.alert('Please select a category and describe your issue');
      return;
    }
    Alert.alert(
      'Ticket Submitted!',
      'Our support team will get back to you within 2 hours via email.',
      [{ text: 'OK', onPress: () => { setIssue(''); setSelectedCategory(''); } }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Help & Support</Text>
        <Text style={styles.subtitle}>We are here 24/7 for you</Text>
      </View>

      {/* Contact Options */}
      <View style={styles.contactRow}>
        <TouchableOpacity style={styles.contactCard} onPress={callSupport}>
          <Text style={styles.contactIcon}>📞</Text>
          <Text style={styles.contactLabel}>Call Us</Text>
          <Text style={styles.contactValue}>1800-123-4567</Text>
          <Text style={styles.contactFree}>Toll Free</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.contactCard} onPress={emailSupport}>
          <Text style={styles.contactIcon}>📧</Text>
          <Text style={styles.contactLabel}>Email Us</Text>
          <Text style={styles.contactValue}>support@poolgo.in</Text>
          <Text style={styles.contactFree}>24hr reply</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.contactCard} onPress={openWhatsApp}>
          <Text style={styles.contactIcon}>💬</Text>
          <Text style={styles.contactLabel}>WhatsApp</Text>
          <Text style={styles.contactValue}>+91 98765 43210</Text>
          <Text style={styles.contactFree}>Instant reply</Text>
        </TouchableOpacity>
      </View>

      {/* Safety Section */}
      <View style={styles.safetyCard}>
        <Text style={styles.safetyTitle}>🛡️ Safety Features</Text>
        <View style={styles.safetyItem}>
          <Text style={styles.safetyIcon}>🆘</Text>
          <View style={styles.safetyText}>
            <Text style={styles.safetyItemTitle}>SOS Emergency Button</Text>
            <Text style={styles.safetyItemDesc}>
              Press and hold for 3 seconds to alert emergency contacts and share live location
            </Text>
          </View>
        </View>
        <View style={styles.safetyItem}>
          <Text style={styles.safetyIcon}>📍</Text>
          <View style={styles.safetyText}>
            <Text style={styles.safetyItemTitle}>Live Location Sharing</Text>
            <Text style={styles.safetyItemDesc}>
              Share your trip location with family and friends in real time
            </Text>
          </View>
        </View>
        <View style={styles.safetyItem}>
          <Text style={styles.safetyIcon}>✅</Text>
          <View style={styles.safetyText}>
            <Text style={styles.safetyItemTitle}>Verified Users Only</Text>
            <Text style={styles.safetyItemDesc}>
              All drivers verified with Aadhaar and driving license
            </Text>
          </View>
        </View>
        <View style={styles.safetyItem}>
          <Text style={styles.safetyIcon}>⭐</Text>
          <View style={styles.safetyText}>
            <Text style={styles.safetyItemTitle}>Rating System</Text>
            <Text style={styles.safetyItemDesc}>
              Rate every ride — low rated users are removed from platform
            </Text>
          </View>
        </View>
        <View style={styles.safetyItem}>
          <Text style={styles.safetyIcon}>👮</Text>
          <View style={styles.safetyText}>
            <Text style={styles.safetyItemTitle}>24/7 Safety Team</Text>
            <Text style={styles.safetyItemDesc}>
              Dedicated safety team monitors all rides round the clock
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.sosBtn}
          onPress={() => Alert.alert(
            '🆘 SOS Activated',
            'Emergency contacts notified!\nLocation shared.\nSafety team alerted.\n\nHelp is on the way.',
            [{ text: 'I am Safe', style: 'destructive' }]
          )}
        >
          <Text style={styles.sosBtnText}>🆘 Emergency SOS</Text>
        </TouchableOpacity>
      </View>

      {/* Submit Ticket */}
      <View style={styles.ticketCard}>
        <Text style={styles.ticketTitle}>Raise a Support Ticket</Text>

        <Text style={styles.label}>Select Category</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                selectedCategory === cat && styles.categoryChipActive
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[
                styles.categoryChipText,
                selectedCategory === cat && styles.categoryChipTextActive
              ]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Describe your issue</Text>
        <TextInput
          style={styles.textarea}
          placeholder="Tell us what happened in detail..."
          value={issue}
          onChangeText={setIssue}
          multiline
          numberOfLines={4}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={submitTicket}>
          <Text style={styles.submitBtnText}>Submit Ticket</Text>
        </TouchableOpacity>
      </View>

      {/* FAQ */}
      <View style={styles.faqCard}>
        <Text style={styles.ticketTitle}>Frequently Asked Questions</Text>
        {[
          { q: 'How do I cancel a ride?', a: 'Go to Bookings → Select ride → Cancel. Free cancellation up to 10 mins before ride.' },
          { q: 'When will I get my refund?', a: 'Refunds are processed within 3-5 business days to your original payment method.' },
          { q: 'How are prices calculated?', a: 'Base fare + distance charge + time charge. Surge pricing applies during peak hours.' },
          { q: 'What if driver does not show up?', a: 'Contact support immediately. You will receive a full refund and priority booking.' },
          { q: 'How do I become a GoCaptain?', a: 'Go to Profile → Become a Driver. Complete verification in 24 hours.' },
        ].map((faq, index) => (
          <TouchableOpacity
            key={index}
            style={styles.faqItem}
            onPress={() => Alert.alert(faq.q, faq.a)}
          >
            <Text style={styles.faqQ}>{faq.q}</Text>
            <Text style={styles.faqArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#6C47FF', padding: 20, paddingTop: 50 },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  subtitle: { color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  contactRow: { flexDirection: 'row', margin: 16, gap: 10 },
  contactCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12,
    padding: 12, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  contactIcon: { fontSize: 28, marginBottom: 6 },
  contactLabel: { fontSize: 12, color: '#888', marginBottom: 4 },
  contactValue: { fontSize: 11, fontWeight: '600', color: '#333', textAlign: 'center' },
  contactFree: { fontSize: 10, color: '#6C47FF', marginTop: 4 },
  safetyCard: {
    backgroundColor: '#fff', margin: 16, marginTop: 0,
    borderRadius: 16, padding: 16,
  },
  safetyTitle: { fontSize: 17, fontWeight: 'bold', marginBottom: 14, color: '#333' },
  safetyItem: { flexDirection: 'row', marginBottom: 14, gap: 12 },
  safetyIcon: { fontSize: 24, width: 32 },
  safetyText: { flex: 1 },
  safetyItemTitle: { fontWeight: '600', color: '#333', marginBottom: 2 },
  safetyItemDesc: { color: '#888', fontSize: 13, lineHeight: 18 },
  sosBtn: {
    backgroundColor: '#ff4444', borderRadius: 12,
    padding: 16, alignItems: 'center', marginTop: 8,
  },
  sosBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  ticketCard: {
    backgroundColor: '#fff', margin: 16, marginTop: 0,
    borderRadius: 16, padding: 16,
  },
  ticketTitle: { fontSize: 17, fontWeight: 'bold', color: '#333', marginBottom: 14 },
  label: { fontSize: 13, color: '#888', marginBottom: 8, marginTop: 8 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  categoryChip: {
    paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: '#ddd',
  },
  categoryChipActive: { backgroundColor: '#6C47FF', borderColor: '#6C47FF' },
  categoryChipText: { color: '#666', fontSize: 13 },
  categoryChipTextActive: { color: '#fff' },
  textarea: {
    borderWidth: 1, borderColor: '#eee', borderRadius: 10,
    padding: 14, fontSize: 15, height: 100,
    textAlignVertical: 'top', marginBottom: 12,
  },
  submitBtn: {
    backgroundColor: '#6C47FF', borderRadius: 12,
    padding: 16, alignItems: 'center',
  },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  faqCard: {
    backgroundColor: '#fff', margin: 16, marginTop: 0,
    borderRadius: 16, padding: 16, marginBottom: 30,
  },
  faqItem: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0',
  },
  faqQ: { flex: 1, color: '#333', fontSize: 14 },
  faqArrow: { color: '#ccc', fontSize: 20 },
});