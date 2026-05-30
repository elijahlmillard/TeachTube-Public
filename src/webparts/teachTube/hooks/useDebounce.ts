import { useState, useEffect } from 'react';

// ─── useDebounce ──────────────────────────────────────────────────────────────
// Delays updating a value until the user stops typing for `delay` milliseconds
// Prevents spamming the Cohere API on every keystroke
// Usage: const debouncedValue = useDebounce(value, 600);
const useDebounce = (value: string, delay: number): string => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup — cancels the timer if value changes before delay is up
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;