import {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
} from "react";

const RiriContext = createContext(null);

export function RiriProvider({ children }) {
  const [ririMessage, setRiriMessage] = useState(null);

  const timerRef = useRef(null);

  const dismissRiriMessage = useCallback(() => {
    clearTimeout(timerRef.current);
    setRiriMessage(null);
  }, []);

  const showRiriMessage = useCallback(
    ({
      message,
      emotion = "friendly",
      duration = 12000,
    }) => {
      clearTimeout(timerRef.current);

      setRiriMessage({
        message,
        emotion,
      });

      if (duration > 0) {
        timerRef.current = setTimeout(() => {
          setRiriMessage(null);
        }, duration);
      }
    },
    []
  );

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  return (
    <RiriContext.Provider
      value={{
        ririMessage,
        showRiriMessage,
        dismissRiriMessage,
      }}
    >
      {children}
    </RiriContext.Provider>
  );
}

export function useRiri() {
  const context = useContext(RiriContext);

  if (!context) {
    throw new Error(
      "useRiri must be used within RiriProvider"
    );
  }

  return context;
}