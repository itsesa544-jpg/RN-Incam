
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";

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
        { id: "C1", name: "EUR/USD" },
        { id: "C2", name: "GBP/USD" },
        { id: "C3", name: "USD/JPY" }
    ],
    "Crypto": [
        { id: "CR1", name: "BTC/USD" },
        { id: "CR2", name: "ETH/USD" },
        { id: "CR3", name: "SOL/USD" }
    ],
    "Commodities": [
        { id: "CO1", name: "Gold (XAU/USD)" },
        { id: "CO2", name: "Silver (XAG/USD)" },
        { id: "CO3", name: "Oil (WTI)" }
    ],
    "Stocks": [
        { id: "S1", name: "Apple (AAPL)" },
        { id: "S2", name: "Google (GOOGL)" },
        { id: "S3", name: "Amazon (AMZN)" },
        { id: "S4", name: "Tesla (TSLA)" }
    ],
};

const generateInitialAssets = (): Asset[] => {
    return Object.entries(initialAssetData).flatMap(([category, assets]) =>
        assets.map(assetInfo => ({
            ...assetInfo,
            category: category as Asset['category'],
            price: Math.random() * 999 + 1,
            change: (Math.random() - 0.5) * 5,
            favorite: false,
        }))
    );
};

// Mock Data for Admin
const mockUsers: UserData[] = [
    {
        uid: "default-user",
        fullName: "Admin User",
        emailOrPhone: "admin@example.com",
        realBalance: 100000,
        demoBalance: 50000,
        avatarUrl: "",
        referralStats: { clicks: 150, signups: 25 },
        accountMode: 'real',
        currency: 'BDT',
    },
    {
        uid: "user-2",
        fullName: "Jane Doe",
        emailOrPhone: "jane@example.com",
        realBalance: 0,
        demoBalance: 10000,
        avatarUrl: "",
        referralStats: { clicks: 10, signups: 2 },
        accountMode: 'real',
        currency: 'BDT',
    }
];

const mockDepositRequests: DepositRequest[] = [
    { id: 'dep1', userId: 'user-2', userIdentifier: 'jane@example.com', amount: 500, method: 'bKash', transactionId: 'TRX12345', status: 'pending', date: new Date().toISOString() }
];

const mockWithdrawalRequests: WithdrawalRequest[] = [
    { id: 'wd1', userId: 'user-2', userIdentifier: 'jane@example.com', amount: 200, method: 'Nagad', accountNumber: '01712345678', status: 'pending', date: new Date().toISOString() }
]

export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const adminPassword = "Mdesa1111";
  
  const [userData, setUserData] = useState<UserData | null>(null);
  const [allUsers, setAllUsers] = useState<UserData[]>(mockUsers);
  
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [dailyProfit, setDailyProfit] = useState<number>(0);

  const [assets, setAssets] = useState<Asset[]>(generateInitialAssets());
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);

  // Admin states
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [allDepositRequests, setAllDepositRequests] = useState<DepositRequest[]>(mockDepositRequests);
  const [allWithdrawalRequests, setAllWithdrawalRequests] = useState<WithdrawalRequest[]>(mockWithdrawalRequests);

  const marketIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Computed values from state
  const isAdmin = userData?.emailOrPhone === 'admin@example.com';
  const accountMode = userData?.accountMode || 'real';
  const balance = accountMode === 'real' ? (userData?.realBalance || 0) : (userData?.demoBalance || 0);
  const totalInvested = investments.reduce((acc, inv) => acc + inv.amount, 0);
  const totalInvestedWithProfit = totalInvested + dailyProfit;
  const currency = currencies[userData?.currency || 'BDT'];
  const avatarUrl = userData?.avatarUrl || null;
  const userId = userData?.uid || "default-user";


  // Initialize a default user
  useEffect(() => {
    // For this standalone version, we'll set the first mock user as the current user.
    // This user is the admin.
    const defaultUser = allUsers.find(u => u.uid === "default-user");
    if (defaultUser) {
        setUserData(defaultUser);
    }
  }, [allUsers]);


  // Market simulation
  useEffect(() => {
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
  
  const updateUserDataField = (fields: Partial<UserData>) => {
      if (!userData) return;
      setUserData(prev => ({...prev!, ...fields}));
  };
  
  const setAccountMode = (mode: AccountMode) => updateUserDataField({ accountMode: mode });
  const toggleCurrency = () => updateUserDataField({ currency: currency.code === 'BDT' ? 'USD' : 'BDT' });

  const formatCurrency = (amount: number, currencyCode?: CurrencyCode) => {
      const targetCurrency = currencyCode ? currencies[currencyCode] : currency;
      const convertedAmount = amount * targetCurrency.rate;
      return `${targetCurrency.symbol}${convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };
  
  const updateAvatar = (file: File) => {
    if (!userData) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        const url = e.target?.result as string;
        updateUserDataField({ avatarUrl: url });
        toast({ title: "Profile picture updated!" });
    };
    reader.readAsDataURL(file);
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
    const minutesElapsed = (now.getTime() - purchaseDate.getTime()) / (1000 * 60);
    const profitPerMinute = (investment.amount * 0.10) / (24 * 60);
    const profit = minutesElapsed * profitPerMinute;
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
  
  const addDepositRequest = (request: Omit<DepositRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => {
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
    setDepositRequests(prev => [...prev, newRequest]);
    // Also add to admin's list for management
    setAllDepositRequests(prev => [...prev, newRequest]);
    
    toast({ title: "Deposit Request Submitted", description: "Your request is pending approval." });
  };
  
  const addWithdrawalRequest = (request: Omit<WithdrawalRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => {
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
    setWithdrawalRequests(prev => [...prev, newRequest]);
    // Also add to admin's list for management
    setAllWithdrawalRequests(prev => [...prev, newRequest]);
    toast({ title: "Withdrawal Request Submitted", description: "Your request is pending approval." });
  };

  const handleDepositRequest = (id: string, status: 'approved' | 'rejected') => {
    const request = allDepositRequests.find(r => r.id === id);
    if (!request) return;

    if (status === 'approved') {
        setAllUsers(prevUsers => prevUsers.map(user => 
            user.uid === request.userId 
            ? { ...user, realBalance: user.realBalance + request.amount } 
            : user
        ));
    }
    
    setAllDepositRequests(prev => prev.map(r => r.id === id ? {...r, status} : r));
    toast({ title: `Deposit ${status}`});
  }

  const handleWithdrawalRequest = (id: string, status: 'approved' | 'rejected') => {
    const request = allWithdrawalRequests.find(r => r.id === id);
    if (!request) return;
    
    const user = allUsers.find(u => u.uid === request.userId);
    if (!user) return;
    
    if (status === 'approved') {
        if (user.realBalance < request.amount) {
            toast({ variant: 'destructive', title: "Insufficient funds to approve." });
            setAllWithdrawalRequests(prev => prev.map(r => r.id === id ? {...r, status: 'rejected'} : r));
            return;
        }
        setAllUsers(prevUsers => prevUsers.map(u => 
            u.uid === request.userId 
            ? { ...u, realBalance: u.realBalance - request.amount } 
            : u
        ));
    }

    setAllWithdrawalRequests(prev => prev.map(r => r.id === id ? {...r, status} : r));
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
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
