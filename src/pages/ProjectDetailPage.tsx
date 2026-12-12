import { useState } from 'react';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import {
  ArrowLeft,
  CalendarRange,
  FolderKanban,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { ProgressBar } from '../components/common/ProgressBar';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TaskList } from '../components/tasks/TaskList';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Task } from '../types';
import { PROJECT_STATUS_LABELS } from '../utils/constants';
import { formatDate } from '../utils/date';
import { getProjectProgress } from '../utils/projects';
import { getProjectTasks, sortTasks } from '../utils/tasks';

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  const {
    projects,
    tasks,
    deleteProject,
    deleteTask,
  } = useApp();
  const { showToast } = useToast();

  const project = projects.find((item) => item.id === projectId);

  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [deleteProjectOpen, setDeleteProjectOpen] = useState(false);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  useDocumentTitle(project?.title ?? 'Project');

  if (project === undefined) {
    return (
      <div className="page">
        <Link to="/projects" className="back-link">
          <ArrowLeft size={15} aria-hidden="true" /> All projects
        </Link>
        <EmptyState
          icon={<FolderKanban size={22} />}
          title="Project not found"
          message="It may have been deleted, or the link may be incorrect."
          action={
            <Button onClick={() => navigate('/projects')}>
              Browse projects
            </Button>
          }
        />
      </div>
    );
  }

  const progress = getProjectProgress(project.id, tasks);
  const projectTasks = sortTasks(
    getProjectTasks(tasks, project.id),
    'due-asc',
  );
  const daysLeft = differenceInCalendarDays(
    parseISO(project.targetDate),
    new Date(),
  );

  function openCreateTask() {
    setEditingTask(null);
    setTaskFormOpen(true);
  }

  function openEditTask(task: Task) {
    setEditingTask(task);
    setTaskFormOpen(true);
  }

  function closeTaskForm() {
    setTaskFormOpen(false);
    setEditingTask(null);
  }

  function confirmTaskDelete() {
    if (deletingTask === null) {
      return;
    }
    deleteTask(deletingTask.id);
    showToast('Task deleted.');
    setDeletingTask(null);
  }

  function confirmProjectDelete() {
    const projectToDelete = project?.id;
    if (projectToDelete === undefined) {
      return;
    }
    deleteProject(projectToDelete);
    showToast('Project deleted. Its tasks are still available.');
    setDeleteProjectOpen(false);
    navigate('/projects');
  }

  return (
    <div className="page">
      <Link to="/projects" className="back-link">
        <ArrowLeft size={15} aria-hidden="true" /> All projects
      </Link>

      <PageHeader
        title={project.title}
        description={
          project.description !== ''
            ? project.description
            : 'No description provided for this project.'
        }
        actions={
          <>
            <Button
              icon={<Pencil size={15} />}
              onClick={() => setEditProjectOpen(true)}
            >
              Edit
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 size={15} />}
              onClick={() => setDeleteProjectOpen(true)}
            >
              Delete
            </Button>
          </>
        }
      />

      <div className="project-overview">
        <section className="project-overview__card">
          <div className="project-overview__heading">
            <h2>Task progress</h2>
            <Badge
              tone={
                project.status === 'completed'
                  ? 'success'
                  : project.status === 'on-hold'
                    ? 'warning'
                    : 'info'
              }
              dot
            >
              {PROJECT_STATUS_LABELS[project.status]}
            </Badge>
          </div>

          <div className="project-overview__percent">
            <strong>{progress.percent}%</strong>
            <span>
              {progress.completedTasks} of {progress.totalTasks} tasks
              completed
            </span>
          </div>

          <ProgressBar
            value={progress.percent}
            tone={progress.percent === 100 ? 'success' : 'accent'}
            label={`${project.title} progress`}
          />
        </section>

        <section className="project-overview__card">
          <div className="project-overview__heading">
            <h2>Timeline</h2>
            <CalendarRange size={17} aria-hidden="true" />
          </div>

          <dl className="project-details">
            <div>
              <dt>Start date</dt>
              <dd>{formatDate(project.startDate)}</dd>
            </div>
            <div>
              <dt>Target date</dt>
              <dd>{formatDate(project.targetDate)}</dd>
            </div>
            <div>
              <dt>Schedule</dt>
              <dd>
                {daysLeft < 0
                  ? `${Math.abs(daysLeft)} days past target`
                  : daysLeft === 0
                    ? 'Target is today'
                    : `${daysLeft} days remaining`}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="page-section">
        <div className="section-heading">
          <h2 className="section-heading__title">Project tasks</h2>
          <div className="section-heading__tools">
            {projectTasks.length > 0 && (
              <span className="section-heading__count">
                {progress.completedTasks}/{projectTasks.length} done
              </span>
            )}
            <Button
              size="sm"
              variant="primary"
              icon={<Plus size={15} />}
              onClick={openCreateTask}
            >
              Add task
            </Button>
          </div>
        </div>

        <TaskList
          tasks={projectTasks}
          onEdit={openEditTask}
          onDelete={setDeletingTask}
          emptyIcon={<FolderKanban size={22} />}
          emptyTitle="No tasks in this project"
          emptyMessage="Add a task here and the project progress will update automatically."
          emptyAction={
            <Button
              variant="primary"
              icon={<Plus size={15} />}
              onClick={openCreateTask}
            >
              Add the first task
            </Button>
          }
        />
      </section>

      <ProjectFormModal
        isOpen={editProjectOpen}
        onClose={() => setEditProjectOpen(false)}
        project={project}
      />

      <TaskFormModal
        isOpen={taskFormOpen}
        onClose={closeTaskForm}
        task={editingTask}
        defaultProjectId={project.id}
      />

      <ConfirmDialog
        isOpen={deleteProjectOpen}
        title="Delete project?"
        message={`"${project.title}" will be deleted. Its tasks will be kept as standalone tasks.`}
        confirmLabel="Delete project"
        onConfirm={confirmProjectDelete}
        onCancel={() => setDeleteProjectOpen(false)}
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
        onConfirm={confirmTaskDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
}
