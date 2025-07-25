"use client";

import React, { useState, useEffect } from "react";

export default function HomePage() {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const countDownDate = new Date(
      new Date().getTime() + 24 * 60 * 60 * 1000
    ).getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = countDownDate - now;

      const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(
        String(hours).padStart(2, "0") +
          ":" +
          String(minutes).padStart(2, "0") +
          ":" +
          String(seconds).padStart(2, "0")
      );

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft("00:00:00");
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-[calc(100vh-10rem)] w-full flex-col items-center justify-center gap-4 rounded-xl border border-dashed">
      {timeLeft && (
        <div className="text-center">
          <span className="font-semibold text-lg">Offer ends in:</span>
          <div className="text-4xl font-bold text-primary p-2 rounded-lg bg-primary/10 mt-2">
            {timeLeft}
          </div>
        </div>
      )}
      <div className="text-center">
        <h1 className="text-2xl font-bold">শুরু করা যাক</h1>
        <p className="text-muted-foreground">আপনার অ্যাপ তৈরি করতে প্রস্তুত।</p>
      </div>
    </div>
  );
}
