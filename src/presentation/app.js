import { addDays, toDateKey } from "../domain/dateUtils.js";
import { findInitialTiming, firstTimingForDate } from "../domain/TaskTimingService.js";
import { normalizeAssignmentOrder } from "../domain/TaskAssignment.js";
import { AssignTaskToTimingUseCase } from "../usecases/AssignTaskToTimingUseCase.js";
import { CreateTaskTimingUseCase } from "../usecases/CreateTaskTimingUseCase.js";
import { CreateTaskUseCase } from "../usecases/CreateTaskUseCase.js";
import { GetTodoViewUseCase } from "../usecases/GetTodoViewUseCase.js";
import { InitializeAppUseCase } from "../usecases/InitializeAppUseCase.js";
import { SaveBasicInfoUseCase } from "../usecases/SaveBasicInfoUseCase.js";
import { UpdateCompletionUseCase } from "../usecases/UpdateCompletionUseCase.js";
import { UpdateProgressUseCase } from "../usecases/UpdateProgressUseCase.js";
import { UpdateTaskUseCase } from "../usecases/UpdateTaskUseCase.js";
import { renderBasicInfoView } from "./BasicInfoView.js";
import { renderTaskEditorView, renderTaskTimingView } from "./TaskEditorView.js";
import { renderTodoView } from "./TodoView.js";

const SCREENS = Object.freeze({
  TODO: "todo",
  BASIC_INFO: "basicInfo",
  TASK_EDITOR: "taskEditor",
  TASK_TIMING: "taskTiming",
});

const NAV_ITEMS = [
  [SCREENS.TODO, "タスクリスト"],
  [SCREENS.BASIC_INFO, "基本情報"],
  [SCREENS.TASK_EDITOR, "タスク編集"],
  [SCREENS.TASK_TIMING, "タスクタイミング"],
];

export class App {
  constructor(root, repositories) {
    this.root = root;
    this.repositories = repositories;
    this.useCases = {
      initialize: new InitializeAppUseCase(repositories),
      getTodoView: new GetTodoViewUseCase(repositories),
      updateCompletion: new UpdateCompletionUseCase(repositories),
      updateProgress: new UpdateProgressUseCase(repositories),
      saveBasicInfo: new SaveBasicInfoUseCase(repositories),
      createTask: new CreateTaskUseCase(repositories),
      updateTask: new UpdateTaskUseCase(repositories),
      createTiming: new CreateTaskTimingUseCase(repositories),
      assignment: new AssignTaskToTimingUseCase(repositories),
    };
    this.state = {
      dateKey: toDateKey(new Date()),
      taskTimingId: null,
      editorTimingId: null,
      screen: SCREENS.TODO,
      message: "",
    };
  }

  start() {
    this.useCases.initialize.execute();
    const initial = findInitialTiming(new Date(), this.repositories.timings.load());
    if (initial) {
      this.state.dateKey = initial.dateKey;
      this.state.taskTimingId = initial.timing.taskTimingId;
      this.state.editorTimingId = initial.timing.taskTimingId;
    }
    this.render();
  }

  render() {
    const viewModel = this.useCases.getTodoView.execute({
      dateKey: this.state.dateKey,
      taskTimingId: this.state.taskTimingId,
    });
    this.state.taskTimingId = viewModel.selectedTiming?.taskTimingId ?? null;
    if (!this.state.editorTimingId) {
      this.state.editorTimingId = this.state.taskTimingId;
    }

    this.root.innerHTML = `
      <div class="note-page">
        <nav class="app-nav" data-nav></nav>
        <div class="screen-body" data-screen></div>
        <div class="message" data-message></div>
      </div>
    `;
    this.renderNavigation(this.root.querySelector("[data-nav]"));
    this.renderCurrentScreen(this.root.querySelector("[data-screen]"), viewModel);
    this.root.querySelector("[data-message]").textContent = this.state.message;
  }

  renderNavigation(container) {
    NAV_ITEMS.forEach(([screen, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.className = screen === this.state.screen ? "active" : "";
      button.addEventListener("click", () => {
        this.state.screen = screen;
        this.render();
      });
      container.append(button);
    });
  }

  renderCurrentScreen(container, viewModel) {
    if (this.state.screen === SCREENS.BASIC_INFO) {
      renderBasicInfoView(container, this.state.dateKey, viewModel.basicInfo, this.basicInfoHandlers());
      return;
    }
    if (this.state.screen === SCREENS.TASK_EDITOR) {
      renderTaskEditorView(container, this.createEditorState(), this.editorHandlers());
      return;
    }
    if (this.state.screen === SCREENS.TASK_TIMING) {
      renderTaskTimingView(container, this.createEditorState(), this.editorHandlers());
      return;
    }
    renderTodoView(container, viewModel, this.todoHandlers());
  }

  todoHandlers() {
    return {
      onPrevDay: () => this.changeDate(-1),
      onToday: () => {
        const initial = findInitialTiming(new Date(), this.repositories.timings.load());
        this.state.dateKey = initial?.dateKey ?? toDateKey(new Date());
        this.state.taskTimingId = initial?.timing.taskTimingId ?? null;
        this.render();
      },
      onNextDay: () => this.changeDate(1),
      onTimingChange: (taskTimingId) => {
        this.state.taskTimingId = taskTimingId;
        this.render();
      },
      onToggle: (completionKey, completed) => {
        this.useCases.updateCompletion.execute({ completionKey, completed });
        this.render();
      },
      onProgress: (completionKey, progress, denominator) => {
        this.useCases.updateProgress.execute({ completionKey, progress, denominator });
        this.render();
      },
    };
  }

  basicInfoHandlers() {
    return {
      onPrevDay: () => this.changeBasicInfoDate(-1),
      onToday: () => {
        this.state.dateKey = toDateKey(new Date());
        this.render();
      },
      onNextDay: () => this.changeBasicInfoDate(1),
      onSaveBasicInfo: (basicInfo) => this.withMessage(() => {
        this.useCases.saveBasicInfo.execute({ dateKey: this.state.dateKey, basicInfo });
        return "基本情報を保存しました";
      }),
    };
  }

  editorHandlers() {
    return {
      onCreateTask: (input) => this.withMessage(() => {
        this.useCases.createTask.execute(input);
        return "タスクを作成しました";
      }),
      onToggleTaskEnabled: (taskId, enabled) => this.withMessage(() => {
        this.useCases.updateTask.execute(taskId, { enabled });
        return enabled ? "タスクを有効化しました" : "タスクを無効化しました";
      }),
      onCreateTiming: (input) => this.withMessage(() => {
        const timing = this.useCases.createTiming.execute(input);
        this.state.editorTimingId = timing.taskTimingId;
        return "タイミングを追加しました";
      }),
      onSelectEditorTiming: (taskTimingId) => {
        this.state.editorTimingId = taskTimingId;
        this.render();
      },
      onAssignTask: (taskTimingId, taskId) => this.withMessage(() => {
        this.useCases.assignment.execute({ taskTimingId, taskId });
        return "タスクを割り当てました";
      }),
      onMoveAssignment: (taskTimingId, taskId, direction) => this.withMessage(() => {
        this.useCases.assignment.move({ taskTimingId, taskId, direction });
        return "表示順を保存しました";
      }),
      onRemoveAssignment: (taskTimingId, taskId) => this.withMessage(() => {
        this.useCases.assignment.remove({ taskTimingId, taskId });
        return "割り当てを削除しました";
      }),
    };
  }

  changeDate(days) {
    this.state.dateKey = addDays(this.state.dateKey, days);
    const next = firstTimingForDate(this.state.dateKey, this.repositories.timings.load());
    this.state.dateKey = next?.dateKey ?? this.state.dateKey;
    this.state.taskTimingId = next?.timing.taskTimingId ?? null;
    this.render();
  }

  changeBasicInfoDate(days) {
    this.state.dateKey = addDays(this.state.dateKey, days);
    this.render();
  }

  createEditorState() {
    const tasks = this.repositories.tasks.load();
    const timings = this.repositories.timings.load();
    const selectedTimingId = this.state.editorTimingId ?? timings[0]?.taskTimingId ?? null;
    const selectedAssignments = normalizeAssignmentOrder(
      this.repositories.assignments.load().filter((assignment) => assignment.taskTimingId === selectedTimingId),
    );
    return {
      tasks,
      timings,
      selectedTimingId,
      selectedAssignments,
    };
  }

  withMessage(action) {
    try {
      this.state.message = action();
    } catch (error) {
      this.state.message = error instanceof Error ? error.message : "処理に失敗しました";
    }
    this.render();
  }
}
