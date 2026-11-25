import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { streamSuggestion } from '@api/StylistApi';

type StylistState = {
  status: 'loading' | 'streaming' | 'done' | 'failed';
  text: string;
};

const INITIAL: StylistState = { status: 'loading', text: '' };

export const useStylist = (productId: number) => {
  const [state, setState] = useState(INITIAL);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let text = '';

    const onText = (piece: string) => {
      if (signal.aborted) return;
      text += piece;
      setState({ status: 'streaming', text });
    };

    streamSuggestion(productId, onText, signal).then(
      () => {
        if (signal.aborted) return;
        setState({ status: 'done', text });
        // once and whole: a screen reader would stumble over the pieces
        AccessibilityInfo.announceForAccessibility(text);
      },
      () => {
        if (!signal.aborted) setState({ status: 'failed', text: '' });
      },
    );

    return () => controller.abort();
  }, [productId, attempt]);

  const retry = () => {
    setState(INITIAL);
    setAttempt(attempt + 1);
  };

  return { ...state, retry };
};
