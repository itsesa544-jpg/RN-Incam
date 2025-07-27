
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useRef, useCallback } from "react";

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
    earning: number;
    favorite: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  balance: number;
  referralStats: ReferralStats;
  investments: Investment[];
  assets: Asset[];
  getAssetById: (id: string) => Asset | undefined;
  toggleFavorite: (id: string) => void;
  login: (user: User) => void;
  logout: () => void;
  updateBalance: (amount: number) => void;
  addInvestment: (investment: Omit<Investment, 'purchaseDate'>) => void;
  sellInvestment: (investmentIndex: number) => void;
  incrementReferralClicks: () => void;
  incrementReferralSignups: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "app_user";
const BALANCE_STORAGE_KEY = "app_balance";
const REFERRAL_STATS_STORAGE_KEY = "app_referral_stats";
const INVESTMENTS_STORAGE_KEY = "app_investments";
const ASSETS_STORAGE_KEY = "app_assets";
const REFERRER_REWARD_PENDING_KEY = "app_referrer_reward_pending";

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
                price: Math.random() * 7 + 3,
                change: (Math.random() - 0.5) * 0.5,
                earning: Math.random() * 1,
                favorite: false,
            });
        });
    }
    return assets;
};


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<number>(0);
  const [referralStats, setReferralStats] = useState<ReferralStats>({ clicks: 0, signups: 0 });
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  
  const marketIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Check for user, balance and referral stats in localStorage on initial load
    try {
      const storedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        const currentUser = JSON.parse(storedUser);
        setUser(currentUser);
      
        const storedBalance = localStorage.getItem(BALANCE_STORAGE_KEY);
        const initialBalance = 100; // Always ensure at least 100
        const currentBalance = storedBalance ? parseFloat(storedBalance) : initialBalance;
        
        if (currentBalance < initialBalance) {
             setBalance(initialBalance);
             localStorage.setItem(BALANCE_STORAGE_KEY, String(initialBalance));
        } else {
            setBalance(currentBalance);
        }
  
        const storedReferralStats = localStorage.getItem(REFERRAL_STATS_STORAGE_KEY);
        if (storedReferralStats) {
          setReferralStats(JSON.parse(storedReferralStats));
        } else {
            const initialStats = { clicks: 0, signups: 0 };
            setReferralStats(initialStats);
            localStorage.setItem(REFERRAL_STATS_STORAGE_KEY, JSON.stringify(initialStats));
        }
        
        const storedInvestments = localStorage.getItem(INVESTMENTS_STORAGE_KEY);
        if (storedInvestments) {
            setInvestments(JSON.parse(storedInvestments));
        }

        const storedAssets = localStorage.getItem(ASSETS_STORAGE_KEY);
        if (storedAssets) {
            setAssets(JSON.parse(storedAssets));
        } else {
            const initialAssets = generateInitialAssets();
            setAssets(initialAssets);
            localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(initialAssets));
        }
        
        // Check if there's a pending reward for this user (as a referrer)
        const pendingReward = localStorage.getItem(REFERRER_REWARD_PENDING_KEY);
        if(pendingReward) {
            const rewardAmount = parseFloat(pendingReward);
            if (!isNaN(rewardAmount)) {
                updateBalance(rewardAmount);
            }
            localStorage.removeItem(REFERRER_REWARD_PENDING_KEY);
        }
      } else {
         setBalance(100);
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
    // This effect runs the market simulation
    marketIntervalRef.current = setInterval(() => {
        setAssets(prevAssets => {
            const newAssets = prevAssets.map(asset => {
                const fluctuation = (Math.random() - 0.5) * 0.25;
                let newPrice = asset.price + fluctuation;

                if (newPrice > 10) newPrice = 10 - (Math.random() * 0.1);
                else if (newPrice < 2) newPrice = 2 + (Math.random() * 0.1);

                const change = newPrice - asset.price;
                return { ...asset, price: newPrice, change: change };
            });
            localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(newAssets));
            return newAssets;
        });
    }, 3000); 

    return () => {
        if (marketIntervalRef.current) {
            clearInterval(marketIntervalRef.current);
        }
    };
  }, []);


  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    
    const initialBalance = 100;
    setBalance(initialBalance);
    localStorage.setItem(BALANCE_STORAGE_KEY, String(initialBalance));
    
    const initialStats = { clicks: 0, signups: 0 };
    setReferralStats(initialStats);
    localStorage.setItem(REFERRAL_STATS_STORAGE_KEY, JSON.stringify(initialStats));
    
    const initialAssets = generateInitialAssets();
    setAssets(initialAssets);
    localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(initialAssets));

    setInvestments([]);
    localStorage.removeItem(INVESTMENTS_STORAGE_KEY);
  };

  const logout = () => {
    setUser(null);
    setBalance(0);
    setReferralStats({ clicks: 0, signups: 0 });
    setInvestments([]);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(BALANCE_STORAGE_KEY);
    localStorage.removeItem(REFERRAL_STATS_STORAGE_KEY);
    localStorage.removeItem(INVESTMENTS_STORAGE_KEY);
    // Do not clear assets on logout, so they are available for the next user.
  };
  
  const updateBalance = (amount: number) => {
      setBalance(prevBalance => {
          const newBalance = prevBalance + amount;
          localStorage.setItem(BALANCE_STORAGE_KEY, String(newBalance));
          return newBalance;
      });
  };

  const addInvestment = (investment: Omit<Investment, 'purchaseDate'>) => {
    setInvestments(prevInvestments => {
        const newInvestment: Investment = {
            ...investment,
            purchaseDate: new Date().toISOString(),
        };
        const newInvestments = [...prevInvestments, newInvestment];
        localStorage.setItem(INVESTMENTS_STORAGE_KEY, JSON.stringify(newInvestments));
        return newInvestments;
    });
  };

  const sellInvestment = (investmentIndex: number) => {
    setInvestments(prevInvestments => {
        const newInvestments = prevInvestments.filter((_, index) => index !== investmentIndex);
        localStorage.setItem(INVESTMENTS_STORAGE_KEY, JSON.stringify(newInvestments));
        return newInvestments;
    });
  };

  const incrementReferralClicks = () => {
    updateBalance(1); // 1 Taka per click
    setReferralStats(prevStats => {
        const newStats = { ...prevStats, clicks: prevStats.clicks + 1 };
        localStorage.setItem(REFERRAL_STATS_STORAGE_KEY, JSON.stringify(newStats));
        return newStats;
    });
  };

  const incrementReferralSignups = () => {
      updateBalance(5); // 5 Taka per signup
      setReferralStats(prevStats => {
          const newStats = { ...prevStats, signups: prevStats.signups + 1 };
          localStorage.setItem(REFERRAL_STATS_STORAGE_KEY, JSON.stringify(newStats));
          return newStats;
      });
  };

  const getAssetById = useCallback((id: string) => {
    return assets.find(asset => asset.id === id);
  }, [assets]);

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
    updateBalance,
    referralStats,
    incrementReferralClicks,
    incrementReferralSignups,
    investments,
    addInvestment,
    sellInvestment,
    assets,
    getAssetById,
    toggleFavorite,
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
