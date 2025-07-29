
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface User {
  fullName: string;
  identifier: string;
  password?: string; // Should not be stored long-term, only for session
}

interface AllUsersInfo {
    id: string;
    identifier: string;
    realBalance: number;
}

export interface ReferralStats {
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

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userIdentifier: string;
  amount: number;
  method: string;
  accountNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}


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
}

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
  totalInvestedWithProfit: number;
  dailyProfit: number;
  accountMode: AccountMode;
  depositRequests: DepositRequest[];
  withdrawalRequests: WithdrawalRequest[];
  allUsers: AllUsersInfo[];
  currency: Currency;
  toggleCurrency: () => void;
  formatCurrency: (amount: number, currencyCode?: CurrencyCode) => string;
  setAccountMode: (mode: AccountMode) => void;
  getAssetById: (id: string) => Asset | undefined;
  toggleFavorite: (id: string) => void;
  login: (credentials: Omit<User, 'fullName'>) => boolean;
  signup: (userData: User, refCode: string | null) => boolean;
  logout: () => void;
  updateBalance: (amount: number, mode?: AccountMode, targetUserIdentifier?: string) => void;
  updateAvatar: (url: string) => void;
  addInvestment: (assetId: string, amount: number) => void;
  sellInvestment: (assetId: string) => void;
  addDepositRequest: (request: Omit<DepositRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => void;
  handleDepositRequest: (requestId: string, newStatus: 'approved' | 'rejected') => void;
  addWithdrawalRequest: (request: Omit<WithdrawalRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => void;
  handleWithdrawalRequest: (requestId: string, newStatus: 'approved' | 'rejected') => void;
  getAllReferralStats: () => { identifier: string; stats: ReferralStats }[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "app_user";
const ALL_USERS_DATA_KEY = "app_all_users_data";

// User-specific keys will be prefixed with the user's identifier
const USER_DATA_PREFIX = "app_user_data";

// Global data keys
const ASSETS_STORAGE_KEY = "app_assets";
const DEPOSIT_REQUESTS_KEY = "app_deposit_requests_all_users";
const WITHDRAWAL_REQUESTS_KEY = "app_withdrawal_requests_all_users";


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
                price: Math.random() * 9 + 1,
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
  
  const [dailyProfit, setDailyProfit] = useState<number>(0);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [referralStats, setReferralStats] = useState<ReferralStats>({ clicks: 0, signups: 0 });
  const [assets, setAssets] = useState<Asset[]>([]);
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);
  const [allUsers, setAllUsers] = useState<AllUsersInfo[]>([]);
  const [currency, setCurrency] = useState<Currency>(currencies.BDT);
  
  const marketIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const profitIntervalRef = useRef<NodeJS.Timeout | null>(null);


  const balance = accountMode === 'real' ? realBalance : demoBalance;
  const investments = accountMode === 'real' ? realInvestments : demoInvestments;
  const totalInvested = investments.reduce((acc, inv) => acc + inv.amount, 0);
  const totalInvestedWithProfit = totalInvested + dailyProfit;

  const getLocalStorageItem = (key: string) => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(key);
  };
  
  const setLocalStorageItem = (key: string, value: string) => {
    if (typeof window === 'undefined') return;
      localStorage.setItem(key, value);
  };

  const loadAllUsersData = useCallback(() => {
    const allUsersData: (User & {id: string})[] = JSON.parse(getLocalStorageItem(ALL_USERS_DATA_KEY) || "[]");
    const usersInfo = allUsersData.map(userInfo => {
        const userRealBalanceKey = `${USER_DATA_PREFIX}_${userInfo.identifier}_realBalance`;
        const realBalance = parseFloat(getLocalStorageItem(userRealBalanceKey) || "0");
        return { id: userInfo.id, identifier: userInfo.identifier, realBalance };
    });
    setAllUsers(usersInfo);
  }, []);

  const getAllReferralStats = useCallback(() => {
    const allUsersData: (User & {id: string})[] = JSON.parse(getLocalStorageItem(ALL_USERS_DATA_KEY) || "[]");
    return allUsersData.map(userInfo => {
        const userReferralKey = `${USER_DATA_PREFIX}_${userInfo.identifier}_referralStats`;
        const stats: ReferralStats = JSON.parse(getLocalStorageItem(userReferralKey) || '{"clicks": 0, "signups": 0}');
        return { identifier: userInfo.identifier, stats };
    });
  }, []);

  const loadUserSession = useCallback((identifier: string) => {
    const allUsersData: (User & {id: string})[] = JSON.parse(getLocalStorageItem(ALL_USERS_DATA_KEY) || "[]");
    const loggedInUser = allUsersData.find(u => u.identifier === identifier);
    
    if (!loggedInUser) {
        logout();
        return;
    };
    
    setUser(loggedInUser);
    setUserId(loggedInUser.id);
    
    // User-specific data keys
    const accountModeKey = `${USER_DATA_PREFIX}_${loggedInUser.identifier}_accountMode`;
    const realBalanceKey = `${USER_DATA_PREFIX}_${loggedInUser.identifier}_realBalance`;
    const realInvestmentsKey = `${USER_DATA_PREFIX}_${loggedInUser.identifier}_realInvestments`;
    const demoBalanceKey = `${USER_DATA_PREFIX}_${loggedInUser.identifier}_demoBalance`;
    const demoInvestmentsKey = `${USER_DATA_PREFIX}_${loggedInUser.identifier}_demoInvestments`;
    const avatarKey = `${USER_DATA_PREFIX}_${loggedInUser.identifier}_avatar`;
    const referralKey = `${USER_DATA_PREFIX}_${loggedInUser.identifier}_referralStats`;
    const currencyKey = `${USER_DATA_PREFIX}_${loggedInUser.identifier}_currency`;

    const storedMode = getLocalStorageItem(accountModeKey) as AccountMode | null;
    const storedCurrency = getLocalStorageItem(currencyKey) as CurrencyCode | null;

    setAccountModeState(storedMode || 'real');
    setCurrency(currencies[storedCurrency || 'BDT']);
    setRealBalance(parseFloat(getLocalStorageItem(realBalanceKey) || "0"));
    setRealInvestments(JSON.parse(getLocalStorageItem(realInvestmentsKey) || "[]"));
    setDemoBalance(parseFloat(getLocalStorageItem(demoBalanceKey) || "10000"));
    setDemoInvestments(JSON.parse(getLocalStorageItem(demoInvestmentsKey) || "[]"));
    setAvatarUrl(getLocalStorageItem(avatarKey));
    setReferralStats(JSON.parse(getLocalStorageItem(referralKey) || '{"clicks": 0, "signups": 0}'));
    
    // Set user in storage to persist session
    setLocalStorageItem(USER_STORAGE_KEY, JSON.stringify(loggedInUser));

    // Load global data
    let storedAssets = getLocalStorageItem(ASSETS_STORAGE_KEY);
    if (!storedAssets) {
        const initialAssets = generateInitialAssets();
        storedAssets = JSON.stringify(initialAssets);
        setLocalStorageItem(ASSETS_STORAGE_KEY, storedAssets);
    }
    setAssets(JSON.parse(storedAssets));
    setDepositRequests(JSON.parse(getLocalStorageItem(DEPOSIT_REQUESTS_KEY) || "[]"));
    setWithdrawalRequests(JSON.parse(getLocalStorageItem(WITHDRAWAL_REQUESTS_KEY) || "[]"));
    loadAllUsersData();
    setLoading(false);
  }, [loadAllUsersData]);
  
  useEffect(() => {
    try {
      const storedUser = getLocalStorageItem(USER_STORAGE_KEY);
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        loadUserSession(parsedUser.identifier);
      } else {
        setLoading(false); // No user, stop loading
      }
    } catch (error) {
      console.error("Failed to parse user data from localStorage", error);
      setLoading(false);
    }
  }, [loadUserSession]);
  
  const calculateAndSetProfit = useCallback(() => {
    const currentInvestments = accountMode === 'real' ? realInvestments : demoInvestments;
    if (currentInvestments.length === 0) {
      setDailyProfit(0);
      return;
    }
    
    const now = new Date();
    
    const totalProfit = currentInvestments.reduce((acc, investment) => {
        const purchaseDate = new Date(investment.purchaseDate);
        const minutesElapsed = (now.getTime() - purchaseDate.getTime()) / (1000 * 60);
        const profitPerMinute = (investment.amount * 0.10) / (24 * 60);
        return acc + (minutesElapsed * profitPerMinute);
    }, 0);

    setDailyProfit(totalProfit);
  }, [accountMode, realInvestments, demoInvestments]);

  useEffect(() => {
    marketIntervalRef.current = setInterval(() => {
        setAssets(prevAssets => {
            if (prevAssets.length === 0) return [];
            const newAssets = prevAssets.map(asset => {
                const fluctuation = (Math.random() - 0.5) * (asset.price * 0.01);
                const newPrice = Math.max(0.01, asset.price + fluctuation);
                const change = ((newPrice - asset.price) / asset.price) * 100;
                return { ...asset, price: newPrice, change: change };
            });
            setLocalStorageItem(ASSETS_STORAGE_KEY, JSON.stringify(newAssets));
            return newAssets;
        });
    }, 2000);
    
    profitIntervalRef.current = setInterval(calculateAndSetProfit, 1000); // Update profit every second

    return () => {
        if (marketIntervalRef.current) clearInterval(marketIntervalRef.current);
        if (profitIntervalRef.current) clearInterval(profitIntervalRef.current);
    };
  }, [calculateAndSetProfit]);

  const setAccountMode = (mode: AccountMode) => {
    setAccountModeState(mode);
    if(user) {
        setLocalStorageItem(`${USER_DATA_PREFIX}_${user.identifier}_accountMode`, mode);
    }
  };
  
  const toggleCurrency = () => {
      setCurrency(prev => {
          const newCurrencyCode = prev.code === 'BDT' ? 'USD' : 'BDT';
          if(user) {
            setLocalStorageItem(`${USER_DATA_PREFIX}_${user.identifier}_currency`, newCurrencyCode);
          }
          return currencies[newCurrencyCode];
      });
  };

  const formatCurrency = (amount: number, currencyCode?: CurrencyCode) => {
      const targetCurrency = currencyCode ? currencies[currencyCode] : currency;
      const convertedAmount = amount * targetCurrency.rate;
      return `${targetCurrency.symbol}${convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };
  
  const signup = (userData: User, refCode: string | null): boolean => {
    let allUsersData: (User & {id: string})[] = JSON.parse(getLocalStorageItem(ALL_USERS_DATA_KEY) || "[]");
    const existingUser = allUsersData.find(u => u.identifier === userData.identifier);
    
    if (existingUser) {
        return false; // User already exists
    }
    
    const currentUserId = generateUserId();
    const newUser = { id: currentUserId, ...userData };
    allUsersData.push(newUser);
    setLocalStorageItem(ALL_USERS_DATA_KEY, JSON.stringify(allUsersData));
    
    // Initialize data for new user
    const identifier = userData.identifier;
    setLocalStorageItem(`${USER_DATA_PREFIX}_${identifier}_realBalance`, "0");
    setLocalStorageItem(`${USER_DATA_PREFIX}_${identifier}_realInvestments`, JSON.stringify([]));
    setLocalStorageItem(`${USER_DATA_PREFIX}_${identifier}_demoBalance`, "10000");
    setLocalStorageItem(`${USER_DATA_PREFIX}_${identifier}_demoInvestments`, JSON.stringify([]));
    setLocalStorageItem(`${USER_DATA_PREFIX}_${identifier}_referralStats`, JSON.stringify({ clicks: 0, signups: 0 }));
    setLocalStorageItem(`${USER_DATA_PREFIX}_${identifier}_accountMode`, 'real');
    setLocalStorageItem(`${USER_DATA_PREFIX}_${identifier}_currency`, 'BDT');


    // Handle referral logic here if needed

    loadUserSession(userData.identifier);
    return true;
  };
  
  const login = (credentials: Omit<User, 'fullName'>): boolean => {
    let allUsersData: (User & {id: string})[] = JSON.parse(getLocalStorageItem(ALL_USERS_DATA_KEY) || "[]");
    let existingUser = allUsersData.find(u => u.identifier === credentials.identifier && u.password === credentials.password);
    
    // Special case for admin: if account doesn't exist, create it on first login.
    if (credentials.identifier === '01792157184' && credentials.password === 'Mdesa1111' && !existingUser) {
        const adminData = {
            fullName: "Admin",
            identifier: "01792157184",
            password: "Mdesa1111"
        };
        signup(adminData, null); // Sign up admin without ref code
        allUsersData = JSON.parse(getLocalStorageItem(ALL_USERS_DATA_KEY) || "[]");
        existingUser = allUsersData.find(u => u.identifier === credentials.identifier);
    }

    if (existingUser) {
        loadUserSession(existingUser.identifier);
        return true;
    }

    return false;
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
    setDailyProfit(0);
    localStorage.removeItem(USER_STORAGE_KEY);
  };
  
  const updateBalance = (amount: number, mode: AccountMode = accountMode, targetUserIdentifier?: string) => {
    const identifier = targetUserIdentifier || user?.identifier;
    if (!identifier) return;

    const balanceKey = mode === 'real' ? `${USER_DATA_PREFIX}_${identifier}_realBalance` : `${USER_DATA_PREFIX}_${identifier}_demoBalance`;
    
    if (identifier === user?.identifier) {
        const setBalance = mode === 'real' ? setRealBalance : setDemoBalance;
        setBalance(prev => {
            const newBalance = prev + amount;
            setLocalStorageItem(balanceKey, String(newBalance));
            return newBalance;
        });
    } else { 
        const currentBalance = parseFloat(getLocalStorageItem(balanceKey) || (mode === 'demo' ? "10000" : "0"));
        const newBalance = currentBalance + amount;
        setLocalStorageItem(balanceKey, String(newBalance));
    }
    loadAllUsersData();
  };

  const updateAvatar = (url: string) => {
    if (!user) return;
    setAvatarUrl(url);
    setLocalStorageItem(`${USER_DATA_PREFIX}_${user.identifier}_avatar`, url);
  };

  const addInvestment = (assetId: string, amount: number) => {
    if (!user) return;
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
    
    const investmentsKey = accountMode === 'real' ? `${USER_DATA_PREFIX}_${user.identifier}_realInvestments` : `${USER_DATA_PREFIX}_${user.identifier}_demoInvestments`;
    const setInvestments = accountMode === 'real' ? setRealInvestments : setDemoInvestments;

    setInvestments(prev => {
        const updated = [...prev, newInvestment];
        setLocalStorageItem(investmentsKey, JSON.stringify(updated));
        return updated;
    });

    toast({ title: "Investment Successful!", description: `You invested ${formatCurrency(amount)} in ${asset.name} (${accountMode} mode).` });
  };

  const sellInvestment = (assetId: string) => {
    if (!user) return;
    const investment = investments.find(inv => inv.assetId === assetId);
    if (!investment) {
       toast({ variant: "destructive", title: "Investment not found" });
      return;
    }
    
    const now = new Date();
    const purchaseDate = new Date(investment.purchaseDate);
    
    const minutesElapsed = (now.getTime() - purchaseDate.getTime()) / (1000 * 60);
    const profitPerMinute = (investment.amount * 0.10) / (24 * 60);
    const profit = minutesElapsed * profitPerMinute;
    
    updateBalance(investment.amount + profit);
    
    const investmentsKey = accountMode === 'real' ? `${USER_DATA_PREFIX}_${user.identifier}_realInvestments` : `${USER_DATA_PREFIX}_${user.identifier}_demoInvestments`;
    const setInvestments = accountMode === 'real' ? setRealInvestments : setDemoInvestments;

    setInvestments(prev => {
        const updated = prev.filter(inv => inv.assetId !== assetId);
        setLocalStorageItem(investmentsKey, JSON.stringify(updated));
        return updated;
    });

    toast({ title: "Investment Sold!", description: `You sold your investment in ${investment.assetName} and earned a profit of ${formatCurrency(profit)}.` });
  };

  const getAssetById = useCallback((id: string) => {
    const currentAssets = JSON.parse(getLocalStorageItem(ASSETS_STORAGE_KEY) || "[]") as Asset[];
    return currentAssets.find(asset => asset.id === id);
  }, []);

  const toggleFavorite = (id: string) => {
    setAssets(prevAssets => {
        const newAssets = prevAssets.map(asset => 
            asset.id === id ? { ...asset, favorite: !asset.favorite } : asset
        );
        setLocalStorageItem(ASSETS_STORAGE_KEY, JSON.stringify(newAssets));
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
    const allRequests = JSON.parse(getLocalStorageItem(DEPOSIT_REQUESTS_KEY) || "[]");
    const updatedRequests = [...allRequests, newRequest];
    setLocalStorageItem(DEPOSIT_REQUESTS_KEY, JSON.stringify(updatedRequests));
    setDepositRequests(updatedRequests);
  };

  const handleDepositRequest = (requestId: string, newStatus: 'approved' | 'rejected') => {
      const allRequests: DepositRequest[] = JSON.parse(getLocalStorageItem(DEPOSIT_REQUESTS_KEY) || "[]");
      let requestToHandle: DepositRequest | undefined;

      const updatedRequests = allRequests.map(req => {
          if (req.id === requestId) {
              requestToHandle = { ...req, status: newStatus };
              return requestToHandle;
          }
          return req;
      });

      setLocalStorageItem(DEPOSIT_REQUESTS_KEY, JSON.stringify(updatedRequests));
      setDepositRequests(updatedRequests);

      if (requestToHandle && newStatus === 'approved') {
          updateBalance(requestToHandle.amount, 'real', requestToHandle.userIdentifier);
          toast({
              title: "Deposit Approved",
              description: `${formatCurrency(requestToHandle.amount)} has been added to ${requestToHandle.userIdentifier}'s real balance.`
          });
      } else if (requestToHandle && newStatus === 'rejected') {
          toast({
              variant: "destructive",
              title: "Deposit Rejected",
              description: `The deposit request for ${formatCurrency(requestToHandle.amount)} from ${requestToHandle.userIdentifier} has been rejected.`
          });
      }
  };

  const addWithdrawalRequest = (request: Omit<WithdrawalRequest, 'id' | 'userId' | 'userIdentifier' | 'status' | 'date'>) => {
    if (!user) return;

    const newRequest: WithdrawalRequest = {
      id: `wd_${new Date().getTime()}`,
      userId: userId,
      userIdentifier: user.identifier,
      ...request,
      status: 'pending',
      date: new Date().toISOString(),
    };
    const allRequests: WithdrawalRequest[] = JSON.parse(getLocalStorageItem(WITHDRAWAL_REQUESTS_KEY) || "[]");
    const updatedRequests = [...allRequests, newRequest];
    setLocalStorageItem(WITHDRAWAL_REQUESTS_KEY, JSON.stringify(updatedRequests));
    setWithdrawalRequests(updatedRequests);
  };

  const handleWithdrawalRequest = (requestId: string, newStatus: 'approved' | 'rejected') => {
    const allRequests: WithdrawalRequest[] = JSON.parse(getLocalStorageItem(WITHDRAWAL_REQUESTS_KEY) || "[]");
    let requestToHandle: WithdrawalRequest | undefined;

    const updatedRequests = allRequests.map(req => {
      if (req.id === requestId) {
        requestToHandle = { ...req, status: newStatus };
        return requestToHandle;
      }
      return req;
    });

    setLocalStorageItem(WITHDRAWAL_REQUESTS_KEY, JSON.stringify(updatedRequests));
    setWithdrawalRequests(updatedRequests);

    if (requestToHandle) {
      if (newStatus === 'approved') {
        updateBalance(-requestToHandle.amount, 'real', requestToHandle.userIdentifier);
        toast({
          title: "Withdrawal Approved",
          description: `The withdrawal of ${formatCurrency(requestToHandle.amount)} for ${requestToHandle.userIdentifier} has been approved.`
        });
      } else if (requestToHandle && newStatus === 'rejected') {
        toast({
          variant: "destructive",
          title: "Withdrawal Rejected",
          description: `The request for ${formatCurrency(requestToHandle.amount)} from ${requestToHandle.userIdentifier} was rejected.`
        });
      }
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
    totalInvestedWithProfit,
    dailyProfit,
    accountMode,
    depositRequests,
    withdrawalRequests,
    allUsers,
    currency,
    toggleCurrency,
    formatCurrency,
    setAccountMode,
    getAssetById,
    toggleFavorite,
    login,
    signup,
    logout,
    updateBalance,
    updateAvatar,
    addInvestment,
    sellInvestment,
    addDepositRequest,
    handleDepositRequest,
    addWithdrawalRequest,
    handleWithdrawalRequest,
    getAllReferralStats,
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
