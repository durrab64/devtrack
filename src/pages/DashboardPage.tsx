import { useState } from 'react';
import {
  differenceInCalendarDays,
  format,
  startOfYear,
} from 'date-fns';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  GraduationCap,
  ListTodo,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart } from '../components/common/BarChart';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { Panel } from '../components/common/Panel';
import { ProgressBar } from '../components/common/ProgressBar';
import { StatCard } from '../components/common/StatCard';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TaskList } from '../components/tasks/TaskList';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Task } from '../types';
import { getDailyCompletionData } from '../utils/analytics';
import { MOTIVATIONAL_MESSAGES } from '../utils/constants';
import {
  formatDate,
  getGreeting,
  getTodayString,
} from '../utils/date';
import {
  getCurrentPhase,
  getOverallLearningProgress,
} from '../utils/learning';
import { getOngoingProjects, getProjectProgress } from '../utils/projects';
import { getTaskStats, getTodayTasks } from '../utils/tasks';

export function DashboardPage() {
  useDocumentTitle('Dashboard');

  const { tasks, projects, topics, preferences } = useApp();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const stats = getTaskStats(tasks);
  const todayTasks = getTodayTasks(tasks);
  const completedToday = todayTasks.filter(
    (task) => task.status === 'completed',
  ).length;
  const visibleTodayTasks = todayTasks.slice(0, 5);

  const weeklyData = getDailyCompletionData(tasks, 7);
  const weeklyTotal = weeklyData.reduce(
    (sum, point) => sum + point.value,
    0,
  );

  const activeProjects = getOngoingProjects(projects).slice(0, 3);

  const learning = getOverallLearningProgress(topics);
  const currentPhase = getCurrentPhase(topics);

  const dayOfYear = differenceInCalendarDays(
    new Date(),
    startOfYear(new Date()),
  );
  const message =
    MOTIVATIONAL_MESSAGES[dayOfYear % MOTIVATIONAL_MESSAGES.length];
  const firstName =
    preferences.displayName.trim().split(/\s+/)[0] || 'Developer';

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

  return (
    <div className="page dashboard">
      <section className="welcome">
        <div className="welcome__content">
          <p className="welcome__date">
            {format(new Date(), 'EEEE, MMMM d')}
          </p>
          <h1 className="welcome__title">
            {getGreeting()}, {firstName}.
          </h1>
          <p className="welcome__message">{message}</p>
        </div>
        <Button
          variant="primary"
          icon={<Plus size={16} />}
          onClick={openCreate}
        >
          Quick add task
        </Button>
      </section>

      <div className="stats-grid">
        <StatCard
          label="Total tasks"
          value={stats.total}
          icon={<ListTodo size={19} />}
          tone="accent"
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          icon={<CheckCircle2 size={19} />}
          tone="success"
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          icon={<Clock size={19} />}
          tone="warning"
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          icon={<AlertTriangle size={19} />}
          tone="danger"
        />
        <StatCard
          label="Completion rate"
          value={`${stats.completionRate}%`}
          icon={<TrendingUp size={19} />}
          tone="neutral"
        />
      </div>

      <div className="dashboard-grid">
        <Panel
          title="Today's tasks"
          subtitle={
            todayTasks.length === 0
              ? 'Nothing scheduled for today'
              : `${completedToday} of ${todayTasks.length} completed`
          }
          action={
            <Link to="/today" className="text-link">
              View all <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          <TaskList
            tasks={visibleTodayTasks}
            onEdit={openEdit}
            emptyIcon={<CheckCircle2 size={20} />}
            emptyTitle="No tasks due today"
            emptyMessage="Your day is clear. Add a task or plan ahead."
            emptyAction={
              <Button size="sm" onClick={openCreate}>
                Add a task
              </Button>
            }
          />

          {todayTasks.length > visibleTodayTasks.length && (
            <p className="panel__note">
              {todayTasks.length - visibleTodayTasks.length} more task
              {todayTasks.length - visibleTodayTasks.length === 1 ? '' : 's'} on
              the Today page.
            </p>
          )}
        </Panel>

        <Panel title="Weekly progress" subtitle="Completed tasks, last 7 days">
          <BarChart
            data={weeklyData}
            ariaLabel="Tasks completed on each of the last seven days"
            emptyMessage="No tasks completed in the last seven days yet."
          />
          <p className="panel__note">
            <strong>{weeklyTotal}</strong> task
            {weeklyTotal === 1 ? '' : 's'} completed this week.
          </p>
        </Panel>
      </div>

      <div className="dashboard-grid dashboard-grid--lower">
        <Panel
          title="Active projects"
          subtitle="Work currently in progress"
          action={
            <Link to="/projects" className="text-link">
              All projects <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          {activeProjects.length > 0 ? (
            <div className="mini-projects">
              {activeProjects.map((project) => {
                const progress = getProjectProgress(project.id, tasks);
                return (
                  <Link
                    to={`/projects/${project.id}`}
                    className="mini-project"
                    key={project.id}
                  >
                    <div className="mini-project__top">
                      <span className="mini-project__name">
                        {project.title}
                      </span>
                      <span className="mini-project__percent">
                        {progress.percent}%
                      </span>
                    </div>
                    <p className="mini-project__description">
                      {project.description !== ''
                        ? project.description
                        : 'No description provided.'}
                    </p>
                    <ProgressBar
                      value={progress.percent}
                      size="sm"
                      label={`${project.title} progress`}
                    />
                    <p className="mini-project__meta">
                      {formatDate(project.startDate, 'MMM d')} —{' '}
                      {formatDate(project.targetDate, 'MMM d, yyyy')} ·{' '}
                      {progress.completedTasks}/{progress.totalTasks} tasks
                    </p>
                  </Link>
                );
              })}
            </div>
          ) : (
            <EmptyState
              compact
              icon={<FolderKanban size={20} />}
              title="No active projects"
              message="Create a project to group related tasks and track progress."
              action={
                <Link
                  to="/projects"
                  className="btn btn--secondary btn--sm"
                >
                  Browse projects
                </Link>
              }
            />
          )}
        </Panel>

        <Panel
          title="Learning progress"
          subtitle="Preparation for the 2027–2028 project"
          action={
            <Link to="/roadmap" className="text-link">
              Roadmap <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          <div className="learning-widget">
            <div className="learning-widget__numbers">
              <strong>{learning.percent}%</strong>
              <span>
                {learning.completed} of {learning.total} topics completed
              </span>
            </div>
            <ProgressBar
              value={learning.percent}
              tone="teal"
              label="Overall learning progress"
            />
            <div className="learning-widget__phase">
              <span className="learning-widget__phase-label">
                <GraduationCap size={15} aria-hidden="true" /> Current phase
              </span>
              <strong>
                {currentPhase !== null
                  ? `${currentPhase.id}. ${currentPhase.title}`
                  : 'All phases complete'}
              </strong>
            </div>
            <p className="panel__note">
              Completed plan steps count toward roadmap progress, but a topic is
              only marked complete when every step is done.
            </p>
          </div>
        </Panel>
      </div>

      <TaskFormModal
        isOpen={formOpen}
        onClose={closeForm}
        task={editingTask}
        defaultDueDate={getTodayString()}
      />
    </div>
  );
}
