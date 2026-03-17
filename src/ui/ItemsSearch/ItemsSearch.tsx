"use client";

import { useRouter } from "next/navigation";
import { useState, useRef, useEffect, useCallback, KeyboardEvent } from "react";
import { Categories, Items } from "../../../generated/prisma/browser";
import { getCategoryItemImages } from "@src/app/(categories)/[slug]/lib/getItemsIcon";
import VirtualList from "../VirtualList/VirtualList";


function useDebounce(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function ItemsSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [results, setResults] = useState<Items[]>([]);
  const [categories, setCategories] = useState<Categories[]>([]);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  const router = useRouter();

  // Fetch categories once on mount
  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((response) => setCategories(response.data))
      .catch(() => {});
  }, []);

  // Fetch items whenever query or category changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());

    fetch(`/api/items?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setResults(data);
        setActiveIndex(-1);
      })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  const handleSelect = useCallback((item: Items) => {
    setQuery(item.name);
    setOpen(false);
    setActiveIndex(-1);

    const category: Categories = categories.filter(
      (category) => category.id === item.categoryId,
    )[0];
    router.push(`/${category.slug}/${item.slug}`);
  }, [router, categories]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (!open) {
        if (e.key === "ArrowDown" || e.key === "Enter") setOpen(true);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, -1));
      } else if (e.key === "Enter" && activeIndex >= 0) {
        handleSelect(results[activeIndex]);
      } else if (e.key === "Escape") {
        setOpen(false);
        setActiveIndex(-1);
      }
    },
    [open, results, activeIndex, handleSelect],
  );

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="flex flex-col justify-start font-mono">
      <div ref={containerRef} className="relative max-sm:static">
        {/* Input */}
        <div
          className={`flex items-center border bg-white transition-all duration-150 ${
            open
              ? "border-neutral-900 shadow-[0_0_0_1px_#171717]"
              : "border-neutral-300"
          }`}
        >
          <svg
            className="ml-3 shrink-0 text-neutral-400"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search items..."
            className="w-full px-3 py-2.5 text-sm bg-transparent outline-none text-neutral-900 placeholder:text-neutral-400"
          />
          {loading && (
            <span className="mr-3 h-3 w-3 animate-spin rounded-full border border-neutral-400 border-t-transparent shrink-0" />
          )}
          {query && !loading && (
            <button
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="mr-3 text-neutral-300 hover:text-neutral-600 transition-colors"
            >
              ×
            </button>
          )}
        </div>

        {/* Dropdown */}
        {open && (
          <div className="absolute z-50 w-full mt-px border border-neutral-200 bg-white shadow-lg max-sm:left-0">
            {results.length === 0 && !loading ? (
              <div className="px-3 py-8 text-center text-xs text-neutral-400">
                No results{query ? ` for "${query}"` : ""}
              </div>
            ) : (
              <>
                <VirtualList<Items>
                  items={results}
                  onSelect={handleSelect}
                  activeIndex={activeIndex}
                  getKey={(item) => item.id}
                  renderItem={(item: Items, _, isActive: boolean) => {
                    const category = categories.filter((category: Categories) => category.id === item.categoryId)[0];
                    const preprocessedItem = getCategoryItemImages(category.name, [item])[0];

                    return (
                      <div className={`flex items-center px-3 h-full cursor-pointer transition-colors duration-75 ${
                        isActive ? "bg-neutral-900 text-white" : "hover:bg-neutral-100 text-neutral-800"
                      }`}>
                        <div className="scale-[0.7]">
                          <div style={preprocessedItem.style}></div>
                        </div>
                        <span className="text-sm font-mono truncate flex-1">{item.name}</span>
                        <span className={`text-xs ml-3 shrink-0 px-1.5 py-0.5 rounded font-mono ${
                          isActive ? "bg-white/20 text-white/80" : "bg-neutral-100 text-neutral-400"
                        }`}>
                          {category.name}
                        </span>
                      </div>
                    )
                  }}
                />
                <div className="border-t border-neutral-100 px-3 py-1.5 flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400">
                    {results.length.toLocaleString()} results
                  </span>
                  <span className="text-[11px] text-neutral-300">
                    ↑↓ navigate · ↵ select · esc close
                  </span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
