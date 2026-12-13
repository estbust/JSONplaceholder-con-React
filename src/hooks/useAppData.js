import { useContext } from 'react';
import { AppDataContext } from '../context/AppDataContext.jsx';

/**
 * Hook personalizado para consumir el estado y las acciones de AppDataContext.
 *
 * @returns {import('react').ContextType<typeof AppDataContext>}
 */
export function useAppData() {
  const context = useContext(AppDataContext);

  if (!context) {
    throw new Error('useAppData debe utilizarse dentro de un <AppDataProvider>.');
  }

  return context;
}
