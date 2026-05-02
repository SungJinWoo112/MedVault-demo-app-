export enum UserRole {
  PATIENT = 'patient',
  DOCTOR = 'doctor',
  ADMIN = 'admin',
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  bloodGroup?: string;
  diseases?: string[];
  allergies?: string[];
  medicalHistory?: MedicalHistoryItem[];
  createdAt: string;
}

export interface MedicalHistoryItem {
  id: string;
  date: string;
  event: string;
  description: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  creatorId: string;
  type: 'prescription' | 'report' | 'lab_result' | 'other';
  title: string;
  description: string;
  fileUrl?: string; // Metadata or mock URL for MVP
  fileName?: string;
  date: string;
  createdAt: string;
}

export interface AccessRule {
  id: string;
  patientId: string;
  doctorId: string;
  permissions: 'view' | 'edit';
  expiresAt: string;
  createdAt: string;
}

export interface MedicineReminder {
  id: string;
  userId: string;
  medicineName: string;
  dosage: string;
  time: string;
  frequency: string;
  active: boolean;
  createdAt: string;
}
