
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

type Phone = {
  phone_name: string;
};

type SearchBarProps = {
  onSearch: (query: string) => void;
  onRandomPhone: () => void;
};

export default function SearchBar({
  onSearch,
  onRandomPhone,
}: SearchBarProps) {
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [phones, setPhones] = useState<Phone[]>([]);
  const [suggestions, setSuggestions] = useState<Phone[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const searchRef = useRef<HTMLDivElement>(null);


  // Fetch phone names from the API
  useEffect(() => {
    async function fetchPhones() {
      try {
        const response = await fetch("/api/phones");

        if (!response.ok) {
          throw new Error("Failed to fetch phones");
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          setPhones(data);
        }
      } catch (error) {
        console.error("Error fetching phones:", error);
      }
    }

    fetchPhones();
  }, []);

  // Generate suggestions whenever the query changes
  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const filtered = phones
      .filter((phone) =>
        phone.phone_name
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      )
      .slice(0, 8);

    setSuggestions(filtered);
    setShowSuggestions(true);
    setActiveIndex(-1);
  }, [query, phones]);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Select a suggestion
  function handleSelect(phone: Phone) {
    setQuery("");
    setShowSuggestions(false);

    router.push(
      `/result/${encodeURIComponent(phone.phone_name)}`
    );
  }

  // Handle keyboard navigation
  function handleKeyDown(
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (!showSuggestions || suggestions.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex((previous) =>
        previous < suggestions.length - 1
          ? previous + 1
          : 0
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((previous) =>
        previous > 0
          ? previous - 1
          : suggestions.length - 1
      );
    }

    if (event.key === "Escape") {
      setShowSuggestions(false);
      setActiveIndex(-1);
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      handleSelect(suggestions[activeIndex]);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (query.trim()) {
      const searchQuery = query.trim();

      setQuery("");
      setShowSuggestions(false);

      onSearch(searchQuery);
    }
  }

  
return (
  <form
    onSubmit={handleSubmit}
    className="flex w-full flex-col items-center"
  >
    {/* Search container */}
    <div
      ref={searchRef}
      className="grid w-full max-w-xl grid-cols-1"
    >
      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (query.trim()) {
            setShowSuggestions(true);
          }
        }}
        placeholder="Search your smartphone..."
        autoComplete="off"
        className="col-start-1 row-start-1 block w-full min-w-0 box-border rounded-full border border-gray-200 bg-[#f1f3f4] px-6 py-4 text-gray-900 outline-none transition hover:shadow-md focus:border-gray-300"
      />

      {showSuggestions && query.trim() && (
        <div
  className="col-start-1 row-start-2 mt-2 w-full min-w-0 border border-gray-200 bg-white shadow-lg"
  style={{
    borderRadius: "20px",
    overflow: "hidden",
  }}
>
          {suggestions.length > 0 ? (
            <ul className="max-h-72 overflow-y-auto py-2">
              {suggestions.map((phone, index) => (
                <li key={phone.phone_name}>
                  <button
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      handleSelect(phone);
                    }}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`flex w-full items-center justify-start px-6 py-3 text-left text-sm text-gray-800 ${
                      activeIndex === index
                        ? "bg-gray-100"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    {phone.phone_name}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-6 py-4 text-sm text-gray-500">
              No matching phones found.
            </p>
          )}
        </div>
      )}
    </div>

    {/* Buttons */}
    <div className="mt-6 flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={onRandomPhone}
        className="rounded-full border border-gray-200 bg-[#f8f9fa] px-6 py-3 text-sm text-gray-800 hover:border-gray-400 hover:shadow-sm"
      >
        Random Phone
      </button>

      <button
        type="submit"
        className="rounded-full border border-gray-200 bg-[#f8f9fa] px-6 py-3 text-sm text-gray-800 hover:border-gray-400 hover:shadow-sm"
      >
        Search Phone
      </button>
    </div>
  </form>
);
}