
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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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
  
  const [userData, setUserData] = useState<UserData | null>(null);
  
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [dailyProfit, setDailyProfit] = useState<number>(0);

  const [assets, setAssets] = useState<Asset[]>(generateInitialAssets());
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);
  const marketIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Computed values from state
  const accountMode = userData?.accountMode || 'real';
  const balance = accountMode === 'real' ? (userData?.realBalance || 0) : (userData?.demoBalance || 0);
  const totalInvested = investments.reduce((acc, inv) => acc + inv.amount, 0);
  const totalInvestedWithProfit = totalInvested + dailyProfit;
  const currency = currencies[userData?.currency || 'BDT'];
  const avatarUrl = userData?.avatarUrl || null;
  const userId = userData?.uid || "default-user";


  // Initialize a default user since there's no auth
  useEffect(() => {
    const defaultUserData: UserData = {
        uid: "default-user",
        fullName: "Guest User",
        emailOrPhone: "guest@example.com",
        realBalance: 10000,
        demoBalance: 50000,
        avatarUrl: "",
        referralStats: { clicks: 0, signups: 0 },
        accountMode: 'real',
        currency: 'BDT',
    };
    setUserData(defaultUserData);
  }, []);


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
    // In a real app, this would be an admin action, here we just approve it for demo.
    setTimeout(() => {
        setDepositRequests(prev => prev.map(r => r.id === id ? {...r, status: 'approved'} : r));
        const balanceField = accountMode === 'real' ? 'realBalance' : 'demoBalance';
        updateUserDataField({ [balanceField]: balance + request.amount });
        toast({ title: "Deposit Approved", description: `Your balance has been updated.` });
    }, 5000);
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
    toast({ title: "Withdrawal Request Submitted", description: "Your request is pending approval." });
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
