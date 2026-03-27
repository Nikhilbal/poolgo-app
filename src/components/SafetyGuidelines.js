import React from 'react';
import {
  View, Text, StyleSheet, Modal,
  TouchableOpacity, ScrollView
} from 'react-native';

const GUIDELINES = {
  car: [
    { icon: '🪑', title: 'Wear Seatbelt', desc: 'All passengers must wear seatbelts at all times.' },
    { icon: '📵', title: 'No Phone While Driving', desc: 'Driver must not use phone while driving.' },
    { icon: '🚭', title: 'No Smoking', desc: 'Smoking strictly prohibited inside the vehicle.' },
    { icon: '🤝', title: 'Be Respectful', desc: 'Treat all co-passengers with respect.' },
    { icon: '📍', title: 'Share Location', desc: 'Share your live trip location with a trusted contact.' },
    { icon: '⏰', title: 'Be On Time', desc: 'Arrive at pickup point 5 minutes early.' },
  ],
  bike: [
    { icon: '⛑️', title: 'Helmet Mandatory', desc: 'BOTH rider and pillion MUST wear ISI certified helmets. No helmet = No ride.' },
    { icon: '🚦', title: 'Follow Traffic Rules', desc: 'Strictly follow all traffic signals and speed limits.' },
    { icon: '👗', title: 'Appropriate Clothing', desc: 'Wear full-length clothes. No loose garments that can get tangled.' },
    { icon: '📵', title: 'No Phone While Riding', desc: 'Never use phone while riding. Use earphones if needed.' },
    { icon: '🛣️', title: 'Lane Discipline', desc: 'Always ride in designated lanes. No rash riding.' },
    { icon: '🌙', title: 'Night Safety', desc: 'Use headlights and reflectors during night rides.' },
  ],
  auto: [
    { icon: '🤝', title: 'Agree on Fare', desc: 'Confirm fare before starting the ride to avoid disputes.' },
    { icon: '📍', title: 'Share Location', desc: 'Share your live trip location with family or friends.' },
    { icon: '🚭', title: 'No Smoking', desc: 'No smoking inside the auto.' },
    { icon: '⏰', title: 'Be On Time', desc: 'Arrive at pickup on time to avoid inconvenience.' },
  ],
  general: [
    { icon: '🆘', title: 'SOS Feature', desc: 'Use the SOS button in case of emergency. It alerts your contacts instantly.' },
    { icon: '⭐', title: 'Rate Your Ride', desc: 'Always rate your ride after completion to keep the community safe.' },
    { icon: '📞', title: 'Emergency: 112', desc: 'Call 112 for police, ambulance, or fire emergency.' },
    { icon: '🚫', title: 'Report Issues', desc: 'Report unsafe behavior to PoolGo support immediately.' },
  ],
};

export default function SafetyGuidelines({
  visible, onAccept, onClose, vehicleType = 'car', isDriver = false
}) {
  const specific = GUIDELINES[vehicleType] || GUIDELINES.car;
  const general = GUIDELINES.general;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>🛡️ Safety Guidelines</Text>
          <Text style={styles.subtitle}>
            Please read and acknowledge before {isDriver ? 'creating' : 'joining'} the ride
          </Text>

          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            {/* Vehicle specific */}
            <Text style={styles.sectionTitle}>
              {vehicleType === 'bike' ? '🏍️ Bike Safety Rules' :
               vehicleType === 'auto' ? '🛺 Auto Guidelines' :
               '🚗 Car Guidelines'}
            </Text>

            {specific.map((item, i) => (
              <View key={i} style={styles.item}>
                <Text style={styles.itemIcon}>{item.icon}</Text>
                <View style={styles.itemText}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}

            {/* Bike helmet warning */}
            {vehicleType === 'bike' && (
              <View style={styles.helmetWarning}>
                <Text style={styles.helmetWarningText}>
                  ⛑️ HELMET IS MANDATORY — Rides will be cancelled if either party is not wearing a helmet. No exceptions.
                </Text>
              </View>
            )}

            {/* General */}
            <Text style={styles.sectionTitle}>📋 General Rules</Text>
            {general.map((item, i) => (
              <View key={i} style={styles.item}>
                <Text style={styles.itemIcon}>{item.icon}</Text>
                <View style={styles.itemText}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}

            {/* Cancellation policy */}
            <View style={styles.policyBox}>
              <Text style={styles.policyTitle}>⚠️ Cancellation Policy</Text>
              <Text style={styles.policyText}>
                • Cancelling more than 2 rides in 24 hours will temporarily block your account from creating new rides for 24 hours.{'\n'}
                • Repeated cancellations may result in permanent account suspension.{'\n'}
                • Free cancellation allowed up to 10 minutes before ride start time.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.declineBtn} onPress={onClose}>
              <Text style={styles.declineBtnText}>Decline</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.acceptBtn} onPress={onAccept}>
              <Text style={styles.acceptBtnText}>I Agree & Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, maxHeight: '90%',
  },
  title: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  subtitle: { color: '#888', fontSize: 14, marginBottom: 16 },
  scroll: { maxHeight: 460 },
  sectionTitle: {
    fontSize: 15, fontWeight: '700',
    color: '#6C47FF', marginTop: 12, marginBottom: 10,
  },
  item: {
    flexDirection: 'row', gap: 12,
    marginBottom: 12, alignItems: 'flex-start',
  },
  itemIcon: { fontSize: 22, width: 30 },
  itemText: { flex: 1 },
  itemTitle: { fontWeight: '600', color: '#333', marginBottom: 2 },
  itemDesc: { color: '#666', fontSize: 13, lineHeight: 18 },
  helmetWarning: {
    backgroundColor: '#fff3e0', borderRadius: 10,
    padding: 12, marginVertical: 8,
    borderLeftWidth: 4, borderLeftColor: '#FF9800',
  },
  helmetWarningText: { color: '#e65100', fontWeight: '600', fontSize: 13 },
  policyBox: {
    backgroundColor: '#fef3f3', borderRadius: 10,
    padding: 12, marginVertical: 8,
    borderLeftWidth: 4, borderLeftColor: '#FF4444',
  },
  policyTitle: { fontWeight: '700', color: '#c62828', marginBottom: 6 },
  policyText: { color: '#666', fontSize: 13, lineHeight: 20 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 14 },
  declineBtn: {
    flex: 1, padding: 16, borderRadius: 12,
    borderWidth: 1, borderColor: '#ddd', alignItems: 'center',
  },
  declineBtnText: { color: '#666', fontWeight: '600' },
  acceptBtn: {
    flex: 2, backgroundColor: '#6C47FF',
    padding: 16, borderRadius: 12, alignItems: 'center',
  },
  acceptBtnText: { color: '#fff', fontWeight: '600' },
});