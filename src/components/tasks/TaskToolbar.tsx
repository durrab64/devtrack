import type { TaskCategory, TaskFilter, TaskSort } from '../../types';
import {
  CATEGORY_OPTIONS,
  TASK_FILTER_OPTIONS,
  TASK_SORT_OPTIONS,
} from '../../utils/constants';
import { SearchInput } from '../common/SearchInput';

interface TaskToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  filter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  sort: TaskSort;
  onSortChange: (sort: TaskSort) => void;
  category: TaskCategory | 'all';
  onCategoryChange: (category: TaskCategory | 'all') => void;
  counts: Record<TaskFilter, number>;
}

export function TaskToolbar({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  sort,
  onSortChange,
  category,
  onCategoryChange,
  counts,
}: TaskToolbarProps) {
  return (
    <div className="task-toolbar">
      <div className="task-toolbar__row">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search titles, descriptions and tags…"
          label="Search tasks"
        />

        <div className="task-toolbar__selects">
          <select
            className="toolbar-select"
            aria-label="Filter by category"
            value={category}
            onChange={(event) =>
              onCategoryChange(event.target.value as TaskCategory | 'all')
            }
          >
            <option value="all">All categories</option>
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            className="toolbar-select"
            aria-label="Sort tasks"
            value={sort}
            onChange={(event) => onSortChange(event.target.value as TaskSort)}
          >
            {TASK_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-pills" role="group" aria-label="Filter tasks">
        {TASK_FILTER_OPTIONS.map((option) => {
          const isActive = filter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={`filter-pill${isActive ? ' is-active' : ''}`}
              onClick={() => onFilterChange(option.value)}
              aria-pressed={isActive}
            >
              {option.label}
              <span className="filter-pill__count">{counts[option.value]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
