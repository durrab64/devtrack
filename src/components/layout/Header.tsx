import { format } from 'date-fns';
import { Menu, Plus } from 'lucide-react';
import { Button, IconButton } from '../common/Button';
import { ThemeToggle } from '../common/ThemeToggle';

interface HeaderProps {
  onOpenSidebar: () => void;
  onQuickAdd: () => void;
}

export function Header({ onOpenSidebar, onQuickAdd }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__left">
        <IconButton
          label="Open navigation"
          className="app-header__menu"
          onClick={onOpenSidebar}
        >
          <Menu size={20} />
        </IconButton>

        <span className="app-header__mobile-title">DevTrack</span>

        <p className="app-header__context">
          <span className="app-header__status-dot" aria-hidden="true" />
          <span>Local workspace</span>
          <span className="app-header__divider" aria-hidden="true">
            ·
          </span>
          <span>{format(new Date(), 'EEEE, MMMM d')}</span>
        </p>
      </div>

      <div className="app-header__right">
        <ThemeToggle />
        <Button
          variant="primary"
          size="sm"
          icon={<Plus size={16} />}
          onClick={onQuickAdd}
        >
          New task
        </Button>
      </div>
    </header>
  );
}
