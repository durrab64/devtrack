import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  Database,
  Download,
  Info,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Checkbox } from '../components/common/Checkbox';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Input } from '../components/common/Input';
import { PageHeader } from '../components/common/PageHeader';
import { Panel } from '../components/common/Panel';
import { Select } from '../components/common/Select';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { parseAppDataJson } from '../services/dataValidation';
import { getStoredDataSizeBytes } from '../services/storage';
import type {
  AppData,
  TaskCategory,
  Theme,
  Priority,
} from '../types';
import { APP_VERSION } from '../utils/appConstants';
import {
  CATEGORY_OPTIONS,
  PRIORITY_OPTIONS,
} from '../utils/constants';
import { formatTimestamp, getTodayString } from '../utils/date';

interface PendingImport {
  data: AppData;
  skipped: number;
  fileName: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function SettingsPage() {
  useDocumentTitle('Settings');

  const {
    tasks,
    projects,
    topics,
    skills,
    preferences,
    lastSavedAt,
    updatePreferences,
    replaceAllData,
    resetAllData,
    getSnapshot,
  } = useApp();
  const { showToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(
    null,
  );
  const [clearOpen, setClearOpen] = useState(false);

  const storageSize = getStoredDataSizeBytes();

  function selectTheme(theme: Theme) {
    updatePreferences({ theme });
  }

  function handleExport() {
    const snapshot = getSnapshot();
    const json = JSON.stringify(snapshot, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `devtrack-backup-${getTodayString()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    showToast('Backup downloaded.');
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (file === undefined) {
      return;
    }

    setIsImporting(true);
    setImportError(null);

    try {
      const raw = await file.text();
      const result = parseAppDataJson(raw);

      if (result.data === null) {
        const message = result.error ?? 'The backup could not be read.';
        setImportError(message);
        showToast(message, 'error');
        return;
      }

      setPendingImport({
        data: result.data,
        skipped: result.skipped,
        fileName: file.name,
      });
    } catch {
      const message = 'The selected file could not be read.';
      setImportError(message);
      showToast(message, 'error');
    } finally {
      setIsImporting(false);
    }
  }

  function confirmImport() {
    if (pendingImport === null) {
      return;
    }

    replaceAllData(pendingImport.data);
    showToast(
      pendingImport.skipped > 0
        ? `Backup imported. ${pendingImport.skipped} unreadable entries were skipped.`
        : 'Backup imported successfully.',
      pendingImport.skipped > 0 ? 'info' : 'success',
    );
    setPendingImport(null);
    setImportError(null);
  }

  function confirmClear() {
    resetAllData();
    setClearOpen(false);
    showToast('All data cleared. DevTrack has been reset.');
  }

  return (
    <div className="page">
      <PageHeader
        title="Settings"
        description="Theme, task defaults, backups and the data stored in this browser."
      />

      <div className="settings-grid">
        <Panel
          title="Appearance"
          subtitle="Dark mode is the default."
          action={<Palette size={17} aria-hidden="true" />}
        >
          <div className="theme-options" role="group" aria-label="Color theme">
            <button
              type="button"
              className={`theme-option${
                preferences.theme === 'dark' ? ' is-active' : ''
              }`}
              onClick={() => selectTheme('dark')}
              aria-pressed={preferences.theme === 'dark'}
            >
              <Moon size={20} aria-hidden="true" />
              <span>Dark</span>
            </button>
            <button
              type="button"
              className={`theme-option${
                preferences.theme === 'light' ? ' is-active' : ''
              }`}
              onClick={() => selectTheme('light')}
              aria-pressed={preferences.theme === 'light'}
            >
              <Sun size={20} aria-hidden="true" />
              <span>Light</span>
            </button>
          </div>
        </Panel>

        <Panel
          title="Profile"
          subtitle="Used only in this local workspace."
          action={<User size={17} aria-hidden="true" />}
        >
          <Input
            label="Display name"
            value={preferences.displayName}
            onChange={(event) =>
              updatePreferences({ displayName: event.target.value })
            }
            placeholder="Developer"
            hint="Shown in the sidebar. Leave blank to use “Developer”."
            maxLength={40}
          />
        </Panel>
      </div>

      <Panel
        title="Task preferences"
        subtitle="Defaults applied when you create a new task."
      >
        <div className="settings-form-grid">
          <Select
            label="Default priority"
            value={preferences.defaultTaskPriority}
            onChange={(event) =>
              updatePreferences({
                defaultTaskPriority: event.target.value as Priority,
              })
            }
            options={PRIORITY_OPTIONS}
          />
          <Select
            label="Default category"
            value={preferences.defaultTaskCategory}
            onChange={(event) =>
              updatePreferences({
                defaultTaskCategory: event.target.value as TaskCategory,
              })
            }
            options={CATEGORY_OPTIONS}
          />
        </div>

        <Checkbox
          checked={preferences.showCompletedInToday}
          onChange={(checked) =>
            updatePreferences({ showCompletedInToday: checked })
          }
          label="Show completed tasks on the Today page"
          description="Turn this off to focus only on what is still open."
        />
      </Panel>

      <Panel
        title="Data management"
        subtitle="Everything is stored in this browser's LocalStorage."
        action={<Database size={17} aria-hidden="true" />}
      >
        <ul className="data-summary">
          <li>
            <span>Tasks</span>
            <strong>{tasks.length}</strong>
          </li>
          <li>
            <span>Projects</span>
            <strong>{projects.length}</strong>
          </li>
          <li>
            <span>Learning topics</span>
            <strong>{topics.length}</strong>
          </li>
          <li>
            <span>Skills</span>
            <strong>{skills.length}</strong>
          </li>
          <li>
            <span>Storage used</span>
            <strong>{formatBytes(storageSize)}</strong>
          </li>
        </ul>

        <p className="panel__note">
          Changes save automatically.{' '}
          {lastSavedAt !== null
            ? `Last saved at ${formatTimestamp(lastSavedAt, 'h:mm a')}.`
            : 'Waiting for the first save…'}
        </p>

        {importError !== null && (
          <div className="alert alert--error" role="alert">
            <Info size={17} aria-hidden="true" />
            <span>{importError}</span>
          </div>
        )}

        <div className="settings-actions">
          <Button icon={<Download size={16} />} onClick={handleExport}>
            Export JSON backup
          </Button>

          <Button
            icon={<Upload size={16} />}
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
          >
            {isImporting ? 'Reading file…' : 'Import JSON backup'}
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Choose a DevTrack backup file"
            onChange={handleImportFile}
          />

          <Button
            variant="danger"
            icon={<Trash2 size={16} />}
            onClick={() => setClearOpen(true)}
          >
            Clear all data
          </Button>
        </div>

        <p className="settings-note">
          Export first if you want a copy you can restore later. Importing a
          backup replaces all current data.
        </p>
      </Panel>

      <Panel
        title="About DevTrack"
        subtitle="A local-first learning and task tracker."
        action={<Info size={17} aria-hidden="true" />}
      >
        <div className="about-grid">
          <div>
            <p className="about-label">Version</p>
            <p className="about-value">{APP_VERSION}.0</p>
          </div>
          <div>
            <p className="about-label">Built with</p>
            <p className="about-value">
              React, TypeScript, Vite, React Router, date-fns
            </p>
          </div>
          <div>
            <p className="about-label">Privacy</p>
            <p className="about-value about-value--with-icon">
              <ShieldCheck size={15} aria-hidden="true" />
              No account, backend or analytics. Your data never leaves this
              browser.
            </p>
          </div>
        </div>

        <p className="settings-note about-note">
          DevTrack can be installed from your browser's address bar or app menu.
          Installed or not, the workspace stays in this browser profile and is
          not synchronized to other devices.
        </p>
      </Panel>

      <ConfirmDialog
        isOpen={pendingImport !== null}
        title="Replace all data?"
        message={
          pendingImport === null
            ? ''
            : `"${pendingImport.fileName}" contains ${pendingImport.data.tasks.length} tasks, ${pendingImport.data.projects.length} projects and ${pendingImport.data.topics.length} learning topics. Importing it will replace everything currently saved.`
        }
        confirmLabel="Replace data"
        onConfirm={confirmImport}
        onCancel={() => setPendingImport(null)}
      />

      <ConfirmDialog
        isOpen={clearOpen}
        title="Clear all data?"
        message="This permanently deletes all tasks, projects, learning progress, skills and preferences from this browser. Export a backup first if you may want them back."
        confirmLabel="Clear everything"
        onConfirm={confirmClear}
        onCancel={() => setClearOpen(false)}
      />
    </div>
  );
}
