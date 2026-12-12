import { useState } from 'react';
import { Inbox, Plus, Search } from 'lucide-react';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/common/Button';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TaskList } from '../components/tasks/TaskList';
import { TaskToolbar } from '../components/tasks/TaskToolbar';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Task, TaskCategory, TaskFilter, TaskSort } from '../types';
import {
  filterTasks,
  filterTasksByCategory,
  getFilterCounts,
  searchTasks,
  sortTasks,
} from '../utils/tasks';

export function TasksPage() {
  useDocumentTitle('My Tasks');

  const { tasks, deleteTask } = useApp();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [sort, setSort] = useState<TaskSort>('due-asc');
  const [category, setCategory] = useState<TaskCategory | 'all'>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const counts = getFilterCounts(tasks);

  const visibleTasks = sortTasks(
    filterTasksByCategory(
      searchTasks(filterTasks(tasks, filter), search),
      category,
    ),
    sort,
  );

  function openCreate() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingTask(null);
  }

  function clearFilters() {
    setSearch('');
    setFilter('all');
    setCategory('all');
  }

  function confirmDelete() {
    if (deletingTask === null) {
      return;
    }
    deleteTask(deletingTask.id);
    showToast('Task deleted.');
    setDeletingTask(null);
  }

  return (
    <div className="page">
      <PageHeader
        title="My Tasks"
        description="Capture what needs doing, then filter and sort it into a clear plan."
        actions={
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={openCreate}
          >
            New task
          </Button>
        }
      />

      <TaskToolbar
        search={search}
        onSearchChange={setSearch}
        filter={filter}
        onFilterChange={setFilter}
        sort={sort}
        onSortChange={setSort}
        category={category}
        onCategoryChange={setCategory}
        counts={counts}
      />

      {tasks.length > 0 && (
        <p className="list-summary">
          Showing <strong>{visibleTasks.length}</strong> of{' '}
          <strong>{tasks.length}</strong> tasks
        </p>
      )}

      {visibleTasks.length > 0 ? (
        <TaskList
          tasks={visibleTasks}
          onEdit={openEdit}
          onDelete={setDeletingTask}
          emptyIcon={<Inbox size={22} />}
          emptyTitle="No tasks"
          emptyMessage="Create your first task to get started."
        />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<Inbox size={22} />}
          title="No tasks yet"
          message="Add your first task and start making progress on your learning plan."
          action={
            <Button
              variant="primary"
              icon={<Plus size={16} />}
              onClick={openCreate}
            >
              Create a task
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={<Search size={22} />}
          title="No matching tasks"
          message="Nothing matches these search and filter settings. Try a broader view."
          action={
            <Button onClick={clearFilters}>Clear filters</Button>
          }
        />
      )}

      <TaskFormModal
        isOpen={formOpen}
        onClose={closeForm}
        task={editingTask}
      />

      <ConfirmDialog
        isOpen={deletingTask !== null}
        title="Delete task?"
        message={
          deletingTask === null
            ? ''
            : `"${deletingTask.title}" will be permanently deleted. This cannot be undone.`
        }
        confirmLabel="Delete task"
        onConfirm={confirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
}
