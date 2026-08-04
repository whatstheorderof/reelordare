"use client";

import { useEffect, useState } from "react";

/**
 * Polite live region. Screen readers announce selected players and challenge
 * text without stealing focus from the game.
 */
export function Announcer({ message }: { message: string }) {
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!message) return;
    // Clear first so repeated identical messages are still announced.
    setValue("");
    const id = window.setTimeout(() => setValue(message), 60);
    return () => window.clearTimeout(id);
  }, [message]);

  return (
    <div aria-live="polite" aria-atomic="true" className="sr-only-live">
      {value}
    </div>
  );
}
