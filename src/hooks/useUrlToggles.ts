"use client";

import { useSearchParams } from "next/navigation";

/** Open/closed state kept in the URL as repeated `?name=value` parameters. */
export function useUrlToggles(name: string) {
  const searchParams = useSearchParams();
  const open = new Set(searchParams.getAll(name));

  const toggle = (value: string) => {
    // Read the address bar directly so quick successive clicks don't overwrite each other.
    const params = new URLSearchParams(window.location.search);
    const values = new Set(params.getAll(name));
    if (!values.delete(value)) values.add(value);
    params.delete(name);
    values.forEach((v) => params.append(name, v));
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };

  return { isOpen: (value: string) => open.has(value), toggle };
}
