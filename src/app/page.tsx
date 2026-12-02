
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import Logo from "@/components/Logo";
import SearchBar from "@/components/SearchBar";

export default function Home() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function handleSearch(query: string) {
    if (!query.trim()) return;

    setMessage("Searching...");

    try {
      const response = await fetch("/api/phones");

      if (!response.ok) {
        throw new Error("Failed to fetch phones");
      }

      const phones = await response.json();

      const match = phones.find(
        (phone: { phone_name: string }) =>
          phone.phone_name.toLowerCase() === query.trim().toLowerCase()
      );

      if (match) {
        setMessage("");
        router.push(
          `/result/${encodeURIComponent(match.phone_name)}`
        );
      } else {
        setMessage("Phone not found in our database.");
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    }
  }

  async function handleRandomPhone() {
    setMessage("Finding a random phone...");

    try {
      const response = await fetch("/api/phones");

      if (!response.ok) {
        throw new Error("Failed to fetch phones");
      }

      const phones = await response.json();

      if (!Array.isArray(phones) || phones.length === 0) {
        setMessage("No phones available in the database.");
        return;
      }

      const randomPhone =
        phones[Math.floor(Math.random() * phones.length)];

      setMessage("");

      router.push(
        `/result/${encodeURIComponent(randomPhone.phone_name)}`
      );
    } catch {
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4">
      <div className="flex w-full flex-col items-center gap-8">
        <Logo />

        <SearchBar
          onSearch={handleSearch}
          onRandomPhone={handleRandomPhone}
        />

        <p className="text-sm text-gray-600">{message}</p>
      </div>

      <div className="fixed bottom-4 right-5 text-xs text-gray-500">
        v1.0.0
      </div>

      <div className="fixed bottom-4 left-5 text-xs text-gray-500">
        Note: Based on the specifications only. May not reflect the real life performance.
      </div>
    </main>
  );
}
