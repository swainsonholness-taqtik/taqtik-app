import { Context, useContext } from 'react';

export const useSafeContext = <T>(Context: Context<T | null>) => {
  const context = useContext(Context);

  if (context === null) {
    throw new Error('Context Provider not found');
  }

  return context;
};
