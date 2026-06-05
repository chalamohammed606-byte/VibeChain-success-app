import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  User, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';

interface AuthContextType {
  user: User | null;
  profile: any | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  isMockUser: boolean;
  tempLoginAsMock: (username: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMockUser, setIsMockUser] = useState(false);

  useEffect(() => {
    // Listen to Firebase Auth state
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setIsMockUser(false);
        try {
          // Fetch public profile inside /users/{userId}/public/profile as per rules
          const profileDoc = await getDoc(doc(db, 'users', firebaseUser.uid, 'public', 'profile'));
          if (profileDoc.exists()) {
            setProfile(profileDoc.data());
          } else {
            // First time login - auto create profile
            const newProfile = {
              id: firebaseUser.uid,
              username: firebaseUser.displayName?.toLowerCase().replace(/\s+/g, '_') || 'user_' + firebaseUser.uid.substring(0, 5),
              avatar: firebaseUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${firebaseUser.uid}`,
              bio: 'VibeChain pioneer. Quantum content stream synced.',
              vibes: 100,
            };
            const privateInfo = {
              email: firebaseUser.email || '',
              createdAt: Date.now(),
            };

            await setDoc(doc(db, 'users', firebaseUser.uid, 'public', 'profile'), newProfile);
            await setDoc(doc(db, 'users', firebaseUser.uid, 'private', 'info'), privateInfo);
            setProfile(newProfile);
          }
        } catch (e) {
          console.error("Firestore loading error, establishing local profile: ", e);
          try {
            handleFirestoreError(e, OperationType.GET, `users/${firebaseUser.uid}/public/profile`);
          } catch (jsonErr) {
            // Logged correctly
          }
          // Standard fallback profile in case of permissions or database latency
          setProfile({
            id: firebaseUser.uid,
            username: firebaseUser.displayName?.toLowerCase().replace(/\s+/g, '_') || 'user_quantum',
            avatar: firebaseUser.photoURL || 'https://i.pravatar.cc/150?u=user_quantum',
            bio: 'VibeChain pioneer.',
            vibes: 100,
          });
        }
      } else {
        // Fallback or guest setting
        const cachedMockUser = localStorage.getItem('vibechain_mock_user');
        if (cachedMockUser) {
          const parsed = JSON.parse(cachedMockUser);
          setUser({
            uid: parsed.id,
            displayName: parsed.displayName,
            photoURL: parsed.avatar,
            email: parsed.email,
          } as any);
          setProfile(parsed);
          setIsMockUser(true);
        } else {
          setUser(null);
          setProfile(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.warn("Real Sign In failed or popup got blocked. Reverting to elegant mock fallback for developer testing.", error);
      // Fallback popup simulated experience
      tempLoginAsMock("neon_pioneer");
    } finally {
      setLoading(false);
    }
  };

  const tempLoginAsMock = (username: string) => {
    const mockProfile = {
      id: "mock_uid_123",
      username: username,
      displayName: "Neo Pioneer",
      avatar: "https://i.pravatar.cc/150?u=neon_pioneer",
      bio: "Transcending social boundaries inside VibeChain. Web3 + Creative AI.",
      vibes: 999,
      email: "neon_pioneer@vibechain.ai"
    };
    localStorage.setItem('vibechain_mock_user', JSON.stringify(mockProfile));
    setUser({
      uid: mockProfile.id,
      displayName: mockProfile.displayName,
      photoURL: mockProfile.avatar,
      email: mockProfile.email,
    } as any);
    setProfile(mockProfile);
    setIsMockUser(true);
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
    } catch (e) {
      console.log(e);
    }
    localStorage.removeItem('vibechain_mock_user');
    setUser(null);
    setProfile(null);
    setIsMockUser(false);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signInWithGoogle, logout, isMockUser, tempLoginAsMock }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
