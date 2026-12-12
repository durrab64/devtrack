import { useState } from 'react';
import { FolderKanban, FolderPlus, Search } from 'lucide-react';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Project, ProjectStatus } from '../types';
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_OPTIONS,
} from '../utils/constants';

export function ProjectsPage() {
  useDocumentTitle('Projects');

  const { projects, deleteProject } = useApp();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>(
    'all',
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  const visibleProjects =
    statusFilter === 'all'
      ? projects
      : projects.filter((project) => project.status === statusFilter);

  function openCreate() {
    setEditingProject(null);
    setFormOpen(true);
  }

  function openEdit(project: Project) {
    setEditingProject(project);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingProject(null);
  }

  function confirmDelete() {
    if (deletingProject === null) {
      return;
    }
    deleteProject(deletingProject.id);
    showToast('Project deleted. Its tasks are still available.');
    setDeletingProject(null);
  }

  return (
    <div className="page">
      <PageHeader
        title="Projects"
        description="Group related work and track progress from first task to completion."
        actions={
          <Button
            variant="primary"
            icon={<FolderPlus size={16} />}
            onClick={openCreate}
          >
            New project
          </Button>
        }
      />

      {projects.length > 0 && (
        <div className="filter-pills" role="group" aria-label="Filter projects">
          <button
            type="button"
            className={`filter-pill${
              statusFilter === 'all' ? ' is-active' : ''
            }`}
            onClick={() => setStatusFilter('all')}
            aria-pressed={statusFilter === 'all'}
          >
            All
            <span className="filter-pill__count">{projects.length}</span>
          </button>
          {PROJECT_STATUS_OPTIONS.map((option) => {
            const count = projects.filter(
              (project) => project.status === option.value,
            ).length;
            return (
              <button
                key={option.value}
                type="button"
                className={`filter-pill${
                  statusFilter === option.value ? ' is-active' : ''
                }`}
                onClick={() => setStatusFilter(option.value)}
                aria-pressed={statusFilter === option.value}
              >
                {PROJECT_STATUS_LABELS[option.value]}
                <span className="filter-pill__count">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {visibleProjects.length > 0 ? (
        <div className="project-grid">
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={openEdit}
              onDelete={setDeletingProject}
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={22} />}
          title="No projects yet"
          message="Create a project to group tasks and see its progress add up automatically."
          action={
            <Button
              variant="primary"
              icon={<FolderPlus size={16} />}
              onClick={openCreate}
            >
              Create a project
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={<Search size={22} />}
          title="No projects in this status"
          message="Try a different status filter to see your other projects."
          action={
            <Button onClick={() => setStatusFilter('all')}>
              Show all projects
            </Button>
          }
        />
      )}

      <ProjectFormModal
        isOpen={formOpen}
        onClose={closeForm}
        project={editingProject}
      />

      <ConfirmDialog
        isOpen={deletingProject !== null}
        title="Delete project?"
        message={
          deletingProject === null
            ? ''
            : `"${deletingProject.title}" will be deleted. Its tasks will be kept as standalone tasks.`
        }
        confirmLabel="Delete project"
        onConfirm={confirmDelete}
        onCancel={() => setDeletingProject(null)}
      />
    </div>
  );
}
