
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface User {
  identifier: string; // email or phone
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

// Configurable settings managed by admin
interface AppConfig {
    paymentNumbers: {
        bKash: string;
        Nagad: string;
    };
    referralBonus: {
        click: number;
        signup: number;
    };
    withdrawalsEnabled: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  balance: number;
  userId: string;
  avatarUrl: string | null;
  referralStats: ReferralStats;
  assets: Asset[];
  investments: Investment[];
  totalInvested: number;
  dailyProfit: number;
  appConfig: AppConfig;
  getAssetById: (id: string) => Asset | undefined;
  toggleFavorite: (id: string) => void;
  login: (user: User) => void;
  logout: () => void;
  updateBalance: (amount: number) => void;
  updateAvatar: (url: string) => void;
  addInvestment: (assetId: string, amount: number) => void;
  sellInvestment: (assetId: string) => void;
  reloadConfig: () => void; // Function to reload config from localStorage
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "app_user";
const USER_ID_STORAGE_KEY = "app_user_id";
const BALANCE_STORAGE_KEY = "app_balance";
const AVATAR_STORAGE_KEY = "app_avatar_url";
const REFERRAL_STATS_STORAGE_KEY = "app_referral_stats";
const INVESTMENTS_STORAGE_KEY = "app_investments";
const ASSETS_STORAGE_KEY = "app_assets";
const APP_CONFIG_KEY = "app_config"; // Key for admin-controlled settings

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

// Function to generate a random 6-digit string
const generateUserId = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

const getDefaultConfig = (): AppConfig => ({
    paymentNumbers: {
        bKash: "01753567152",
        Nagad: "01792157184",
    },
    referralBonus: {
        click: 1,
        signup: 5,
    },
    withdrawalsEnabled: true,
});


export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<number>(0);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [referralStats, setReferralStats] = useState<ReferralStats>({ clicks: 0, signups: 0 });
  const [assets, setAssets] = useState<Asset[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [totalInvested, setTotalInvested] = useState(0);
  const [dailyProfit, setDailyProfit] = useState(0);
  const [appConfig, setAppConfig] = useState<AppConfig>(getDefaultConfig());
  
  const marketIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const loadConfig = () => {
    try {
        const storedConfig = localStorage.getItem(APP_CONFIG_KEY);
        if (storedConfig) {
            setAppConfig(JSON.parse(storedConfig));
        } else {
            // If no config, set the default one in localStorage
            localStorage.setItem(APP_CONFIG_KEY, JSON.stringify(getDefaultConfig()));
        }
    } catch (error) {
        console.error("Failed to parse app config from localStorage", error);
        setAppConfig(getDefaultConfig());
    }
  };

  useEffect(() => {
    // Check for user, balance and other data in localStorage on initial load
    try {
      loadConfig(); // Load app config first
      const storedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        const currentUser = JSON.parse(storedUser);
        setUser(currentUser);
        
        const storedUserId = localStorage.getItem(USER_ID_STORAGE_KEY);
        setUserId(storedUserId || "");
      
        const storedBalance = localStorage.getItem(BALANCE_STORAGE_KEY);
        setBalance(storedBalance ? parseFloat(storedBalance) : 1000);
        
        const storedAvatarUrl = localStorage.getItem(AVATAR_STORAGE_KEY);
        setAvatarUrl(storedAvatarUrl);
  
        const storedReferralStats = localStorage.getItem(REFERRAL_STATS_STORAGE_KEY);
        setReferralStats(storedReferralStats ? JSON.parse(storedReferralStats) : { clicks: 0, signups: 0 });
        
        const storedAssets = localStorage.getItem(ASSETS_STORAGE_KEY);
        setAssets(storedAssets ? JSON.parse(storedAssets) : generateInitialAssets());

        const storedInvestments = localStorage.getItem(INVESTMENTS_STORAGE_KEY);
        setInvestments(storedInvestments ? JSON.parse(storedInvestments) : []);
        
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

  // Effect to manage investments and profits
  useEffect(() => {
    const total = investments.reduce((acc, inv) => acc + inv.amount, 0);
    setTotalInvested(total);

    const profit = total * 0.10;
    setDailyProfit(profit);
  }, [investments]);

  // Effect for market simulation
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


  const login = (userData: User) => {
    const newUserId = generateUserId();
    const initialBalance = 1000;
    const initialStats = { clicks: 0, signups: 0 };
    const initialAssets = generateInitialAssets();

    setUser(userData);
    setUserId(newUserId);
    setBalance(initialBalance);
    setAvatarUrl(null);
    setReferralStats(initialStats);
    setAssets(initialAssets);
    setInvestments([]);

    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    localStorage.setItem(USER_ID_STORAGE_KEY, newUserId);
    localStorage.setItem(BALANCE_STORAGE_KEY, String(initialBalance));
    localStorage.removeItem(AVATAR_STORAGE_KEY);
    localStorage.setItem(REFERRAL_STATS_STORAGE_KEY, JSON.stringify(initialStats));
    localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(initialAssets));
    localStorage.setItem(INVESTMENTS_STORAGE_KEY, JSON.stringify([]));
  };

  const logout = () => {
    setUser(null);
    setUserId("");
    setBalance(0);
    setAvatarUrl(null);
    setReferralStats({ clicks: 0, signups: 0 });
    setInvestments([]);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(USER_ID_STORAGE_KEY);
    localStorage.removeItem(BALANCE_STORAGE_KEY);
    localStorage.removeItem(AVATAR_STORAGE_KEY);
    localStorage.removeItem(REFERRAL_STATS_STORAGE_KEY);
    localStorage.removeItem(INVESTMENTS_STORAGE_KEY);
  };
  
  const updateBalance = (amount: number) => {
      setBalance(prevBalance => {
          const newBalance = prevBalance + amount;
          localStorage.setItem(BALANCE_STORAGE_KEY, String(newBalance));
          return newBalance;
      });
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
    setInvestments(prev => {
      const updatedInvestments = [...prev, newInvestment];
      localStorage.setItem(INVESTMENTS_STORAGE_KEY, JSON.stringify(updatedInvestments));
      return updatedInvestments;
    });
    toast({ title: "Investment Successful!", description: `You invested ৳${amount} in ${asset.name}.` });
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

    setInvestments(prev => {
      const updatedInvestments = prev.filter(inv => inv.assetId !== assetId);
      localStorage.setItem(INVESTMENTS_STORAGE_KEY, JSON.stringify(updatedInvestments));
      return updatedInvestments;
    });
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

  const contextValue: AuthContextType = {
    user,
    loading,
    login,
    logout,
    balance,
    userId,
    avatarUrl,
    updateAvatar,
    updateBalance,
    referralStats,
    assets,
    getAssetById,
    toggleFavorite,
    investments,
    totalInvested,
    dailyProfit,
    addInvestment,
    sellInvestment,
    appConfig,
    reloadConfig: loadConfig,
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
