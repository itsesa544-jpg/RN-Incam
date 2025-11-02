
"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Check, X, Users, ArrowDown, ArrowUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const statusVariant: { [key: string]: "default" | "secondary" | "destructive" } = {
  approved: "default",
  pending: "secondary",
  rejected: "destructive",
};

export default function AdminPage() {
  const { 
    isAdmin, 
    allUsers, 
    allDepositRequests, 
    allWithdrawalRequests, 
    handleDepositRequest, 
    handleWithdrawalRequest,
    formatCurrency
  } = useAuth();
  
  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Admin Panel</h1>
      
      <Tabs defaultValue="users">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users">
            <Users className="mr-2 h-4 w-4" /> Users ({allUsers.length})
          </TabsTrigger>
          <TabsTrigger value="deposits">
             <ArrowUp className="mr-2 h-4 w-4 text-green-500" /> Deposits ({allDepositRequests.filter(r => r.status === 'pending').length})
          </TabsTrigger>
          <TabsTrigger value="withdrawals">
            <ArrowDown className="mr-2 h-4 w-4 text-red-500" /> Withdrawals ({allWithdrawalRequests.filter(r => r.status === 'pending').length})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>All Users</CardTitle>
              <CardDescription>Manage all registered users.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User ID</TableHead>
                    <TableHead>Identifier</TableHead>
                    <TableHead className="text-right">Real Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allUsers.map(user => (
                    <TableRow key={user.uid}>
                      <TableCell className="font-mono">{user.uid}</TableCell>
                      <TableCell>{user.emailOrPhone}</TableCell>
                      <TableCell className="text-right">{formatCurrency(user.realBalance)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deposits">
          <Card>
            <CardHeader>
              <CardTitle>Deposit Requests</CardTitle>
              <CardDescription>Approve or reject deposit requests.</CardDescription>
            </CardHeader>
            <CardContent>
               <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Trx ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allDepositRequests.map(req => (
                    <TableRow key={req.id}>
                      <TableCell>{req.userIdentifier}</TableCell>
                      <TableCell>{formatCurrency(req.amount)}</TableCell>
                      <TableCell>{req.method}</TableCell>
                      <TableCell className="font-mono">{req.transactionId}</TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[req.status]} className="capitalize">{req.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {req.status === 'pending' && (
                          <div className="flex gap-2 justify-end">
                            <Button size="icon" variant="outline" className="text-green-500" onClick={() => handleDepositRequest(req.id, 'approved')}>
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="destructive" onClick={() => handleDepositRequest(req.id, 'rejected')}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="withdrawals">
           <Card>
            <CardHeader>
              <CardTitle>Withdrawal Requests</CardTitle>
              <CardDescription>Approve or reject withdrawal requests.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Account No.</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allWithdrawalRequests.map(req => (
                    <TableRow key={req.id}>
                      <TableCell>{req.userIdentifier}</TableCell>
                      <TableCell>{formatCurrency(req.amount)}</TableCell>
                      <TableCell>{req.method}</TableCell>
                      <TableCell className="font-mono">{req.accountNumber}</TableCell>
                      <TableCell>
                         <Badge variant={statusVariant[req.status]} className="capitalize">{req.status}</Badge>
                      </TableCell>
                       <TableCell className="text-right">
                        {req.status === 'pending' && (
                          <div className="flex gap-2 justify-end">
                            <Button size="icon" variant="outline" className="text-green-500" onClick={() => handleWithdrawalRequest(req.id, 'approved')}>
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="destructive" onClick={() => handleWithdrawalRequest(req.id, 'rejected')}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
