
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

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

interface AuthContextType {
  user: User | null;
  loading: boolean;
  balance: number;
  referralStats: ReferralStats;
  investments: Investment[];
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


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState<number>(0);
  const [referralStats, setReferralStats] = useState<ReferralStats>({ clicks: 0, signups: 0 });
  const [investments, setInvestments] = useState<Investment[]>([]);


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
    // This is a placeholder for a backend call.
    // For now, we assume the referrer is the currently logged-in user.
    // In a real app, you'd pass the referrer's ID.
    updateBalance(1); // 1 Taka per click
    setReferralStats(prevStats => {
        const newStats = { ...prevStats, clicks: prevStats.clicks + 1 };
        localStorage.setItem(REFERRAL_STATS_STORAGE_KEY, JSON.stringify(newStats));
        return newStats;
    });
  };

  const incrementReferralSignups = () => {
      // This is also a placeholder for a backend call.
      updateBalance(5); // 5 Taka per signup
      setReferralStats(prevStats => {
          const newStats = { ...prevStats, signups: prevStats.signups + 1 };
          localStorage.setItem(REFERRAL_STATS_STORAGE_KEY, JSON.stringify(newStats));
          return newStats;
      });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, balance, updateBalance, referralStats, incrementReferralClicks, incrementReferralSignups, investments, addInvestment, sellInvestment }}>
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
