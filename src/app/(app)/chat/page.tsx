
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Search, Send, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

// Mock messages
const mockMessages = [
  { id: 1, sender: { id: '123456', name: 'Alice' }, text: 'Hey everyone, how is the market today?' },
  { id: 2, sender: { id: '789012', name: 'Bob' }, text: 'Looks volatile! I am betting on Gold.' },
  { id: 3, sender: { id: 'currentUser', name: 'You' }, text: 'I agree, Gold seems like a good choice. I just invested.' },
  { id: 4, sender: { id: '345678', name: 'Charlie' }, text: 'I am thinking about crypto. BTC/USD is looking interesting.' },
  { id: 5, sender: { id: '901234', name: 'David' }, text: 'Be careful with crypto, it can be very unpredictable.' },
];

export default function ChatPage() {
  const router = useRouter();
  const { userId, user } = useAuth();
  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    const message = {
      id: messages.length + 1,
      sender: { id: 'currentUser', name: 'You' },
      text: newMessage,
    };

    setMessages([...messages, message]);
    setNewMessage('');
    // In a real app, you would send the message to a server here.
  };
  
   const handleSearch = (e: React.FormEvent) => {
     e.preventDefault();
     // In a real app, this would search for a user and open a private chat.
     // For this mock, we'll just show an alert.
     alert(`Searching for user ID: ${searchTerm}`);
   };

  const getInitials = (name: string) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };


  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center p-4 border-b">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <h1 className="text-xl font-bold ml-4">Global Chat</h1>
      </div>

       <form onSubmit={handleSearch} className="p-4 border-b flex items-center gap-2">
            <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search for user by ID..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button type="submit">Search</Button>
        </form>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((msg) => {
            const isCurrentUser = msg.sender.id === 'currentUser';
            return (
              <div
                key={msg.id}
                className={cn(
                  'flex items-end gap-2',
                  isCurrentUser ? 'justify-end' : 'justify-start'
                )}
              >
                {!isCurrentUser && (
                  <Avatar className="h-8 w-8">
                     <AvatarFallback>{getInitials(msg.sender.name)}</AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'max-w-xs rounded-lg p-3',
                    isCurrentUser
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  )}
                >
                  {!isCurrentUser && (
                     <p className="text-xs font-semibold mb-1">{msg.sender.name}</p>
                  )}
                  <p className="text-sm">{msg.text}</p>
                </div>
                 {isCurrentUser && (
                  <Avatar className="h-8 w-8">
                     <AvatarFallback>
                        {user ? getInitials(user.identifier) : <User />}
                     </AvatarFallback>
                  </Avatar>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>

      <div className="p-4 border-t">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            autoComplete="off"
          />
          <Button type="submit" size="icon">
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
