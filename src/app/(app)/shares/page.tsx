
"use client";

import React, { useState, useMemo } from 'react';
import { useAuth, Asset } from '@/context/auth-context';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Star, Search, ArrowUp, ArrowDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

type Category = "Currencies" | "Crypto" | "Commodities" | "Stocks"

export default function SharesPage() {
    const { assets, toggleFavorite, formatCurrency } = useAuth();
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<Category>('Stocks');
    const [showFavorites, setShowFavorites] = useState(false);

    const filteredAssets = useMemo(() => {
        let assetsToFilter = assets;

        if (showFavorites) {
            assetsToFilter = assetsToFilter.filter(asset => asset.favorite);
        } else {
            assetsToFilter = assetsToFilter.filter(asset => asset.category === activeTab);
        }
        
        return assetsToFilter.filter(asset => 
            asset.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [assets, searchTerm, activeTab, showFavorites]);
    
    const getInitials = (name: string) => {
        const parts = name.split(/[\s/()]+/);
        if (parts.length > 1 && parts[1]) {
            return parts[0].charAt(0) + parts[1].charAt(0);
        }
        return name.substring(0, 2);
    }

    const renderAssetList = (assets: Asset[]) => (
        <div className="space-y-2">
            {assets.map(asset => (
                <div 
                    key={asset.id} 
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted"
                >
                    <div className="flex items-center gap-4 flex-1" onClick={() => router.push(`/shares/${asset.id}`)}>
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-lg">
                           {getInitials(asset.name)}
                        </div>
                        <div>
                            <p className="font-semibold">{asset.name}</p>
                            <p className="text-xs text-muted-foreground">{asset.category}</p>
                        </div>
                    </div>
                    <div className="text-right flex-shrink-0" onClick={() => router.push(`/shares/${asset.id}`)}>
                        <p className="font-mono font-semibold">{formatCurrency(asset.price)}</p>
                         <div className={`text-xs font-mono flex items-center justify-end gap-1 ${asset.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {asset.change >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                            {Math.abs(asset.change).toFixed(2)}%
                        </div>
                    </div>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="ml-2" 
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(asset.id)
                        }}
                    >
                        <Star className={cn("h-5 w-5", asset.favorite ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground")} />
                    </Button>
                </div>
            ))}
        </div>
    );

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold">Select Trade Pair</h1>
                <p className="text-muted-foreground">Choose an asset to start investing.</p>
            </div>

            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as Category)}>
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="Currencies">Currencies</TabsTrigger>
                    <TabsTrigger value="Crypto">Crypto</TabsTrigger>
                    <TabsTrigger value="Commodities">Commodities</TabsTrigger>
                    <TabsTrigger value="Stocks">Stocks</TabsTrigger>
                </TabsList>
                
                <div className="mt-4 flex gap-2">
                    <Button 
                        variant={showFavorites ? "default" : "outline"} 
                        size="icon" 
                        className="shrink-0"
                        onClick={() => setShowFavorites(!showFavorites)}
                    >
                        <Star className={cn("h-4 w-4", showFavorites && "fill-yellow-400 text-white")} />
                    </Button>
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search" 
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="mt-4">
                    {filteredAssets.length > 0 ? (
                        renderAssetList(filteredAssets)
                    ) : (
                        <div className="text-center py-10 text-muted-foreground">
                            <p>No assets found.</p>
                        </div>
                    )}
                </div>
            </Tabs>
        </div>
    );
}
