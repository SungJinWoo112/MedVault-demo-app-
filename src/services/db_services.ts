import { collection, query, where, getDocs, addDoc, updateDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { UserProfile, MedicalRecord, AccessRule, MedicineReminder, UserRole } from '../types';

export const profileService = {
  async getProfile(uid: string): Promise<UserProfile | null> {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap.data() as UserProfile) : null;
  },

  async createProfile(profile: Partial<UserProfile>): Promise<void> {
    if (!profile.uid) throw new Error('UID is required');
    await setDoc(doc(db, 'users', profile.uid), {
      ...profile,
      createdAt: new Date().toISOString(),
    });
  },
};

export const recordService = {
  async getPatientRecords(patientId: string): Promise<MedicalRecord[]> {
    const q = query(collection(db, 'records'), where('patientId', '==', patientId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicalRecord));
  },

  async addRecord(record: Omit<MedicalRecord, 'id' | 'createdAt'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'records'), {
      ...record,
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  },
};

export const accessService = {
  async grantAccess(rule: Omit<AccessRule, 'id' | 'createdAt'>): Promise<void> {
    const id = `${rule.doctorId}_${rule.patientId}`;
    await setDoc(doc(db, 'accessControl', id), {
      ...rule,
      id,
      createdAt: new Date().toISOString(),
    });
  },

  async revokeAccess(patientId: string, doctorId: string): Promise<void> {
    // In a real app we'd delete, here we can just update or delete
    // For MVP, we'll assume a direct ID
    const id = `${doctorId}_${patientId}`;
    // delete code...
  }
};

export const reminderService = {
    async getReminders(userId: string): Promise<MedicineReminder[]> {
      const q = query(collection(db, 'reminders'), where('userId', '==', userId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicineReminder));
    },
  
    async addReminder(reminder: Omit<MedicineReminder, 'id' | 'createdAt'>): Promise<string> {
      const docRef = await addDoc(collection(db, 'reminders'), {
        ...reminder,
        createdAt: new Date().toISOString(),
      });
      return docRef.id;
    },
};
