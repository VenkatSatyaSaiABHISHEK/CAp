import { doc, setDoc, getDoc, updateDoc, collection, addDoc } from 'firebase/firestore';
import { db } from './firebase';
import { User } from 'firebase/auth';
import type { PlantDevice } from './thingSpeakService';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  isFirstLogin: boolean;
  createdAt: number;
  plants: string[];
}

/**
 * Get or create user profile
 */
export const getOrCreateUserProfile = async (user: User): Promise<UserProfile> => {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return userSnap.data() as UserProfile;
  } else {
    // Create new user profile on first login
    const newProfile: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'User',
      isFirstLogin: true,
      createdAt: Date.now(),
      plants: [],
    };

    // Only add photoURL if it exists (Firestore doesn't allow undefined values)
    if (user.photoURL) {
      newProfile.photoURL = user.photoURL;
    }

    await setDoc(userRef, newProfile);
    return newProfile;
  }
};

/**
 * Mark first login as complete
 */
export const completeFirstLogin = async (userId: string): Promise<void> => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    isFirstLogin: false,
  });
};

/**
 * Get user profile
 */
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return userSnap.data() as UserProfile;
  }
  return null;
};

/**
 * Add plant to user's profile
 */
export const addPlantToUser = async (userId: string, plantId: string): Promise<void> => {
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    const plants = userSnap.data().plants || [];
    if (!plants.includes(plantId)) {
      await updateDoc(userRef, {
        plants: [...plants, plantId],
      });
    }
  }
};

/**
 * Add a plant device (ThingSpeak integration)
 */
export const addPlant = async (userId: string, device: PlantDevice): Promise<string> => {
  try {
    // Add to plants subcollection
    const plantsRef = collection(db, 'users', userId, 'plants');
    const plantRef = await addDoc(plantsRef, {
      ...device,
      addedAt: Date.now(),
    });

    // Mark first login as complete
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      isFirstLogin: false,
    });

    return plantRef.id;
  } catch (error) {
    console.error('Error adding plant:', error);
    throw error;
  }
};

export const userService = {
  getOrCreateUserProfile,
  completeFirstLogin,
  getUserProfile,
  addPlantToUser,
  addPlant,
};
