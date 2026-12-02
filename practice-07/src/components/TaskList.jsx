import TaskItem from './TaskItem.jsx';

export default function TaskList({ tasks, categories, onToggle, onEdit, onDelete }) {
  return (
    <section>
      <h2>Задачи</h2>
      <p>Найдено: {tasks.length}</p>
      {tasks.length === 0 ? <p>По выбранным условиям задач нет.</p> : (
        <ul aria-label="Задачи">
          {tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              categoryName={categories.find(category => category.id === task.categoryId)?.name}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
