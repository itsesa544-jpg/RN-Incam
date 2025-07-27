
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface User {
  identifier: string;
}

interface ReferralStats {
  clicks: number;
  signups: number;
}

export interface Investment {
  assetId: string;
  assetName: string;
  amount: number;
  purchaseDate: string;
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
  userIdentifier: string;
  amount: number;
  method: string;
  transactionId: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

type AccountMode = 'real' | 'demo';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  balance: number; 
  realBalance: number;
  demoBalance: number;
  userId: string;
  avatarUrl: string | null;
  referralStats: ReferralStats;
  assets: Asset[];
  investments: Investment[]; 
  totalInvested: number;
  dailyProfit: number;
  accountMode: AccountMode;
  depositRequests: DepositRequest[];
  setAccountMode: (mode: AccountMode) => void;
  getAssetById: (id: string) => Asset | undefined;
  toggleFavorite: (id: string) => void;
  login: (user: User) => void;
  logout: () => void;
  updateBalance: (amount: number) => void;
  updateAvatar: (url: string) => void;
  addInvestment: (assetId: string, amount: number) => void;
  sellInvestment: (assetId: string) => void;
  addDepositRequest: (request: Omit<DepositRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => void;
  handleDepositRequest: (requestId: string, newStatus: 'approved' | 'rejected') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "app_user";
const USER_ID_STORAGE_KEY = "app_user_id";
const AVATAR_STORAGE_KEY = "app_avatar_url";
const REFERRAL_STATS_STORAGE_KEY = "app_referral_stats";
const ASSETS_STORAGE_KEY = "app_assets";
const ACCOUNT_MODE_KEY = "app_account_mode";
const DEPOSIT_REQUESTS_KEY = "app_deposit_requests";

const REAL_BALANCE_KEY = "app_real_balance";
const REAL_INVESTMENTS_KEY = "app_real_investments";

const DEMO_BALANCE_KEY = "app_demo_balance";
const DEMO_INVESTMENTS_KEY = "app_demo_investments";


const initialAssetData = {
    "Currencies": [
        { id: "C1", name: "EUR/USD" },
        { id: "C2", name: "GBP/USD" },
        { id: "C3", name: "USD/JPY" },
        { id: "C4", name: "AUD/USD" },
        { id: "C5", name: "USD/CAD" },
        { id: "C6", name: "USD/CHF" },
        { id: "C7", name: "NZD/USD" },
        { id: "C8", name: "EUR/GBP" },
        { id: "C9", name: "EUR/JPY" },
        { id: "C10", name: "GBP/JPY" },
    ],
    "Crypto": [
        { id: "CR1", name: "BTC/USD" },
        { id: "CR2", name: "ETH/USD" },
        { id: "CR3", name: "BNB/USD" },
        { id: "CR4", name: "XRP/USD" },
        { id: "CR5", name: "ADA/USD" },
        { id: "CR6", name: "SOL/USD" },
        { id: "CR7", name: "DOGE/USD" },
        { id: "CR8", name: "MATIC/USD" },
        { id: "CR9", name: "LTC/USD" },
        { id: "CR10", name: "DOT/USD" },
    ],
    "Commodities": [
        { id: "CO1", name: "Gold (XAU/USD)" },
        { id: "CO2", name: "Silver (XAG/USD)" },
        { id: "CO3", name: "Crude Oil (WTI)" },
        { id: "CO4", name: "Brent Oil" },
        { id: "CO5", name: "Natural Gas" },
        { id: "CO6", name: "Copper" },
        { id: "CO7", name: "Corn" },
        { id: "CO8", name: "Wheat" },
        { id: "CO9", name: "Coffee" },
        { id: "CO10", name: "Cotton" },
    ],
    "Stocks": [
        { id: "S1", name: "Apple (AAPL)" },
        { id: "S2", name: "Microsoft (MSFT)" },
        { id: "S3", name: "Google (GOOGL)" },
        { id: "S4", name: "Amazon (AMZN)" },
        { id: "S5", name: "Meta (META)" },
        { id: "S6", name: "Tesla (TSLA)" },
        { id: "S7", name: "Netflix (NFLX)" },
        { id: "S8", name: "NVIDIA (NVDA)" },
        { id: "S9", name: "JPMorgan (JPM)" },
        { id: "S10", name: "Coca-Cola (KO)" },
    ]
};

const generateInitialAssets = (): Asset[] => {
    const assets: Asset[] = [];
    for (const category in initialAssetData) {
        const assetCategory = category as keyof typeof initialAssetData;
        initialAssetData[assetCategory].forEach(assetInfo => {
            assets.push({
                ...assetInfo,
                category: assetCategory,
                price: Math.random() * 500 + 50,
                change: (Math.random() - 0.5) * 5,
                favorite: false,
            });
        });
    }
    return assets;
};

const generateUserId = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const [accountMode, setAccountModeState] = useState<AccountMode>('real');
  
  const [realBalance, setRealBalance] = useState<number>(0);
  const [realInvestments, setRealInvestments] = useState<Investment[]>([]);

  const [demoBalance, setDemoBalance] = useState<number>(10000);
  const [demoInvestments, setDemoInvestments] = useState<Investment[]>([]);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [referralStats, setReferralStats] = useState<ReferralStats>({ clicks: 0, signups: 0 });
  const [assets, setAssets] = useState<Asset[]>([]);
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>([]);
  
  const marketIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const balance = accountMode === 'real' ? realBalance : demoBalance;
  const investments = accountMode === 'real' ? realInvestments : demoInvestments;
  const totalInvested = investments.reduce((acc, inv) => acc + inv.amount, 0);
  const dailyProfit = totalInvested * 0.10;

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setUserId(localStorage.getItem(USER_ID_STORAGE_KEY) || "");
        const storedMode = localStorage.getItem(ACCOUNT_MODE_KEY) as AccountMode | null;
        setAccountModeState(storedMode || 'real');
        
        setRealBalance(parseFloat(localStorage.getItem(REAL_BALANCE_KEY) || "0"));
        setRealInvestments(JSON.parse(localStorage.getItem(REAL_INVESTMENTS_KEY) || "[]"));

        setDemoBalance(parseFloat(localStorage.getItem(DEMO_BALANCE_KEY) || "10000"));
        setDemoInvestments(JSON.parse(localStorage.getItem(DEMO_INVESTMENTS_KEY) || "[]"));

        setAvatarUrl(localStorage.getItem(AVATAR_STORAGE_KEY));
        setReferralStats(JSON.parse(localStorage.getItem(REFERRAL_STATS_STORAGE_KEY) || '{"clicks": 0, "signups": 0}'));
        setAssets(JSON.parse(localStorage.getItem(ASSETS_STORAGE_KEY) || "[]"));
        setDepositRequests(JSON.parse(localStorage.getItem(DEPOSIT_REQUESTS_KEY) || "[]"));
        
      } else {
         const initialAssets = generateInitialAssets();
         setAssets(initialAssets);
         localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(initialAssets));
      }
    } catch (error) {
      console.error("Failed to parse data from localStorage", error);
      localStorage.clear();
      window.location.reload();
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    marketIntervalRef.current = setInterval(() => {
        setAssets(prevAssets => {
            const newAssets = prevAssets.map(asset => {
                const fluctuation = (Math.random() - 0.5) * (asset.price * 0.01);
                const newPrice = Math.max(0.01, asset.price + fluctuation);
                const change = ((newPrice - asset.price) / asset.price) * 100;
                return { ...asset, price: newPrice, change: change };
            });
            localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(newAssets));
            return newAssets;
        });
    }, 2000);

    return () => {
        if (marketIntervalRef.current) {
            clearInterval(marketIntervalRef.current);
        }
    };
  }, []);

  const setAccountMode = (mode: AccountMode) => {
    setAccountModeState(mode);
    localStorage.setItem(ACCOUNT_MODE_KEY, mode);
  };

  const login = (userData: User) => {
    const newUserId = generateUserId();
    const initialRealBalance = 0;
    const initialDemoBalance = 10000;
    const initialAssets = generateInitialAssets();
    const initialStats = { clicks: 0, signups: 0 };

    setUser(userData);
    setUserId(newUserId);
    setAvatarUrl(null);
    setReferralStats(initialStats);
    setAssets(initialAssets);
    
    setRealBalance(initialRealBalance);
    setRealInvestments([]);
    setDemoBalance(initialDemoBalance);
    setDemoInvestments([]);
    setAccountMode('real');
    setDepositRequests([]);

    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    localStorage.setItem(USER_ID_STORAGE_KEY, newUserId);
    localStorage.removeItem(AVATAR_STORAGE_KEY);
    localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(initialAssets));
    localStorage.setItem(REFERRAL_STATS_STORAGE_KEY, JSON.stringify(initialStats));
    localStorage.setItem(ACCOUNT_MODE_KEY, 'real');

    localStorage.setItem(REAL_BALANCE_KEY, String(initialRealBalance));
    localStorage.setItem(REAL_INVESTMENTS_KEY, JSON.stringify([]));
    localStorage.setItem(DEMO_BALANCE_KEY, String(initialDemoBalance));
    localStorage.setItem(DEMO_INVESTMENTS_KEY, JSON.stringify([]));
    localStorage.setItem(DEPOSIT_REQUESTS_KEY, JSON.stringify([]));
  };

  const logout = () => {
    setUser(null);
    setUserId("");
    setAvatarUrl(null);
    setReferralStats({ clicks: 0, signups: 0 });
    setRealBalance(0);
    setRealInvestments([]);
    setDemoBalance(10000);
    setDemoInvestments([]);
    setDepositRequests([]);

    const keysToRemove = [
        USER_STORAGE_KEY, USER_ID_STORAGE_KEY, AVATAR_STORAGE_KEY, 
        REFERRAL_STATS_STORAGE_KEY, ACCOUNT_MODE_KEY, DEPOSIT_REQUESTS_KEY,
        REAL_BALANCE_KEY, REAL_INVESTMENTS_KEY,
        DEMO_BALANCE_KEY, DEMO_INVESTMENTS_KEY
    ];
    keysToRemove.forEach(key => localStorage.removeItem(key));
  };
  
  const updateBalance = (amount: number, mode: AccountMode = accountMode) => {
      if (mode === 'real') {
          setRealBalance(prev => {
              const newBalance = prev + amount;
              localStorage.setItem(REAL_BALANCE_KEY, String(newBalance));
              return newBalance;
          });
      } else { 
          setDemoBalance(prev => {
              const newBalance = prev + amount;
              localStorage.setItem(DEMO_BALANCE_KEY, String(newBalance));
              return newBalance;
          });
      }
  };

  const updateAvatar = (url: string) => {
    setAvatarUrl(url);
    localStorage.setItem(AVATAR_STORAGE_KEY, url);
  };

  const addInvestment = (assetId: string, amount: number) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) {
      toast({ variant: "destructive", title: "Asset not found" });
      return;
    }
    if (amount > balance) {
      toast({ variant: "destructive", title: "Insufficient balance" });
      return;
    }

    const newInvestment: Investment = {
      assetId,
      assetName: asset.name,
      amount,
      purchaseDate: new Date().toISOString(),
    };

    updateBalance(-amount);
    
    if (accountMode === 'real') {
        setRealInvestments(prev => {
            const updated = [...prev, newInvestment];
            localStorage.setItem(REAL_INVESTMENTS_KEY, JSON.stringify(updated));
            return updated;
        });
    } else {
        setDemoInvestments(prev => {
            const updated = [...prev, newInvestment];
            localStorage.setItem(DEMO_INVESTMENTS_KEY, JSON.stringify(updated));
            return updated;
        });
    }

    toast({ title: "Investment Successful!", description: `You invested ৳${amount} in ${asset.name} (${accountMode} mode).` });
  };

  const sellInvestment = (assetId: string) => {
    const investment = investments.find(inv => inv.assetId === assetId);
    if (!investment) {
       toast({ variant: "destructive", title: "Investment not found" });
      return;
    }
    
    const sellTime = new Date();
    const purchaseTime = new Date(investment.purchaseDate);
    const durationHours = (sellTime.getTime() - purchaseTime.getTime()) / (1000 * 60 * 60);
    const dailyRate = 0.10;
    const hourlyRate = dailyRate / 24;
    const profit = investment.amount * hourlyRate * durationHours;
    
    updateBalance(investment.amount + profit);

    if (accountMode === 'real') {
        setRealInvestments(prev => {
            const updated = prev.filter(inv => inv.assetId !== assetId);
            localStorage.setItem(REAL_INVESTMENTS_KEY, JSON.stringify(updated));
            return updated;
        });
    } else {
        setDemoInvestments(prev => {
            const updated = prev.filter(inv => inv.assetId !== assetId);
            localStorage.setItem(DEMO_INVESTMENTS_KEY, JSON.stringify(updated));
            return updated;
        });
    }

    toast({ title: "Investment Sold!", description: `You sold your investment in ${investment.assetName} and earned a profit of ৳${profit.toFixed(2)}.` });
  };

  const getAssetById = useCallback((id: string) => {
    const currentAssets = JSON.parse(localStorage.getItem(ASSETS_STORAGE_KEY) || "[]") as Asset[];
    return currentAssets.find(asset => asset.id === id);
  }, []);

  const toggleFavorite = (id: string) => {
    setAssets(prevAssets => {
        const newAssets = prevAssets.map(asset => 
            asset.id === id ? { ...asset, favorite: !asset.favorite } : asset
        );
        localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(newAssets));
        return newAssets;
    });
  };

  const addDepositRequest = (request: Omit<DepositRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => {
    if (!user) return;
    const newRequest: DepositRequest = {
        id: `dep_${new Date().getTime()}`,
        userId: userId,
        userIdentifier: user.identifier,
        ...request,
        status: 'pending',
        date: new Date().toISOString(),
    };
    setDepositRequests(prev => {
        const updated = [...prev, newRequest];
        localStorage.setItem(DEPOSIT_REQUESTS_KEY, JSON.stringify(updated));
        return updated;
    });
  };

  const handleDepositRequest = (requestId: string, newStatus: 'approved' | 'rejected') => {
      let requestToHandle: DepositRequest | undefined;
      
      setDepositRequests(prev => {
          const updated = prev.map(req => {
              if (req.id === requestId) {
                  requestToHandle = { ...req, status: newStatus };
                  return requestToHandle;
              }
              return req;
          });
          localStorage.setItem(DEPOSIT_REQUESTS_KEY, JSON.stringify(updated));
          return updated;
      });

      if (requestToHandle && newStatus === 'approved') {
          // This is a simulation. In a real app, you'd look up the user by `requestToHandle.userId`
          // and update their balance. Here, we assume the admin is approving for the currently logged-in user.
          // This logic would need to change in a multi-user backend scenario.
          updateBalance(requestToHandle.amount, 'real');
          toast({
              title: "Deposit Approved",
              description: `৳${requestToHandle.amount} has been added to the user's real balance.`
          });
      } else if (requestToHandle && newStatus === 'rejected') {
          toast({
              variant: "destructive",
              title: "Deposit Rejected",
              description: `The deposit request for ৳${requestToHandle.amount} has been rejected.`
          });
      }
  };

  const contextValue: AuthContextType = {
    user,
    loading,
    balance,
    realBalance,
    demoBalance,
    userId,
    avatarUrl,
    referralStats,
    assets,
    investments,
    totalInvested,
    dailyProfit,
    accountMode,
    depositRequests,
    setAccountMode,
    getAssetById,
    toggleFavorite,
    login,
    logout,
    updateBalance,
    updateAvatar,
    addInvestment,
    sellInvestment,
    addDepositRequest,
    handleDepositRequest,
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
