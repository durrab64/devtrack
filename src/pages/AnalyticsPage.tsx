import {
  Activity,
  Award,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  GraduationCap,
  ListTodo,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart } from '../components/common/BarChart';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { Panel } from '../components/common/Panel';
import { ProgressBar } from '../components/common/ProgressBar';
import { StatCard } from '../components/common/StatCard';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { LEARNING_PHASES } from '../services/seedData';
import {
  getActivityFeed,
  getDailyCompletionData,
  getMonthlyCompletedCount,
  getMonthlyCompletionData,
  getWeeklyCompletedCount,
} from '../utils/analytics';
import { getRelativeDayLabel } from '../utils/date';
import {
  getOverallLearningProgress,
  getPhaseProgress,
} from '../utils/learning';
import { getProjectProgress } from '../utils/projects';
import { getTaskStats } from '../utils/tasks';

export function AnalyticsPage() {
  useDocumentTitle('Analytics');

  const { tasks, projects, topics } = useApp();

  const stats = getTaskStats(tasks);
  const weeklyData = getDailyCompletionData(tasks, 7);
  const monthlyData = getMonthlyCompletionData(tasks, 6);
  const weeklyCompleted = getWeeklyCompletedCount(tasks);
  const monthlyCompleted = getMonthlyCompletedCount(tasks);
  const learning = getOverallLearningProgress(topics);
  const activity = getActivityFeed(tasks, topics, 8);

  const noProgressYet = stats.completed === 0 && learning.completed === 0;

  return (
    <div className="page">
      <PageHeader
        title="Analytics"
        description="Every number here is calculated from your own saved data — nothing is simulated."
      />

      {noProgressYet && (
        <div className="info-banner">
          <Activity size={18} aria-hidden="true" />
          <p>
            Complete a task or learning topic and this page will start showing
            real trends. Empty charts stay empty on purpose.
          </p>
        </div>
      )}

      <div className="stats-grid">
        <StatCard
          label="Tasks created"
          value={stats.total}
          icon={<ListTodo size={19} />}
          tone="accent"
        />
        <StatCard
          label="Tasks completed"
          value={stats.completed}
          icon={<CheckCircle2 size={19} />}
          tone="success"
        />
        <StatCard
          label="Completion rate"
          value={`${stats.completionRate}%`}
          icon={<TrendingUp size={19} />}
          tone="neutral"
        />
        <StatCard
          label="Done this week"
          value={weeklyCompleted}
          icon={<CalendarDays size={19} />}
          tone="warning"
        />
        <StatCard
          label="Done this month"
          value={monthlyCompleted}
          icon={<Award size={19} />}
          tone="accent"
        />
      </div>

      <div className="analytics-grid">
        <Panel
          title="Weekly productivity"
          subtitle="Tasks completed on each of the last 7 days"
        >
          <BarChart
            data={weeklyData}
            ariaLabel="Tasks completed each day in the last seven days"
            emptyMessage="No completed tasks in the last seven days."
          />
        </Panel>

        <Panel
          title="Monthly productivity"
          subtitle="Tasks completed over the last 6 months"
        >
          <BarChart
            data={monthlyData}
            ariaLabel="Tasks completed in each of the last six months"
            tone="teal"
            emptyMessage="No completed tasks in the last six months."
          />
        </Panel>
      </div>

      <div className="analytics-grid">
        <Panel
          title="Learning progress"
          subtitle={`${learning.completed} of ${learning.total} topics completed`}
        >
          <div className="analytics-overall">
            <strong>{learning.percent}%</strong>
            <ProgressBar
              value={learning.percent}
              tone="teal"
              label="Overall learning progress"
            />
          </div>

          <ul className="phase-progress-list">
            {LEARNING_PHASES.map((phase) => {
              const progress = getPhaseProgress(topics, phase.id);
              return (
                <li key={phase.id} className="phase-progress">
                  <div className="phase-progress__labels">
                    <span>
                      {phase.id}. {phase.title}
                    </span>
                    <span>
                      {progress.completed}/{progress.total}
                    </span>
                  </div>
                  <ProgressBar
                    value={progress.percent}
                    size="sm"
                    tone={progress.percent === 100 ? 'success' : 'accent'}
                    label={`${phase.title} progress`}
                  />
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel
          title="Project completion"
          subtitle={
            projects.length === 1
              ? '1 project'
              : `${projects.length} projects`
          }
        >
          {projects.length > 0 ? (
            <ul className="project-progress-list">
              {projects.map((project) => {
                const progress = getProjectProgress(project.id, tasks);
                return (
                  <li key={project.id} className="project-progress">
                    <div className="project-progress__labels">
                      <Link
                        to={`/projects/${project.id}`}
                        className="text-link"
                      >
                        {project.title}
                      </Link>
                      <span>{progress.percent}%</span>
                    </div>
                    <ProgressBar
                      value={progress.percent}
                      size="sm"
                      tone={progress.percent === 100 ? 'success' : 'accent'}
                      label={`${project.title} progress`}
                    />
                    <p className="project-progress__meta">
                      {progress.completedTasks} of {progress.totalTasks} tasks
                      completed
                    </p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              compact
              icon={<FolderKanban size={20} />}
              title="No projects yet"
              message="Create a project to see its completion progress here."
              action={
                <Link to="/projects" className="btn btn--secondary btn--sm">
                  Browse projects
                </Link>
              }
            />
          )}
        </Panel>
      </div>

      <Panel
        title="Learning activity history"
        subtitle="Completed learning topics and tasks, newest first"
      >
        {activity.length > 0 ? (
          <ul className="activity-list">
            {activity.map((item) => (
              <li className="activity-item" key={item.id}>
                <span
                  className={`activity-item__icon activity-item__icon--${item.type}`}
                  aria-hidden="true"
                >
                  {item.type === 'topic' ? (
                    <GraduationCap size={16} />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                </span>
                <div className="activity-item__content">
                  <p className="activity-item__title">{item.title}</p>
                  <p className="activity-item__detail">
                    {item.type === 'topic'
                      ? `Learning topic · ${item.detail}`
                      : `Task · ${item.detail}`}
                  </p>
                </div>
                <span className="activity-item__date">
                  {getRelativeDayLabel(item.date)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            compact
            icon={<Activity size={20} />}
            title="No activity yet"
            message="Completed tasks and topics will appear here in chronological order."
          />
        )}
      </Panel>
    </div>
  );
}
