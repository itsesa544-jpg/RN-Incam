
"use client";

import React, { useState, useMemo } from 'react';
import { useAuth, CompanyData } from '@/context/auth-context';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Star, Search, ArrowUp, ArrowDown } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SharesPage() {
    const { companyData } = useAuth();
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('stocks');

    const filteredCompanies = useMemo(() => {
        return companyData.filter(company => 
            company.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [companyData, searchTerm]);

    const renderCompanyList = (companies: CompanyData[]) => (
        <div className="space-y-2">
            {companies.map(company => (
                <div 
                    key={company.id} 
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted"
                    onClick={() => router.push(`/shares/${company.id}`)}
                >
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-lg">
                           {company.name.charAt(0)}
                        </div>
                        <div>
                            <p className="font-semibold">{company.name}</p>
                            <p className="text-xs text-muted-foreground">Stock</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="font-mono font-semibold">৳{company.price.toFixed(2)}</p>
                         <div className={`text-xs font-mono flex items-center justify-end gap-1 ${company.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {company.change >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                            {Math.abs(company.change).toFixed(2)}%
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold">Select Trade Pair</h1>
                <p className="text-muted-foreground">Choose a stock to start investing.</p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="currencies" disabled>Currencies</TabsTrigger>
                    <TabsTrigger value="crypto" disabled>Crypto</TabsTrigger>
                    <TabsTrigger value="commodities" disabled>Commodities</TabsTrigger>
                    <TabsTrigger value="stocks">Stocks</TabsTrigger>
                </TabsList>
                
                <div className="mt-4 flex gap-2">
                    <Button variant="outline" size="icon" className="shrink-0">
                        <Star className="h-4 w-4" />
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

                <TabsContent value="stocks" className="mt-4">
                    {filteredCompanies.length > 0 ? (
                        renderCompanyList(filteredCompanies)
                    ) : (
                        <div className="text-center py-10 text-muted-foreground">
                            <p>No companies found for your search.</p>
                        </div>
                    )}
                </TabsContent>
                <TabsContent value="crypto">
                     <div className="text-center py-10 text-muted-foreground">
                        <p>Crypto assets are not available at the moment.</p>
                    </div>
                </TabsContent>
                {/* Other tabs can be added here */}
            </Tabs>
        </div>
    );
}
