
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { auth, db, storage } from "@/lib/firebase";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as AuthUser,
  setPersistence,
  browserLocalPersistence
} from "firebase/auth";
import { 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  collection, 
  query,
  updateDoc,
  increment,
  writeBatch,
  Timestamp,
  collectionGroup,
  where
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

// Data structure interfaces
export interface UserData {
  uid: string;
  fullName: string;
  emailOrPhone: string;
  realBalance: number;
  demoBalance: number;
  avatarUrl: string;
  referralStats: ReferralStats;
  accountMode: AccountMode;
  currency: CurrencyCode;
  createdAt: Timestamp;
}

export interface ReferralStats {
  clicks: number;
  signups: number;
}

export interface Investment {
  assetId: string;
  assetName: string;
  amount: number;
  purchaseDate: string; // ISO string
}

export interface Asset {
    id: string;
    name: string;
    category: "Currencies" | "Crypto" | "Commodities" | "Stocks";
    price: number;
    change: number;
    favorite: boolean;
}

export interface DepositRequest {
  id: string;
  userId: string;
  userIdentifier: string; // emailOrPhone
  amount: number;
  method: string;
  transactionId: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string; // ISO string
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userIdentifier: string; // emailOrPhone
  amount: number;
  method: string;
  accountNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string; // ISO string
}

export interface AllUsersInfo {
    id: string;
    identifier: string;
    realBalance: number;
}

// Types for context
type AccountMode = 'real' | 'demo';
type CurrencyCode = 'BDT' | 'USD';

interface Currency {
    code: CurrencyCode;
    symbol: '৳' | '$';
    rate: number; // Conversion rate from BDT
}

const currencies: Record<CurrencyCode, Currency> = {
    BDT: { code: 'BDT', symbol: '৳', rate: 1 },
    USD: { code: 'USD', symbol: '$', rate: 1 / 117 },
};

interface AuthContextType {
  user: AuthUser | null;
  userData: UserData | null;
  loading: boolean;
  isAdmin: boolean;
  balance: number;
  userId: string;
  avatarUrl: string | null;
  assets: Asset[];
  investments: Investment[]; 
  totalInvested: number;
  totalInvestedWithProfit: number;
  dailyProfit: number;
  accountMode: AccountMode;
  depositRequests: DepositRequest[];
  withdrawalRequests: WithdrawalRequest[];
  allUsers: AllUsersInfo[];
  allReferralStats: { identifier: string; stats: ReferralStats }[];
  currency: Currency;
  toggleCurrency: () => void;
  formatCurrency: (amount: number, currencyCode?: CurrencyCode) => string;
  setAccountMode: (mode: AccountMode) => void;
  getAssetById: (id: string) => Asset | undefined;
  toggleFavorite: (id: string) => void;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  signup: (userData: { fullName: string, email: string, password: string }, refCode: string | null) => Promise<void>;
  logout: () => void;
  updateAvatar: (file: File) => void;
  addInvestment: (assetId: string, amount: number) => void;
  sellInvestment: (assetId: string) => void;
  addDepositRequest: (request: Omit<DepositRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => void;
  handleDepositRequest: (requestId: string, newStatus: 'approved' | 'rejected') => void;
  addWithdrawalRequest: (request: Omit<WithdrawalRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => void;
  handleWithdrawalRequest: (requestId: string, newStatus: 'approved' | 'rejected') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to normalize email/phone for Firebase auth (emails only)
const toFirebaseEmail = (identifier: string) => {
    if (identifier.includes('@')) return identifier.toLowerCase();
    // Use a dummy domain for phone numbers, as Firebase Auth requires an email format.
    return `${identifier}@tbb.app`;
};

// Initial data for assets
const initialAssetData = {
    "Currencies": [{ id: "C1", name: "EUR/USD" }],
    "Crypto": [{ id: "CR1", name: "BTC/USD" }],
    "Commodities": [{ id: "CO1", name: "Gold (XAU/USD)" }],
    "Stocks": [{ id: "S1", name: "Apple (AAPL)" }],
};

const generateInitialAssets = (): Asset[] => {
    return Object.entries(initialAssetData).flatMap(([category, assets]) =>
        assets.map(assetInfo => ({
            ...assetInfo,
            category: category as Asset['category'],
            price: Math.random() * 9 + 1, // Price between 1 and 10
            change: (Math.random() - 0.5) * 5,
            favorite: false,
        }))
    );
};


export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [dailyProfit, setDailyProfit] = useState<number>(0);

  const [assets, setAssets] = useState<Asset[]>([]);
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);
  const [allUsers, setAllUsers] = useState<AllUsersInfo[]>([]);
  const [allReferralStats, setAllReferralStats] = useState<{ identifier: string; stats: ReferralStats }[]>([]);
  const marketIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Computed values from state
  const isAdmin = user?.uid === process.env.NEXT_PUBLIC_FIREBASE_ADMIN_UID;
  const accountMode = userData?.accountMode || 'real';
  const balance = accountMode === 'real' ? (userData?.realBalance || 0) : (userData?.demoBalance || 0);
  const totalInvested = investments.reduce((acc, inv) => acc + inv.amount, 0);
  const totalInvestedWithProfit = totalInvested + dailyProfit;
  const currency = currencies[userData?.currency || 'BDT'];
  const avatarUrl = userData?.avatarUrl || null;
  const userId = user?.uid || "";


  // Initialize and listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      if (authUser) {
         await setPersistence(auth, browserLocalPersistence);
      }
      if (!authUser) {
        setUserData(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch user data and subscribe to real-time updates when user is logged in
  useEffect(() => {
    if (!user?.uid) {
        setLoading(false);
        return;
    };
    
    setLoading(true);
    const userDocRef = doc(db, "users", user.uid);
    const unsubscribeUser = onSnapshot(userDocRef, (doc) => {
      if (doc.exists()) {
        setUserData(doc.data() as UserData);
      }
      setLoading(false); // Set loading to false after user data is fetched
    }, (error) => {
        console.error("Error fetching user data:", error);
        setLoading(false);
    });
    return () => unsubscribeUser();
  }, [user]);

   // Subscribe to investments
    useEffect(() => {
        if (!user?.uid) {
            setInvestments([]);
            return;
        }
        const collectionPath = `users/${user.uid}/${accountMode}Investments`;
        const q = query(collection(db, collectionPath));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const fetchedInvestments: Investment[] = [];
            querySnapshot.forEach((doc) => {
                fetchedInvestments.push({ assetId: doc.id, ...doc.data() } as Investment);
            });
            setInvestments(fetchedInvestments);
        });

        return () => unsubscribe();
    }, [user, accountMode]);


  // Subscribe to global data (assets, requests, all users) for admin or general use
  useEffect(() => {
    const assetsDocRef = doc(db, "globals", "assets");
    const unsubAssets = onSnapshot(assetsDocRef, (doc) => {
      if (doc.exists()) {
        setAssets(doc.data().list);
      } else {
        const initialAssets = generateInitialAssets();
        setDoc(assetsDocRef, { list: initialAssets });
        setAssets(initialAssets);
      }
    });
    
    // Admin-only subscriptions
    let unsubDeposits = () => {}, unsubWithdrawals = () => {}, unsubUsers = () => {};

    if (isAdmin) {
        const depositQuery = query(collection(db, "depositRequests"), where("status", "==", "pending"));
        unsubDeposits = onSnapshot(depositQuery, (snapshot) => {
            const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DepositRequest));
            setDepositRequests(requests);
        });

        const withdrawalQuery = query(collection(db, "withdrawalRequests"), where("status", "==", "pending"));
        unsubWithdrawals = onSnapshot(withdrawalQuery, (snapshot) => {
            const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawalRequest));
            setWithdrawalRequests(requests);
        });

        const usersQuery = query(collection(db, "users"));
        unsubUsers = onSnapshot(usersQuery, (snapshot) => {
            const usersList = snapshot.docs.map(doc => {
                const data = doc.data() as UserData;
                return { id: doc.id, identifier: data.emailOrPhone, realBalance: data.realBalance };
            });
            setAllUsers(usersList);

             const referralList = snapshot.docs.map(doc => {
                const data = doc.data() as UserData;
                return { identifier: data.emailOrPhone, stats: data.referralStats };
             }).filter(ref => ref.stats.clicks > 0 || ref.stats.signups > 0);
             setAllReferralStats(referralList);
        });
    } else {
        // Clear admin-specific data if user is not admin
        setDepositRequests([]);
        setWithdrawalRequests([]);
        setAllUsers([]);
        setAllReferralStats([]);
    }

    return () => {
        unsubAssets();
        unsubDeposits();
        unsubWithdrawals();
        unsubUsers();
    };
  }, [isAdmin]);

  // Market simulation
  useEffect(() => {
    marketIntervalRef.current = setInterval(async () => {
      const assetsDocRef = doc(db, "globals", "assets");
      const currentAssetsDoc = await getDoc(assetsDocRef);
      if (!currentAssetsDoc.exists()) return;
      
      const currentAssets = currentAssetsDoc.data().list as Asset[];

      const newAssets = currentAssets.map(asset => {
        const fluctuation = (Math.random() - 0.5) * (asset.price * 0.01);
        const newPrice = Math.max(0.01, asset.price + fluctuation);
        const change = ((newPrice - asset.price) / asset.price) * 100;
        return { ...asset, price: newPrice, change: change };
      });
      
      await setDoc(assetsDocRef, { list: newAssets });
    }, 5000);

    return () => {
      if (marketIntervalRef.current) clearInterval(marketIntervalRef.current);
    };
  }, []);

  // Live profit calculation
  const calculateAndSetProfit = useCallback(() => {
    if (investments.length === 0) {
      setDailyProfit(0);
      return;
    }
    const now = new Date();
    const totalProfit = investments.reduce((acc, investment) => {
        const purchaseDate = new Date(investment.purchaseDate);
        const minutesElapsed = (now.getTime() - purchaseDate.getTime()) / (1000 * 60);
        const profitPerMinute = (investment.amount * 0.10) / (24 * 60); // 10% daily return
        return acc + (minutesElapsed * profitPerMinute);
    }, 0);
    setDailyProfit(totalProfit);
  }, [investments]);

  useEffect(() => {
      const profitInterval = setInterval(calculateAndSetProfit, 1000);
      return () => clearInterval(profitInterval);
  }, [calculateAndSetProfit]);

  // Auth functions
  const signup = async (signupData: { fullName: string, email: string, password: string }, refCode: string | null) => {
    const { fullName, email, password } = signupData;
    const firebaseEmail = toFirebaseEmail(email);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, firebaseEmail, password);
      const newUser = userCredential.user;

      const newUserDoc: UserData = {
        uid: newUser.uid,
        fullName,
        emailOrPhone: email,
        realBalance: 0,
        demoBalance: 10000,
        avatarUrl: "",
        referralStats: { clicks: 0, signups: 0 },
        accountMode: 'real',
        currency: 'BDT',
        createdAt: Timestamp.now(),
      };
      
      await setDoc(doc(db, "users", newUser.uid), newUserDoc);
      
      if (refCode) {
        const referrerDocRef = doc(db, "users", refCode);
        const referrerDoc = await getDoc(referrerDocRef);
        if (referrerDoc.exists()){
             await updateDoc(referrerDocRef, {
                "referralStats.signups": increment(1),
                realBalance: increment(5) // Reward per signup
            });
        }
      }

      toast({ title: "Signup Successful!", description: "Welcome! Your account has been created." });

    } catch (error: any) {
      console.error("Signup error:", error);
      const message = error.code === 'auth/email-already-in-use' 
        ? "This email or phone number is already registered."
        : "Signup failed. Please try again.";
      toast({ variant: "destructive", title: "Signup Failed", description: message });
      throw error;
    }
  };

  const login = async (credentials: { email: string; password: string }) => {
    const firebaseEmail = toFirebaseEmail(credentials.email);
    try {
        await setPersistence(auth, browserLocalPersistence);
        await signInWithEmailAndPassword(auth, firebaseEmail, credentials.password);
        toast({ title: "Login Successful", description: "Welcome back!" });
    } catch (error: any) {
        console.error("Login error:", error);
        if (error.code === 'auth/user-not-found' && credentials.email === process.env.NEXT_PUBLIC_FIREBASE_ADMIN_IDENTIFIER && credentials.password === process.env.NEXT_PUBLIC_FIREBASE_ADMIN_PASSWORD) {
            try {
                await signup({ fullName: 'Admin', email: credentials.email, password: credentials.password }, null);
                await login(credentials);
            } catch (signupError) {
                 toast({ variant: "destructive", title: "Admin Creation Failed", description: "Could not create the admin account." });
            }
        } else {
             toast({ variant: "destructive", title: "Login Failed", description: "Incorrect email/phone or password." });
        }
        throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setUserData(null);
    setInvestments([]);
    toast({ title: "Logged Out", description: "You have been successfully logged out." });
  };
  
  const updateUserDataField = async (fields: Partial<UserData>) => {
      if (!user?.uid) return;
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, fields);
  };
  
  const setAccountMode = (mode: AccountMode) => updateUserDataField({ accountMode: mode });
  const toggleCurrency = () => updateUserDataField({ currency: currency.code === 'BDT' ? 'USD' : 'BDT' });

  const formatCurrency = (amount: number, currencyCode?: CurrencyCode) => {
      const targetCurrency = currencyCode ? currencies[currencyCode] : currency;
      const convertedAmount = amount * targetCurrency.rate;
      return `${targetCurrency.symbol}${convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };
  
  const updateAvatar = async (file: File) => {
    if (!user) return;
    setLoading(true);
    const storageRef = ref(storage, `avatars/${user.uid}/${file.name}`);
    try {
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        await updateUserDataField({ avatarUrl: downloadURL });
        toast({ title: "Profile picture updated!" });
    } catch (error) {
        console.error("Avatar upload error:", error);
        toast({ variant: "destructive", title: "Upload Failed", description: "Could not update your profile picture." });
    } finally {
        setLoading(false);
    }
  };

  const addInvestment = async (assetId: string, amount: number) => {
    if (!user || !userData) return;
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;

    if (amount > balance) {
      toast({ variant: "destructive", title: "Insufficient Balance" });
      return;
    }
    
    const newInvestment: Investment = {
        assetId,
        assetName: asset.name,
        amount,
        purchaseDate: new Date().toISOString(),
    };
    
    const batch = writeBatch(db);
    const userDocRef = doc(db, "users", user.uid);
    const investmentDocRef = doc(db, `users/${user.uid}/${accountMode}Investments`, assetId);

    const balanceField = accountMode === 'real' ? 'realBalance' : 'demoBalance';
    batch.update(userDocRef, { [balanceField]: increment(-amount) });
    batch.set(investmentDocRef, newInvestment);
    
    await batch.commit();
    toast({ title: "Investment Successful!", description: `You invested ${formatCurrency(amount)} in ${asset.name}.` });
  };
  
  const sellInvestment = async (assetId: string) => {
    if (!user || !userData) return;
    const investment = investments.find(inv => inv.assetId === assetId);
    if (!investment) return;
    
    const now = new Date();
    const purchaseDate = new Date(investment.purchaseDate);
    const minutesElapsed = (now.getTime() - purchaseDate.getTime()) / (1000 * 60);
    const profitPerMinute = (investment.amount * 0.10) / (24 * 60);
    const profit = minutesElapsed * profitPerMinute;
    const amountToReturn = investment.amount + profit;

    const batch = writeBatch(db);
    const userDocRef = doc(db, "users", user.uid);
    const investmentDocRef = doc(db, `users/${user.uid}/${accountMode}Investments`, assetId);

    const balanceField = accountMode === 'real' ? 'realBalance' : 'demoBalance';
    batch.update(userDocRef, { [balanceField]: increment(amountToReturn) });
    batch.delete(investmentDocRef);

    await batch.commit();
    toast({ title: "Investment Sold!", description: `You sold your investment and received ${formatCurrency(amountToReturn)}.` });
  };
  
  const getAssetById = (id: string) => assets.find(asset => asset.id === id);
  const toggleFavorite = (id: string) => {
    const newAssets = assets.map(asset => asset.id === id ? { ...asset, favorite: !asset.favorite } : asset);
    setAssets(newAssets);
    const assetsDocRef = doc(db, "globals", "assets");
    setDoc(assetsDocRef, { list: newAssets }, { merge: true });
  };
  
  const addDepositRequest = async (request: Omit<DepositRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => {
    if (!user || !userData) return;
    const id = `dep_${new Date().getTime()}`;
    const newRequest: DepositRequest = {
        id,
        userId: user.uid,
        userIdentifier: userData.emailOrPhone,
        status: 'pending',
        date: new Date().toISOString(),
        ...request,
    };
    await setDoc(doc(db, "depositRequests", id), newRequest);
    toast({ title: "Deposit Request Submitted", description: "Your request is pending approval." });
  };

  const handleDepositRequest = async (requestId: string, newStatus: 'approved' | 'rejected') => {
      const requestDocRef = doc(db, "depositRequests", requestId);
      const requestDoc = await getDoc(requestDocRef);
      if (!requestDoc.exists()) return;
      
      const requestData = requestDoc.data() as DepositRequest;
      const userDocRef = doc(db, "users", requestData.userId);

      const batch = writeBatch(db);
      batch.update(requestDocRef, { status: newStatus });
      
      if (newStatus === 'approved') {
          batch.update(userDocRef, { realBalance: increment(requestData.amount) });
      }

      await batch.commit();
      toast({ title: `Deposit ${newStatus}`, description: `Request from ${requestData.userIdentifier} has been ${newStatus}.` });
  };

  const addWithdrawalRequest = async (request: Omit<WithdrawalRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => {
    if (!user || !userData) return;
    const id = `wd_${new Date().getTime()}`;
    const newRequest: WithdrawalRequest = {
      id,
      userId: user.uid,
      userIdentifier: userData.emailOrPhone,
      status: 'pending',
      date: new Date().toISOString(),
      ...request,
    };
    await setDoc(doc(db, "withdrawalRequests", id), newRequest);
    toast({ title: "Withdrawal Request Submitted", description: "Your request is pending approval." });
  };

  const handleWithdrawalRequest = async (requestId: string, newStatus: 'approved' | 'rejected') => {
    const requestDocRef = doc(db, "withdrawalRequests", requestId);
    const requestDoc = await getDoc(requestDocRef);
    if (!requestDoc.exists()) return;

    const requestData = requestDoc.data() as WithdrawalRequest;
    const userDocRef = doc(db, "users", requestData.userId);
    const userSnap = await getDoc(userDocRef);
    if(!userSnap.exists()) return;
    const currentBalance = userSnap.data().realBalance;


    const batch = writeBatch(db);
    batch.update(requestDocRef, { status: newStatus });
    
    if (newStatus === 'approved') {
        if(currentBalance >= requestData.amount){
             batch.update(userDocRef, { realBalance: increment(-requestData.amount) });
        } else {
            toast({variant: "destructive", title: "Action Failed", description: "User has insufficient balance for this withdrawal."});
            batch.update(requestDocRef, { status: 'rejected' });
        }
    }

    await batch.commit();
    toast({ title: `Withdrawal ${newStatus}`, description: `Request from ${requestData.userIdentifier} has been ${newStatus}.` });
  };


  const contextValue: AuthContextType = {
    user,
    userData,
    loading,
    isAdmin,
    balance,
    userId,
    avatarUrl,
    assets,
    investments,
    totalInvested,
    totalInvestedWithProfit,
    dailyProfit,
    accountMode,
    depositRequests,
    withdrawalRequests,
    allUsers,
    allReferralStats,
    currency,
    toggleCurrency,
    formatCurrency,
    setAccountMode,
    getAssetById,
    toggleFavorite,
    login,
    signup,
    logout,
    updateAvatar,
    addInvestment,
    sellInvestment,
    addDepositRequest,
    handleDepositRequest,
    addWithdrawalRequest,
    handleWithdrawalRequest,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

    