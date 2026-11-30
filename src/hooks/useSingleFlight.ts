import { useRef } from 'react';

type Release = () => void;

export function useSingleFlight() {
  const inFlight = useRef(false);

  return (start: (release: Release) => void) => {
    if (inFlight.current) return;
    inFlight.current = true;
    start(() => {
      inFlight.current = false;
    });
  };
}
