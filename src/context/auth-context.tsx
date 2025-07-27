
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from "react";

interface User {
  identifier: string; // email or phone
}

interface ReferralStats {
  clicks: number;
  signups: number;
}

export interface Investment {
  companyId: string;
  companyName: string;
  amount: number;
  purchaseDate: string;
}

export interface CompanyData {
    id: number;
    name: string;
    price: number;
    change: number;
    earning: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  balance: number;
  referralStats: ReferralStats;
  investments: Investment[];
  companyData: CompanyData[];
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
const REFERRER_REWARD_PENDING_KEY = "app_referrer_reward_pending";

const companyNames = [
  "Apple",
  "Microsoft",
  "Amazon",
  "Walmart",
  "Coca-Cola",
  "NYSE",
  "NASDAQ",
  "SSE",
  "Euronext",
  "JPX"
];

const initialCompanies: CompanyData[] = companyNames.map((name, i) => ({
  id: i + 1,
  name: name,
  price: Math.random() * 7 + 3,
  change: (Math.random() - 0.5) * 0.5,
  earning: Math.random() * 1,
}));


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<number>(0);
  const [referralStats, setReferralStats] = useState<ReferralStats>({ clicks: 0, signups: 0 });
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [companyData, setCompanyData] = useState<CompanyData[]>(initialCompanies);
  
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
      }
    } catch (error) {
      console.error("Failed to parse data from localStorage", error);
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(BALANCE_STORAGE_KEY);
      localStorage.removeItem(REFERRAL_STATS_STORAGE_KEY);
      localStorage.removeItem(INVESTMENTS_STORAGE_KEY);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // This effect runs the market simulation
    marketIntervalRef.current = setInterval(() => {
        setCompanyData(prevCompanies => 
            prevCompanies.map(c => {
                const fluctuation = (Math.random() - 0.5) * 0.25;
                let newPrice = c.price + fluctuation;

                if (newPrice > 10) newPrice = 10 - (Math.random() * 0.1);
                else if (newPrice < 2) newPrice = 2 + (Math.random() * 0.1);

                const change = newPrice - c.price;
                return { ...c, price: newPrice, change: change };
            })
        );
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
    companyData,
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
