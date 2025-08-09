
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Search, Send, User, Bot } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { generateAdminNotice } from '@/ai/flows/generate-admin-notice';
import { useToast } from '@/hooks/use-toast';

// Mock messages
const initialMessages = [
  { id: 1, sender: { id: '123456', name: 'Alice' }, text: 'Hey everyone, how is the market today?' },
  { id: 2, sender: { id: '789012', name: 'Bob' }, text: 'Looks volatile! I am betting on Gold.' },
  { id: 3, sender: { id: 'admin', name: 'Admin', isAi: true }, text: 'Welcome to the chat! Remember to invest wisely. Ask me if you have any questions about how investing works.' },
  { id: 4, sender: { id: '345678', name: 'Charlie' }, text: 'I am thinking about crypto. BTC/USD is looking interesting.' },
];

export default function ChatPage() {
  const router = useRouter();
  const { user, userData, avatarUrl } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState(initialMessages);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    // We need to find the actual viewport div inside the ScrollArea component
    const viewport = scrollAreaRef.current?.querySelector('div[data-radix-scroll-area-viewport]');
    if (viewport) {
      viewport.scrollTop = viewport.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !user || isTyping) return;

    const userMessage = {
      id: messages.length + 1,
      sender: { id: user.uid, name: userData?.fullName || 'You' },
      text: newMessage,
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setIsTyping(true);

    try {
        const aiResponse = await generateAdminNotice({ topic: newMessage });
        const adminMessage = {
            id: messages.length + 2,
            sender: { id: 'admin', name: 'Admin', isAi: true },
            text: aiResponse.notice,
        };
        setMessages(prev => [...prev, adminMessage]);
    } catch (error) {
        console.error("AI response error:", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not get a response from the assistant."
        });
        const adminMessage = {
            id: messages.length + 2,
            sender: { id: 'admin', name: 'Admin', isAi: true },
            text: "Sorry, I am having trouble connecting right now.",
        };
        setMessages(prev => [...prev, adminMessage]);
    } finally {
        setIsTyping(false);
    }
  };
  
   const handleSearch = (e: React.FormEvent) => {
     e.preventDefault();
     // In a real app, this would search for a user and open a private chat.
     // For this mock, we'll just show an alert.
     toast({ title: "Coming soon!", description: `User search will be implemented in a future update.`})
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

      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.map((msg) => {
            const isCurrentUser = msg.sender.id === user?.uid;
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
                     {msg.sender.isAi ? <Bot /> : <AvatarFallback>{getInitials(msg.sender.name)}</AvatarFallback>}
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
                     <p className={cn("text-xs font-semibold mb-1", msg.sender.isAi ? "text-primary" : "")}>{msg.sender.name}</p>
                  )}
                  <p className="text-sm">{msg.text}</p>
                </div>
                 {isCurrentUser && (
                  <Avatar className="h-8 w-8">
                     <AvatarImage src={avatarUrl ?? undefined} />
                     <AvatarFallback>
                        {userData ? getInitials(userData.fullName) : <User />}
                     </AvatarFallback>
                  </Avatar>
                )}
              </div>
            );
          })}
          {isTyping && (
             <div className="flex items-end gap-2 justify-start">
                <Avatar className="h-8 w-8">
                    <Bot />
                </Avatar>
                <div className="max-w-xs rounded-lg p-3 bg-muted">
                    <p className="text-xs font-semibold mb-1 text-primary">Admin</p>
                    <div className="flex items-center space-x-1">
                        <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse"></span>
                    </div>
                </div>
             </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            autoComplete="off"
            disabled={isTyping}
          />
          <Button type="submit" size="icon" disabled={isTyping || !newMessage}>
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}

    