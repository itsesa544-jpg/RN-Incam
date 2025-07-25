"use client";

import React, { useState, useEffect } from "react";

const TOTAL_DURATION = 24 * 60 * 60; // 24 hours in seconds
const INITIAL_AMOUNT = 100;
const DAILY_INCREASE = 10;

export default function HomePage() {
  const [timeLeft, setTimeLeft] = useState("");
  const [amount, setAmount] = useState(INITIAL_AMOUNT);

  useEffect(() => {
    const countDownDate = new Date(
      new Date().getTime() + TOTAL_DURATION * 1000
    ).getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = countDownDate - now;

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft("00:00:00");
        setAmount(INITIAL_AMOUNT + DAILY_INCREASE);
      } else {
        const hours = Math.floor(distance / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTimeLeft(
          String(hours).padStart(2, "0") +
            ":" +
            String(minutes).padStart(2, "0") +
            ":" +
            String(seconds).padStart(2, "0")
        );
        
        const elapsedSeconds = TOTAL_DURATION - Math.floor(distance / 1000);
        const addedAmount = (elapsedSeconds / TOTAL_DURATION) * DAILY_INCREASE;
        setAmount(INITIAL_AMOUNT + addedAmount);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-[calc(100vh-10rem)] w-full flex-col items-center justify-center gap-8 rounded-xl border border-dashed">
      {timeLeft && (
        <div className="text-center">
          <span className="font-semibold text-lg">Offer ends in:</span>
          <div className="text-6xl font-bold text-primary p-2 rounded-lg mt-2">
            {timeLeft}
          </div>
        </div>
      )}
       <div className="text-center">
          <span className="font-semibold text-lg">Current Amount:</span>
          <div className="text-5xl font-bold text-primary p-4 rounded-lg bg-primary/10 mt-2">
            ৳{amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
    </div>
  );
}
