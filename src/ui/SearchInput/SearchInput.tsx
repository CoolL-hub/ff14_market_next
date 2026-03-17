"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useRef, useState, useTransition } from "react";
import { useDebouncedCallback } from "use-debounce";

export default function SearchInput() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [value, setValue] = useState(searchParams.get("q") ?? "");

  const handleSearch = useDebouncedCallback((value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set("q", value);
    } else {
      params.delete("q");
    }
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  }, 300);

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={e => {
          const v = e.target.value
          setValue(v)
          handleSearch(v)
        }}
        placeholder="Search..."
        className="w-full border-b border-neutral-300 dark:border-neutral-700 bg-transparent py-2 pr-8 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-900 dark:focus:border-neutral-100 transition-colors"
      />
      {isPending && (
        <span className="absolute right-0 top-2.5 h-3 w-3 animate-spin rounded-full border border-neutral-400 border-t-transparent" />
      )}
      {!!value && !isPending && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            handleSearch("");
          }}
          className="text-neutral-300 hover:text-neutral-600 transition-colors absolute right-0 p-4 lh-0 cursor-pointer"
        >
          ×
        </button>
      )}
    </div>
  );
}
