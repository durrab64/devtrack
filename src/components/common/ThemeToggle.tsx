import { Moon, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IconButton } from './Button';

export function ThemeToggle() {
  const { preferences, updatePreferences } = useApp();
  const isDark = preferences.theme === 'dark';

  return (
    <IconButton
      label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={() =>
        updatePreferences({ theme: isDark ? 'light' : 'dark' })
      }
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
    </IconButton>
  );
}
