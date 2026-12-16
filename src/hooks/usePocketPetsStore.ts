import { useState, useEffect, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  deleteDoc,
  updateDoc,
  writeBatch,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  STARTER_TRANSACTIONS,
  TransactionItem,
} from '../data/pocketPetsData';

const LOCAL_TX_KEY = 'pocketpets_transactions_v1';
const LOCAL_PROFILE_KEY = 'pocketpets_profile_v1';

interface LocalProfile {
  equippedPigForm: string;
  equippedMonkeyForm: string;
}

function loadLocalTransactions(): TransactionItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_TX_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return STARTER_TRANSACTIONS;
}

function loadLocalProfile(): LocalProfile {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.equippedPigForm && parsed.equippedMonkeyForm) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    equippedPigForm: 'pig_office',
    equippedMonkeyForm: 'monkey_cyber',
  };
}

export function usePocketPetsStore() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [transactions, setTransactions] = useState<TransactionItem[]>(loadLocalTransactions);
  const [equippedPigForm, setEquippedPigForm] = useState<string>(
    () => loadLocalProfile().equippedPigForm
  );
  const [equippedMonkeyForm, setEquippedMonkeyForm] = useState<string>(
    () => loadLocalProfile().equippedMonkeyForm
  );

  // Save local state whenever signed out
  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LOCAL_TX_KEY, JSON.stringify(transactions));
        localStorage.setItem(
          LOCAL_PROFILE_KEY,
          JSON.stringify({ equippedPigForm, equippedMonkeyForm })
        );
      } catch {
        // ignore storage quota errors
      }
    }
  }, [transactions, equippedPigForm, equippedMonkeyForm, user]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Bootstrap user doc & subscribe to Firestore when signed in
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;
    let unsubProfile: (() => void) | undefined;
    let unsubTx: (() => void) | undefined;
    let cancelled = false;

    async function initAndSubscribe() {
      setSyncing(true);
      const userDocRef = doc(db, 'users', uid);
      try {
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          await setDoc(userDocRef, {
            uid,
            equippedPigForm,
            equippedMonkeyForm,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        if (!cancelled) {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
        }
      }

      const txColPath = `users/${uid}/transactions`;
      try {
        const existingTxSnap = await getDocs(
          query(
            collection(db, txColPath),
            where('ownerId', '==', uid),
            limit(5)
          )
        );
        if (existingTxSnap.empty) {
          const batch = writeBatch(db);
          const seedList = transactions.length > 0 ? transactions : STARTER_TRANSACTIONS;
          for (const tx of seedList) {
            const safeId = tx.id.replace(/[^a-zA-Z0-9_-]/g, '-');
            const ref = doc(db, txColPath, safeId);
            batch.set(ref, {
              ...tx,
              id: safeId,
              ownerId: uid,
              createdAt: serverTimestamp(),
            });
          }
          await batch.commit();
        }
      } catch (err) {
        if (!cancelled) {
          handleFirestoreError(err, OperationType.WRITE, txColPath);
        }
      }

      if (cancelled) return;

      unsubProfile = onSnapshot(
        userDocRef,
        (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (typeof data.equippedPigForm === 'string') {
              setEquippedPigForm(data.equippedPigForm);
            }
            if (typeof data.equippedMonkeyForm === 'string') {
              setEquippedMonkeyForm(data.equippedMonkeyForm);
            }
          }
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, `users/${uid}`);
        }
      );

      const txQuery = query(
        collection(db, txColPath),
        where('ownerId', '==', uid),
        orderBy('dateKey', 'desc'),
        limit(200)
      );

      unsubTx = onSnapshot(
        txQuery,
        (snapshot) => {
          const items: TransactionItem[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              type: data.type === 'income' ? 'income' : 'expense',
              category: String(data.category || ''),
              title: String(data.title || ''),
              amount: Number(data.amount || 0),
              monthKey: String(data.monthKey || '2026-12'),
              dateKey: String(data.dateKey || '2026-12-15'),
              dateLabel: String(data.dateLabel || 'Today · Dec 15'),
              timeLabel: String(data.timeLabel || '12:00 PM'),
              petFormLabel: String(data.petFormLabel || ''),
              icon: String(data.icon || 'pets'),
            };
          });
          setTransactions(items);
          setSyncing(false);
        },
        (err) => {
          setSyncing(false);
          handleFirestoreError(err, OperationType.LIST, txColPath);
        }
      );
    }

    initAndSubscribe();

    return () => {
      cancelled = true;
      if (unsubProfile) unsubProfile();
      if (unsubTx) unsubTx();
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled';
      setAuthError(msg);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    try {
      await signOut(auth);
      setTransactions(loadLocalTransactions());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-out failed';
      setAuthError(msg);
    }
  }, []);

  const addTransaction = useCallback(
    async (tx: Omit<TransactionItem, 'id'>) => {
      const id = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const newTx: TransactionItem = { ...tx, id };

      if (user) {
        const path = `users/${user.uid}/transactions/${id}`;
        try {
          await setDoc(doc(db, `users/${user.uid}/transactions`, id), {
            ...newTx,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      } else {
        setTransactions((prev) => [newTx, ...prev]);
      }
      return newTx;
    },
    [user]
  );

  const deleteTransaction = useCallback(
    async (txId: string) => {
      if (user) {
        const path = `users/${user.uid}/transactions/${txId}`;
        try {
          await deleteDoc(doc(db, `users/${user.uid}/transactions`, txId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      } else {
        setTransactions((prev) => prev.filter((t) => t.id !== txId));
      }
    },
    [user]
  );

  const equipPetForm = useCallback(
    async (pet: 'pig' | 'monkey', formId: string) => {
      if (pet === 'pig') {
        setEquippedPigForm(formId);
      } else {
        setEquippedMonkeyForm(formId);
      }

      if (user) {
        const path = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            ...(pet === 'pig'
              ? { equippedPigForm: formId }
              : { equippedMonkeyForm: formId }),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [user]
  );

  return {
    user,
    authReady,
    syncing,
    authError,
    transactions,
    equippedPigForm,
    equippedMonkeyForm,
    signInWithGoogle,
    signOutUser,
    addTransaction,
    deleteTransaction,
    equipPetForm,
  };
}
