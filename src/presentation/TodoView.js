import { TASK_KINDS } from "../domain/Task.js";
import { formatTiming } from "./viewModels.js";

export function renderTodoView(container, viewModel, handlers) {
  container.innerHTML = "";

  const topbar = document.createElement("div");
  topbar.className = "topbar";
  topbar.innerHTML = `
    <div class="date-heading">
      <h1>${viewModel.dateKey}</h1>
      <span>${viewModel.weekdayLabel}</span>
    </div>
    <div class="toolbar">
      <button type="button" data-action="prev-day">前へ</button>
      <button type="button" data-action="today">今日</button>
      <button type="button" data-action="next-day">次へ</button>
    </div>
  `;
  container.append(topbar);

  const timingRow = document.createElement("div");
  timingRow.className = "timing-row";
  const select = document.createElement("select");
  select.disabled = viewModel.availableTimings.length === 0;
  viewModel.availableTimings.forEach((timing) => {
    const option = document.createElement("option");
    option.value = timing.taskTimingId;
    option.textContent = formatTiming(timing);
    option.selected = timing.taskTimingId === viewModel.selectedTiming?.taskTimingId;
    select.append(option);
  });
  select.addEventListener("change", () => handlers.onTimingChange(select.value));
  timingRow.append(select);
  if (!viewModel.selectedTiming) {
    const empty = document.createElement("span");
    empty.className = "empty";
    empty.textContent = "表示対象のタスクタイミングがありません";
    timingRow.append(empty);
  }
  container.append(timingRow);

  const todoStack = document.createElement("div");
  todoStack.className = "todo-stack";
  todoStack.append(renderTaskSection("未完了", viewModel.incompleteRows, handlers, false));
  todoStack.append(renderTaskSection("完了", viewModel.completedRows, handlers, true));
  container.append(todoStack);

  topbar.querySelector('[data-action="prev-day"]').addEventListener("click", handlers.onPrevDay);
  topbar.querySelector('[data-action="today"]').addEventListener("click", handlers.onToday);
  topbar.querySelector('[data-action="next-day"]').addEventListener("click", handlers.onNextDay);
}

function renderTaskSection(title, rows, handlers, doneSection) {
  const section = document.createElement("section");
  section.className = "section";
  const heading = document.createElement("h2");
  heading.textContent = title;
  section.append(heading);

  const list = document.createElement("div");
  list.className = "task-list";
  if (rows.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = doneSection ? "完了したタスクはまだありません" : "未完了タスクはありません";
    list.append(empty);
  }
  rows.forEach((row) => list.append(renderTaskRow(row, handlers)));
  section.append(list);
  return section;
}

function renderTaskRow(row, handlers) {
  const item = document.createElement("div");
  item.className = `task-row${row.completed ? " done" : ""}`;

  if (row.task.taskKind === TASK_KINDS.SINGLE_ACTION) {
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = row.completed;
    checkbox.addEventListener("change", () => handlers.onToggle(row.completionKey, checkbox.checked));
    item.append(checkbox);
  }

  const main = document.createElement("div");
  main.className = "task-main";
  const title = document.createElement("div");
  title.className = "task-title";
  title.textContent = row.task.name;
  const meta = document.createElement("div");
  meta.className = "task-meta";
  meta.textContent = row.statusText || row.task.recurrence.type;
  main.append(title, meta);
  item.append(main);

  if (row.task.taskKind === TASK_KINDS.PROGRESS) {
    const control = document.createElement("div");
    control.className = "progress-control";
    const minus = button("-");
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = String(row.denominator);
    input.value = String(row.progress);
    const plus = button("+");
    const count = document.createElement("span");
    count.className = "progress-count";
    count.textContent = row.denominator === 0 ? "対象なし" : `${row.progress} / ${row.denominator}`;

    minus.addEventListener("click", () => handlers.onProgress(row.completionKey, row.progress - 1, row.denominator));
    plus.addEventListener("click", () => handlers.onProgress(row.completionKey, row.progress + 1, row.denominator));
    input.addEventListener("change", () => handlers.onProgress(row.completionKey, input.value, row.denominator));
    control.append(minus, input, plus, count);
    item.append(control);
  }

  return item;
}

function button(text) {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = text;
  return element;
}
