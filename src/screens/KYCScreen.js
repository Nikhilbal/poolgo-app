import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator, Image
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { setKycData, setKycStatus } from '../store/userSlice';

const KYC_DOCS = [
  {
    id: 'driving_license',
    title: 'Driving License',
    icon: '🪪',
    desc: 'Front side of your driving license',
    required: true,
  },
  {
    id: 'vehicle_rc',
    title: 'Vehicle RC',
    icon: '📄',
    desc: 'Registration Certificate of your vehicle',
    required: true,
  },
  {
    id: 'vehicle_photo',
    title: 'Vehicle Photo',
    icon: '🚗',
    desc: 'Clear photo of your vehicle with number plate visible',
    required: true,
  },
  {
    id: 'selfie',
    title: 'Selfie with License',
    icon: '🤳',
    desc: 'Hold your license next to your face',
    required: false,
  },
];

export default function KYCScreen({ navigation }) {
  const [uploads, setUploads] = useState({});
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('car');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const pickImage = async (docId) => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Allow photo library access to upload documents');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets[0]) {
        setUploads(prev => ({
          ...prev,
          [docId]: result.assets[0].uri,
        }));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const takePhoto = async (docId) => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Allow camera access to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets[0]) {
        setUploads(prev => ({
          ...prev,
          [docId]: result.assets[0].uri,
        }));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const showUploadOptions = (docId) => {
    Alert.alert(
      'Upload Document',
      'Choose how to upload',
      [
        { text: 'Take Photo', onPress: () => takePhoto(docId) },
        { text: 'Choose from Gallery', onPress: () => pickImage(docId) },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const requiredDocs = KYC_DOCS.filter(d => d.required);
  const allRequiredUploaded = requiredDocs.every(d => uploads[d.id]);

  const handleSubmitKYC = async () => {
    if (!allRequiredUploaded) {
      Alert.alert('Incomplete', 'Please upload all required documents');
      return;
    }

    setLoading(true);
    try {
      // Mock API call — replace with real backend call
      await new Promise(r => setTimeout(r, 2000));

      dispatch(setKycData({
        uploads,
        vehicleNumber,
        vehicleType,
        submittedAt: new Date().toISOString(),
      }));

      // For demo — auto verify
      dispatch(setKycStatus('verified'));

      Alert.alert(
        '✅ KYC Submitted!',
        'Your documents have been verified successfully. You can now create rides.',
        [{
          text: 'Create Ride Now',
          onPress: () => navigation.replace('CreateRide'),
        }]
      );
    } catch (error) {
      Alert.alert('Submission Failed', 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  const VEHICLE_TYPES = [
    { type: 'bike', icon: '🏍️' },
    { type: 'auto', icon: '🛺' },
    { type: 'car', icon: '🚗' },
    { type: 'suv', icon: '🚙' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>KYC Verification</Text>
          <Text style={styles.headerSub}>Required to create rides</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Why KYC */}
        <View style={styles.infoBanner}>
          <Text style={styles.infoBannerIcon}>🛡️</Text>
          <View style={styles.infoBannerText}>
            <Text style={styles.infoBannerTitle}>Why KYC?</Text>
            <Text style={styles.infoBannerDesc}>
              Verified drivers build trust in the community. Your documents are encrypted and stored securely.
            </Text>
          </View>
        </View>

        {/* Vehicle Type */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Vehicle Type</Text>
          <View style={styles.vehicleRow}>
            {VEHICLE_TYPES.map(v => (
              <TouchableOpacity
                key={v.type}
                style={[styles.vehicleBtn, vehicleType === v.type && styles.vehicleBtnActive]}
                onPress={() => setVehicleType(v.type)}
              >
                <Text style={styles.vehicleIcon}>{v.icon}</Text>
                <Text style={[
                  styles.vehicleLabel,
                  vehicleType === v.type && styles.vehicleLabelActive
                ]}>
                  {v.type.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Document Upload */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Upload Documents</Text>

          {KYC_DOCS.map((doc) => (
            <View key={doc.id} style={styles.docItem}>
              <View style={styles.docHeader}>
                <Text style={styles.docIcon}>{doc.icon}</Text>
                <View style={styles.docInfo}>
                  <View style={styles.docTitleRow}>
                    <Text style={styles.docTitle}>{doc.title}</Text>
                    {doc.required && (
                      <View style={styles.requiredBadge}>
                        <Text style={styles.requiredText}>Required</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.docDesc}>{doc.desc}</Text>
                </View>
              </View>

              {uploads[doc.id] ? (
                // Uploaded preview
                <View style={styles.uploadedContainer}>
                  <Image
                    source={{ uri: uploads[doc.id] }}
                    style={styles.uploadedImage}
                    resizeMode="cover"
                  />
                  <View style={styles.uploadedOverlay}>
                    <View style={styles.uploadedCheck}>
                      <Ionicons name="checkmark-circle" size={28} color="#4CAF50" />
                      <Text style={styles.uploadedText}>Uploaded</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.reuploadBtn}
                      onPress={() => showUploadOptions(doc.id)}
                    >
                      <Text style={styles.reuploadText}>Re-upload</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                // Upload button
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={() => showUploadOptions(doc.id)}
                >
                  <Ionicons name="cloud-upload-outline" size={24} color="#6C47FF" />
                  <Text style={styles.uploadBtnText}>Tap to upload</Text>
                  <Text style={styles.uploadBtnSub}>JPG, PNG supported</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>Upload Progress</Text>
          <View style={styles.progressBar}>
            <View style={[
              styles.progressFill,
              {
                width: `${(Object.keys(uploads).length / KYC_DOCS.length) * 100}%`
              }
            ]} />
          </View>
          <Text style={styles.progressText}>
            {Object.keys(uploads).length} of {KYC_DOCS.length} documents uploaded
          </Text>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, !allRequiredUploaded && styles.submitBtnDisabled]}
          onPress={handleSubmitKYC}
          disabled={!allRequiredUploaded || loading}
        >
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#fff" />
              <Text style={styles.submitBtnText}>Verifying documents...</Text>
            </View>
          ) : (
            <>
              <Ionicons name="shield-checkmark" size={20} color="#fff" />
              <Text style={styles.submitBtnText}>
                {allRequiredUploaded ? 'Submit for Verification' : 'Upload Required Docs First'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.secureNote}>
          🔒 Your documents are encrypted and processed securely. We never share your data.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#6C47FF', paddingTop: 50,
    paddingBottom: 20, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', gap: 14,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  scroll: { flex: 1 },
  infoBanner: {
    backgroundColor: '#f0edff', margin: 16, borderRadius: 14,
    padding: 14, flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    borderLeftWidth: 4, borderLeftColor: '#6C47FF',
  },
  infoBannerIcon: { fontSize: 28 },
  infoBannerText: { flex: 1 },
  infoBannerTitle: { fontWeight: '700', color: '#6C47FF', marginBottom: 4 },
  infoBannerDesc: { color: '#666', fontSize: 13, lineHeight: 18 },
  card: {
    backgroundColor: '#fff', marginHorizontal: 16,
    marginBottom: 12, borderRadius: 16, padding: 16,
  },
  cardTitle: { fontWeight: 'bold', color: '#333', fontSize: 16, marginBottom: 14 },
  vehicleRow: { flexDirection: 'row', gap: 10 },
  vehicleBtn: {
    flex: 1, alignItems: 'center', padding: 10,
    borderRadius: 12, borderWidth: 1.5, borderColor: '#eee',
  },
  vehicleBtnActive: { borderColor: '#6C47FF', backgroundColor: '#f0edff' },
  vehicleIcon: { fontSize: 26, marginBottom: 4 },
  vehicleLabel: { fontSize: 11, color: '#888', fontWeight: '600' },
  vehicleLabelActive: { color: '#6C47FF' },
  docItem: {
    marginBottom: 20, paddingBottom: 20,
    borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0',
  },
  docHeader: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  docIcon: { fontSize: 28, width: 36 },
  docInfo: { flex: 1 },
  docTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  docTitle: { fontWeight: '600', color: '#333', fontSize: 15 },
  requiredBadge: {
    backgroundColor: '#fef3f3', paddingHorizontal: 6,
    paddingVertical: 2, borderRadius: 6,
  },
  requiredText: { color: '#e53935', fontSize: 11, fontWeight: '600' },
  docDesc: { color: '#888', fontSize: 13 },
  uploadBtn: {
    borderWidth: 2, borderColor: '#6C47FF', borderStyle: 'dashed',
    borderRadius: 12, padding: 20, alignItems: 'center', gap: 6,
    backgroundColor: '#fafafa',
  },
  uploadBtnText: { color: '#6C47FF', fontWeight: '600', fontSize: 14 },
  uploadBtnSub: { color: '#aaa', fontSize: 12 },
  uploadedContainer: { borderRadius: 12, overflow: 'hidden', height: 120 },
  uploadedImage: { width: '100%', height: '100%' },
  uploadedOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,0,0,0.45)', flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 8,
  },
  uploadedCheck: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  uploadedText: { color: '#fff', fontWeight: '600' },
  reuploadBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
  },
  reuploadText: { color: '#fff', fontSize: 12 },
  progressCard: {
    backgroundColor: '#fff', marginHorizontal: 16,
    marginBottom: 12, borderRadius: 16, padding: 16,
  },
  progressTitle: { fontWeight: '600', color: '#333', marginBottom: 10 },
  progressBar: {
    height: 8, backgroundColor: '#f0f0f0',
    borderRadius: 4, overflow: 'hidden', marginBottom: 8,
  },
  progressFill: {
    height: '100%', backgroundColor: '#6C47FF', borderRadius: 4,
  },
  progressText: { color: '#888', fontSize: 12 },
  submitBtn: {
    backgroundColor: '#6C47FF', marginHorizontal: 16,
    borderRadius: 14, padding: 16, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 8,
    marginBottom: 12,
  },
  submitBtnDisabled: { backgroundColor: '#c5b8f5' },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  loadingRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  secureNote: {
    color: '#aaa', fontSize: 12, textAlign: 'center',
    marginHorizontal: 24, marginBottom: 30, lineHeight: 18,
  },
});