import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

const TICK_MS = 24;
const CHARS_PER_TICK = 2;

/** Reveals text at an even pace, however unevenly the network delivers it. */
export const useTypedText = (text: string) => {
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(0);
  const isTyping = !reduceMotion && count < text.length;

  useEffect(() => {
    if (!isTyping) return;
    const timer = setInterval(
      () => setCount(current => current + CHARS_PER_TICK),
      TICK_MS,
    );
    return () => clearInterval(timer);
  }, [isTyping]);

  return reduceMotion ? text : text.slice(0, count);
};
