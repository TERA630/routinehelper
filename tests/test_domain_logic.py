import shutil
import subprocess
import textwrap

import pytest


def run_node(script: str) -> str:
    if shutil.which("node") is None:
        pytest.skip("node is required for JavaScript domain tests")
    completed = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        check=True,
        capture_output=True,
        text=True,
    )
    return completed.stdout


def test_recurrence_and_completion_keys():
    script = textwrap.dedent(
        """
        import assert from "node:assert/strict";
        import { occursOnDate, createCompletionKey } from "./src/domain/RecurrenceService.js";

        const daily = { taskId: "daily", recurrence: { type: "daily" } };
        const weekdays = { taskId: "weekdays", recurrence: { type: "weekdays", weekdays: [2, 4] } };
        const weekly = { taskId: "weekly", recurrence: { type: "weekly" } };

        assert.equal(occursOnDate(daily, "2026-06-27"), true);
        assert.equal(occursOnDate(weekdays, "2026-06-23"), true);
        assert.equal(occursOnDate(weekdays, "2026-06-25"), true);
        assert.equal(occursOnDate(weekdays, "2026-06-27"), false);
        assert.equal(createCompletionKey(daily, "2026-06-27"), "daily:2026-06-27");
        assert.equal(createCompletionKey(weekly, "2026-06-27"), "weekly:2026-W26");
        """
    )
    run_node(script)


def test_progress_completion_rule():
    script = textwrap.dedent(
        """
        import assert from "node:assert/strict";
        import { getDenominator, isTaskComplete, normalizeProgress } from "./src/domain/CompletionService.js";

        const task = {
          taskKind: "progress",
          denominator: { type: "basicInfo", key: "patientCount" },
        };
        const basicInfo = { patientCount: 3 };

        assert.equal(getDenominator(task, basicInfo), 3);
        assert.equal(normalizeProgress(9, 3), 3);
        assert.equal(isTaskComplete(task, { progress: 2 }, basicInfo), false);
        assert.equal(isTaskComplete(task, { progress: 3 }, basicInfo), true);
        assert.equal(isTaskComplete(task, { progress: 0 }, { patientCount: 0 }), true);
        """
    )
    run_node(script)
