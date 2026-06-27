import { DENOMINATOR_TYPES, RECURRENCE_TYPES, TASK_KINDS } from "../domain/Task.js";
import { formatTiming, recurrenceOptions, taskKindOptions, weekdayOptions, denominatorOptions } from "./viewModels.js";

export function renderTaskEditorView(container, state, handlers) {
  container.innerHTML = "";
  const editor = document.createElement("section");
  editor.className = "section";
  editor.innerHTML = "<h2>タスク編集</h2>";
  editor.append(renderTaskForm(handlers));
  editor.append(renderTaskList(state.tasks, handlers));
  container.append(editor);
}

export function renderTaskTimingView(container, state, handlers) {
  container.innerHTML = "";
  const editor = document.createElement("section");
  editor.className = "section";
  editor.innerHTML = "<h2>タスクタイミング</h2>";
  editor.append(renderTimingForm(handlers));
  editor.append(renderTimingList(state.timings, state.selectedTimingId, handlers));
  editor.append(renderAssignmentPanel(state, handlers));
  container.append(editor);
}

function renderTaskForm(handlers) {
  const form = document.createElement("form");
  form.className = "form-grid";
  form.innerHTML = `
    <label class="full">タスク名<input name="name" required></label>
    <label>種類<select name="taskKind">${options(taskKindOptions)}</select></label>
    <label>繰り返し<select name="recurrenceType">${options(recurrenceOptions)}</select></label>
    <label>分母<select name="denominator">${options(denominatorOptions)}</select></label>
    <label>固定分母<input name="fixedDenominator" type="number" min="0" value="1"></label>
    <label>指定日<input name="date" type="date"></label>
    <label>終了日<input name="untilDate" type="date"></label>
    <div class="full">${weekdayOptions.map(([value, label]) => `<label class="checkbox-row"><input type="checkbox" name="weekdays" value="${value}">${label}</label>`).join("")}</div>
    <div class="full inline-actions"><button class="primary" type="submit">タスク作成</button></div>
  `;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    handlers.onCreateTask(toTaskInput(formData));
    form.reset();
  });
  return form;
}

function renderTaskList(tasks, handlers) {
  const wrapper = document.createElement("div");
  wrapper.className = "section";
  wrapper.innerHTML = "<h3>作成済みタスク</h3>";
  const list = document.createElement("div");
  list.className = "plain-list";
  tasks.forEach((task) => {
    const row = document.createElement("div");
    row.className = "list-row";
    row.draggable = true;
    row.dataset.taskId = task.taskId;
    row.innerHTML = `
      <div class="task-main">
        <div class="task-title">${task.name}</div>
        <div class="task-meta">${task.taskKind} / ${task.recurrence.type} / ${task.enabled ? "有効" : "無効"}</div>
      </div>
      <div class="inline-actions">
        <button type="button" data-toggle>${task.enabled ? "無効化" : "有効化"}</button>
      </div>
    `;
    row.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", task.taskId);
      row.classList.add("dragging");
    });
    row.addEventListener("dragend", () => row.classList.remove("dragging"));
    row.querySelector("[data-toggle]").addEventListener("click", () => handlers.onToggleTaskEnabled(task.taskId, !task.enabled));
    list.append(row);
  });
  wrapper.append(list);
  return wrapper;
}

function renderTimingForm(handlers) {
  const form = document.createElement("form");
  form.className = "form-grid";
  form.innerHTML = `
    <label class="full">タイミング名<input name="name" required></label>
    <label>曜日<select name="weekday">${options(weekdayOptions)}</select></label>
    <label>開始<input name="startTime" type="time" required></label>
    <label>終了<input name="endTime" type="time" required></label>
    <div class="full inline-actions"><button class="primary" type="submit">タイミング追加</button></div>
  `;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    handlers.onCreateTiming({
      name: formData.get("name"),
      weekday: Number(formData.get("weekday")),
      startTime: formData.get("startTime"),
      endTime: formData.get("endTime"),
    });
    form.reset();
  });
  return form;
}

function renderTimingList(timings, selectedTimingId, handlers) {
  const wrapper = document.createElement("div");
  wrapper.className = "section";
  wrapper.innerHTML = "<h3>タスクタイミング一覧</h3>";
  const list = document.createElement("div");
  list.className = "plain-list";
  timings.forEach((timing) => {
    const row = document.createElement("div");
    row.className = "list-row";
    row.innerHTML = `
      <div class="task-main">
        <div class="task-title">${formatTiming(timing)}</div>
        <div class="task-meta">曜日: ${timing.weekday}</div>
      </div>
      <div class="inline-actions">
        <button type="button" data-select>${timing.taskTimingId === selectedTimingId ? "選択中" : "選択"}</button>
      </div>
    `;
    row.querySelector("[data-select]").addEventListener("click", () => handlers.onSelectEditorTiming(timing.taskTimingId));
    list.append(row);
  });
  wrapper.append(list);
  return wrapper;
}

function renderAssignmentPanel(state, handlers) {
  const selectedTiming = state.timings.find((timing) => timing.taskTimingId === state.selectedTimingId);
  const wrapper = document.createElement("div");
  wrapper.className = "section";
  wrapper.innerHTML = `<h3>選択中タイミングのタスク表</h3>`;
  if (!selectedTiming) {
    wrapper.append(empty("タイミングを選択してください"));
    return wrapper;
  }

  const addRow = document.createElement("div");
  addRow.className = "assignment-row";
  const select = document.createElement("select");
  state.tasks.filter((task) => task.enabled).forEach((task) => {
    const option = document.createElement("option");
    option.value = task.taskId;
    option.textContent = task.name;
    select.append(option);
  });
  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.textContent = "追加";
  addButton.addEventListener("click", () => handlers.onAssignTask(selectedTiming.taskTimingId, select.value));
  addRow.append(select, addButton);
  wrapper.append(addRow);

  const list = document.createElement("div");
  list.className = "plain-list";
  list.addEventListener("dragover", (event) => event.preventDefault());
  list.addEventListener("drop", (event) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/plain");
    if (taskId) {
      handlers.onAssignTask(selectedTiming.taskTimingId, taskId);
    }
  });

  state.selectedAssignments.forEach((assignment) => {
    const task = state.tasks.find((item) => item.taskId === assignment.taskId);
    const row = document.createElement("div");
    row.className = "assignment-row";
    row.innerHTML = `
      <div class="task-main">
        <div class="task-title">${task?.name ?? assignment.taskId}</div>
        <div class="task-meta">表示順: ${assignment.sortOrder + 1}</div>
      </div>
      <div class="inline-actions">
        <button type="button" data-up>↑</button>
        <button type="button" data-down>↓</button>
        <button type="button" class="danger" data-remove>削除</button>
      </div>
    `;
    row.querySelector("[data-up]").addEventListener("click", () => handlers.onMoveAssignment(selectedTiming.taskTimingId, assignment.taskId, -1));
    row.querySelector("[data-down]").addEventListener("click", () => handlers.onMoveAssignment(selectedTiming.taskTimingId, assignment.taskId, 1));
    row.querySelector("[data-remove]").addEventListener("click", () => handlers.onRemoveAssignment(selectedTiming.taskTimingId, assignment.taskId));
    list.append(row);
  });
  wrapper.append(list);
  return wrapper;
}

function toTaskInput(formData) {
  const taskKind = formData.get("taskKind");
  const recurrenceType = formData.get("recurrenceType");
  const [denominatorType, denominatorValue] = String(formData.get("denominator")).split(":");
  const recurrence = { type: recurrenceType };
  if (recurrenceType === RECURRENCE_TYPES.WEEKDAYS) {
    recurrence.weekdays = formData.getAll("weekdays").map(Number);
  }
  if (recurrenceType === RECURRENCE_TYPES.DATE_SPECIFIC) {
    recurrence.date = formData.get("date");
  }
  if (recurrenceType === RECURRENCE_TYPES.UNTIL_DATE) {
    recurrence.untilDate = formData.get("untilDate");
  }

  const input = {
    name: formData.get("name"),
    taskKind,
    recurrence,
  };

  if (taskKind === TASK_KINDS.PROGRESS) {
    input.denominator = denominatorType === DENOMINATOR_TYPES.FIXED
      ? { type: DENOMINATOR_TYPES.FIXED, value: Number(formData.get("fixedDenominator") || denominatorValue || 0) }
      : { type: DENOMINATOR_TYPES.BASIC_INFO, key: denominatorValue };
  }
  return input;
}

function options(items) {
  return items.map(([value, label]) => `<option value="${value}">${label}</option>`).join("");
}

function empty(text) {
  const element = document.createElement("div");
  element.className = "empty";
  element.textContent = text;
  return element;
}
