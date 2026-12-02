import { ApiError } from './errors.js';

export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export function parseFilters(searchParams) {
  const filters = { completed: null, priority: null, categoryId: null, q: '' };
  const seen = new Set();

  for (const [name, raw] of searchParams) {
    if (!Object.hasOwn(filters, name) || seen.has(name)) {
      throw new ApiError(400, 'INVALID_QUERY', `Неизвестный или повторяющийся параметр: ${name}.`);
    }
    seen.add(name);
    switch (name) {
      case 'completed':
        if (raw !== 'true' && raw !== 'false') {
          throw new ApiError(400, 'INVALID_QUERY', 'Статус должен быть true или false.');
        }
        filters.completed = raw === 'true';
        break;
      case 'priority':
        if (!['low', 'medium', 'high'].includes(raw)) {
          throw new ApiError(400, 'INVALID_QUERY', 'Некорректный приоритет.');
        }
        filters.priority = raw;
        break;
      case 'categoryId':
        filters.categoryId = parsePositiveId(raw);
        if (filters.categoryId === null) {
          throw new ApiError(400, 'INVALID_QUERY', 'Некорректный id категории.');
        }
        break;
      case 'q':
        filters.q = raw.trim();
        if (filters.q.length > 100) {
          throw new ApiError(400, 'INVALID_QUERY', 'Длина поиска не должна превышать 100 символов.');
        }
        break;
    }
  }
  return filters;
}
