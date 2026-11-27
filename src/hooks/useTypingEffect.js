import { useEffect, useState } from "react";

/**
 * Types and deletes the given words in a loop.
 * With `disabled` (e.g. reduced motion), it shows the first word without animating.
 */
export default function useTypingEffect(words, { typeSpeed = 70, deleteSpeed = 35, pause = 1400, disabled = false } = {}) {
  const [state, setState] = useState({ index: 0, length: 0, deleting: false });

  useEffect(() => {
    if (disabled || words.length === 0) return undefined;
    const word = words[state.index % words.length];
    const typedAll = !state.deleting && state.length === word.length;
    const deletedAll = state.deleting && state.length === 0;
    const delay = typedAll ? pause : state.deleting ? deleteSpeed : typeSpeed;

    const timer = setTimeout(() => {
      setState((s) => {
        if (typedAll) return { ...s, deleting: true };
        if (deletedAll) return { index: (s.index + 1) % words.length, length: 0, deleting: false };
        return { ...s, length: s.length + (s.deleting ? -1 : 1) };
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [state, words, typeSpeed, deleteSpeed, pause, disabled]);

  if (disabled || words.length === 0) return words[0] ?? "";
  return words[state.index % words.length].slice(0, state.length);
}
