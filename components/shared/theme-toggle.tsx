import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  // Determine the icon and text based on the resolvedTheme
  const displayIcon = resolvedTheme === 'dark' ? (
    <Sun className="h-4 w-4 text-yellow-500" />
  ) : (
    <Moon className="h-4 w-4 text-muted" />
  );

  const displayText = resolvedTheme === 'dark' ? 'Light' : 'Dark';

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="flex items-center gap-2 rounded-full border border-line2 bg-surface p-1 pr-3 transition-colors hover:border-accent hover:shadow-md active:scale-[0.98] dark:border-line2 dark:bg-surface dark:hover:border-accent cursor-pointer"
    >
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-raised dark:bg-raised">
        {displayIcon}
      </div>
      <span className="text-xs font-medium text-muted dark:text-ink2">
        {displayText}
      </span>
    </button>
  );
}