

"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { auth, db, storage } from "@/lib/firebase";
import { onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut, User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, collection, getDocs, writeBatch } from "firebase/firestore";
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
  userData: UserData | null;
  loading: boolean;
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
  currency: Currency;
  isAdmin: boolean;
  isAdminAuthenticated: boolean;
  allUsers: UserData[];
  allDepositRequests: DepositRequest[];
  allWithdrawalRequests: WithdrawalRequest[];
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  toggleCurrency: () => void;
  formatCurrency: (amount: number, currencyCode?: CurrencyCode) => string;
  setAccountMode: (mode: AccountMode) => void;
  getAssetById: (id: string) => Asset | undefined;
  toggleFavorite: (id: string) => void;
  updateAvatar: (file: File) => void;
  addInvestment: (assetId: string, amount: number) => void;
  sellInvestment: (assetId: string) => void;
  addDepositRequest: (request: Omit<DepositRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => void;
  addWithdrawalRequest: (request: Omit<WithdrawalRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => void;
  handleDepositRequest: (id: string, status: 'approved' | 'rejected') => void;
  handleWithdrawalRequest: (id: string, status: 'approved' | 'rejected') => void;
  authenticateAdmin: (password: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Initial data for assets
const initialAssetData = {
    "Currencies": [
        { id: "C1", name: "JPY/USD", price: 30 },
        { id: "C2", name: "CNY/USD", price: 15 },
        { id: "C3", name: "HKD/USD", price: 10 },
        { id: "C4", name: "SGD/USD", price: 30 },
        { id: "C5", name: "INR/USD", price: 15 },
        { id: "C6", name: "KRW/USD", price: 10 },
        { id: "C7", name: "MYR/USD", price: 30 },
        { id: "C8", name: "THB/USD", price: 15 },
        { id: "C9", name: "IDR/USD", price: 10 },
        { id: "C10", name: "PHP/USD", price: 30 },
        { id: "C11", name: "VND/USD", price: 15 },
        { id: "C12", name: "PKR/USD", price: 10 },
        { id: "C13", name: "BDT/USD", price: 30 },
        { id: "C14", name: "AED/USD", price: 15 },
        { id: "C15", name: "SAR/USD", price: 10 },
        { id: "C16", name: "EUR/USD", price: 30 },
        { id: "C17", name: "GBP/USD", price: 15 },
        { id: "C18", name: "USD/CHF", price: 10 },
        { id: "C19", name: "USD/CAD", price: 30 },
        { id: "C20", name: "AUD/USD", price: 15 },
        { id: "C21", name: "NZD/USD", price: 10 },
        { id: "C22", name: "EUR/GBP", price: 30 },
        { id: "C23", name: "EUR/JPY", price: 15 },
        { id: "C24", name: "GBP/JPY", price: 10 },
        { id: "C25", name: "USD/BRL", price: 30 },
        { id: "C26", name: "USD/ZAR", price: 15 },
        { id: "C27", name: "USD/TRY", price: 10 },
        { id: "C28", name: "EUR/CAD", price: 30 },
        { id: "C29", name: "USD/MXN", price: 15 },
        { id: "C30", name: "USD/RUB", price: 10 }
    ],
};

const generateInitialAssets = (): Asset[] => {
    return Object.entries(initialAssetData).flatMap(([category, assets]) =>
        assets.map(assetInfo => ({
            ...assetInfo,
            category: category as Asset['category'],
            change: (Math.random() - 0.5) * 5,
            favorite: false,
        }))
    );
};


export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const adminPassword = "Mdesa1111";
  
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [dailyProfit, setDailyProfit] = useState<number>(0);

  const [assets, setAssets] = useState<Asset[]>([]);
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);

  // Admin states
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [allUsers, setAllUsers] = useState<UserData[]>([]);
  const [allDepositRequests, setAllDepositRequests] = useState<DepositRequest[]>([]);
  const [allWithdrawalRequests, setAllWithdrawalRequests] = useState<WithdrawalRequest[]>([]);

  const marketIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Computed values from state
  const isAdmin = userData?.emailOrPhone === 'mdesarwerhossain@gmail.com'; // Replace with your admin's email
  const accountMode = userData?.accountMode || 'real';
  const balance = accountMode === 'real' ? (userData?.realBalance || 0) : (userData?.demoBalance || 0);
  const totalInvested = investments.reduce((acc, inv) => acc + inv.amount, 0);
  const totalInvestedWithProfit = totalInvested + dailyProfit;
  const currency = currencies[userData?.currency || 'BDT'];
  const avatarUrl = userData?.avatarUrl || null;
  const userId = userData?.uid || "";


  const fetchAdminData = useCallback(async () => {
    if (isAdmin) {
      const usersSnap = await getDocs(collection(db, "users"));
      setAllUsers(usersSnap.docs.map(doc => doc.data() as UserData));

      const depositsSnap = await getDocs(collection(db, "depositRequests"));
      setAllDepositRequests(depositsSnap.docs.map(doc => doc.data() as DepositRequest));

      const withdrawalsSnap = await getDocs(collection(db, "withdrawalRequests"));
      setAllWithdrawalRequests(withdrawalsSnap.docs.map(doc => doc.data() as WithdrawalRequest));
    }
  }, [isAdmin]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      if (user) {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const fetchedUserData = userDoc.data() as UserData;
          setUserData(fetchedUserData);
          // Fetch related data
          // Implement fetching for investments, deposits, withdrawals if they are stored in subcollections
        } else {
          // New user, create their document
          const newUser: UserData = {
            uid: user.uid,
            fullName: user.displayName || "New User",
            emailOrPhone: user.email || user.phoneNumber || "",
            realBalance: 0,
            demoBalance: 10000,
            avatarUrl: user.photoURL || "",
            referralStats: { clicks: 0, signups: 0 },
            accountMode: 'real',
            currency: 'BDT',
          };
          await setDoc(userDocRef, newUser);
          setUserData(newUser);
        }
        await fetchAdminData();
      } else {
        setUserData(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [fetchAdminData]);

  // Market simulation
  useEffect(() => {
    // Only generate assets once on mount
    setAssets(generateInitialAssets());
    
    marketIntervalRef.current = setInterval(() => {
      setAssets(prevAssets => {
          return prevAssets.map(asset => {
              const fluctuation = (Math.random() - 0.5) * (asset.price * 0.01);
              const newPrice = Math.max(0.01, asset.price + fluctuation);
              const change = ((newPrice - asset.price) / asset.price) * 100;
              return { ...asset, price: newPrice, change: change };
          });
      });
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
        const hoursElapsed = (now.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60);
        // 10% profit over 24 hours.
        const profitPerHour = (investment.amount * 0.10) / 24;
        const currentProfit = hoursElapsed * profitPerHour;
        return acc + currentProfit;
    }, 0);
    setDailyProfit(totalProfit);
  }, [investments]);

  useEffect(() => {
      const profitInterval = setInterval(calculateAndSetProfit, 1000);
      return () => clearInterval(profitInterval);
  }, [calculateAndSetProfit]);
  
  const updateUserDataField = (fields: Partial<UserData>) => {
      if (!userData) return;
      const userDocRef = doc(db, "users", userData.uid);
      updateDoc(userDocRef, fields); // Update Firestore
      setUserData(prev => ({...prev!, ...fields})); // Update local state
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "Logged in successfully!" });
    } catch (error: any) {
      console.error("Google login error:", error);
      toast({ variant: "destructive", title: "Login Failed", description: error.message });
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUserData(null);
    setInvestments([]);
    setDepositRequests([]);
    setWithdrawalRequests([]);
    toast({ title: "Logged out." });
  };
  
  const setAccountMode = (mode: AccountMode) => updateUserDataField({ accountMode: mode });
  const toggleCurrency = () => updateUserDataField({ currency: currency.code === 'BDT' ? 'USD' : 'BDT' });

  const formatCurrency = (amount: number, currencyCode?: CurrencyCode) => {
      const targetCurrency = currencyCode ? currencies[currencyCode] : currency;
      const convertedAmount = amount * targetCurrency.rate;
      return `${targetCurrency.symbol}${convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };
  
  const updateAvatar = async (file: File) => {
    if (!userData) return;
    setLoading(true);
    const storageRef = ref(storage, `avatars/${userData.uid}`);
    try {
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        updateUserDataField({ avatarUrl: url });
        toast({ title: "Profile picture updated!" });
    } catch (error: any) {
        toast({ variant: "destructive", title: "Upload Failed", description: error.message });
    } finally {
        setLoading(false);
    }
  };

  const addInvestment = (assetId: string, amount: number) => {
    if (!userData) return;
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
    
    const balanceField = accountMode === 'real' ? 'realBalance' : 'demoBalance';
    updateUserDataField({ [balanceField]: balance - amount });
    setInvestments(prev => [...prev, newInvestment]);
    
    toast({ title: "Investment Successful!", description: `You invested ${formatCurrency(amount)} in ${asset.name}.` });
  };
  
  const sellInvestment = (assetId: string) => {
    if (!userData) return;
    const investment = investments.find(inv => inv.assetId === assetId);
    if (!investment) return;
    
    const now = new Date();
    const purchaseDate = new Date(investment.purchaseDate);
    const hoursElapsed = (now.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60);
    const profitPerHour = (investment.amount * 0.10) / 24;
    const profit = hoursElapsed * profitPerHour;
    const amountToReturn = investment.amount + profit;

    const balanceField = accountMode === 'real' ? 'realBalance' : 'demoBalance';
    updateUserDataField({ [balanceField]: balance + amountToReturn });
    setInvestments(prev => prev.filter(inv => inv.assetId !== assetId));

    toast({ title: "Investment Sold!", description: `You sold your investment and received ${formatCurrency(amountToReturn)}.` });
  };
  
  const getAssetById = (id: string) => assets.find(asset => asset.id === id);
  const toggleFavorite = (id: string) => {
    setAssets(prevAssets => 
        prevAssets.map(asset => 
            asset.id === id ? { ...asset, favorite: !asset.favorite } : asset
        )
    );
  };
  
  const addDepositRequest = async (request: Omit<DepositRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => {
    if (!userData) return;
    const id = `dep_${new Date().getTime()}_${userId}`;
    const newRequest: DepositRequest = {
        id,
        userId: userId,
        userIdentifier: userData.emailOrPhone,
        status: 'pending',
        date: new Date().toISOString(),
        ...request,
    };
    await setDoc(doc(db, "depositRequests", id), newRequest);
    setDepositRequests(prev => [...prev, newRequest]);
    toast({ title: "Deposit Request Submitted", description: "Your request is pending approval." });
  };
  
  const addWithdrawalRequest = async (request: Omit<WithdrawalRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => {
    if (!userData) return;
    const id = `wd_${new Date().getTime()}_${userId}`;
    const newRequest: WithdrawalRequest = {
      id,
      userId: userId,
      userIdentifier: userData.emailOrPhone,
      status: 'pending',
      date: new Date().toISOString(),
      ...request,
    };
    await setDoc(doc(db, "withdrawalRequests", id), newRequest);
    setWithdrawalRequests(prev => [...prev, newRequest]);
    toast({ title: "Withdrawal Request Submitted", description: "Your request is pending approval." });
  };

  const handleDepositRequest = async (id: string, status: 'approved' | 'rejected') => {
    const requestDocRef = doc(db, "depositRequests", id);
    const request = allDepositRequests.find(r => r.id === id);
    if (!request) return;

    const batch = writeBatch(db);
    batch.update(requestDocRef, { status });

    if (status === 'approved') {
        const userDocRef = doc(db, "users", request.userId);
        const user = allUsers.find(u => u.uid === request.userId);
        if (user) {
            batch.update(userDocRef, { realBalance: user.realBalance + request.amount });
        }
    }
    await batch.commit();
    await fetchAdminData(); // Refresh admin data
    toast({ title: `Deposit ${status}`});
  }

  const handleWithdrawalRequest = async (id: string, status: 'approved' | 'rejected') => {
    const requestDocRef = doc(db, "withdrawalRequests", id);
    const request = allWithdrawalRequests.find(r => r.id === id);
    if (!request) return;

    const user = allUsers.find(u => u.uid === request.userId);
    if (!user) return;
    
    const batch = writeBatch(db);
    
    if (status === 'approved') {
        if (user.realBalance < request.amount) {
            toast({ variant: 'destructive', title: "Insufficient funds to approve." });
            batch.update(requestDocRef, { status: 'rejected' });
        } else {
            const userDocRef = doc(db, "users", request.userId);
            batch.update(userDocRef, { realBalance: user.realBalance - request.amount });
            batch.update(requestDocRef, { status: 'approved' });
        }
    } else {
      batch.update(requestDocRef, { status: 'rejected' });
    }

    await batch.commit();
    await fetchAdminData();
    toast({ title: `Withdrawal ${status}`});
  };

  const authenticateAdmin = (password: string): boolean => {
    if (password === adminPassword) {
      setIsAdminAuthenticated(true);
      return true;
    }
    return false;
  };

  const contextValue: AuthContextType = {
    userData,
    loading,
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
    currency,
    isAdmin,
    isAdminAuthenticated,
    allUsers,
    allDepositRequests,
    allWithdrawalRequests,
    loginWithGoogle,
    logout,
    toggleCurrency,
    formatCurrency,
    setAccountMode,
    getAssetById,
    toggleFavorite,
    updateAvatar,
    addInvestment,
    sellInvestment,
    addDepositRequest,
    addWithdrawalRequest,
    handleDepositRequest,
    handleWithdrawalRequest,
    authenticateAdmin,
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
    throw new Error("useAuth must be used within an AuthContext");
  }
  return context;
}
