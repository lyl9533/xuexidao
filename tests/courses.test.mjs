import test from "node:test";
import assert from "node:assert/strict";
import {
  generate,
  school,
  road,
  sceneQs,
  scenes,
  project,
} from "../src/courses.ts";
import { games, trial } from "../src/data.ts";
test("trial ordering and persistent identities", () => {
  assert.equal(trial.length, 24);
  assert.deepEqual(
    trial.slice(0, 3).map((i) => games[i].tag),
    ["关卡挑战", "声控跑酷", "行程问题"],
  );
  assert.equal(games[6].mode, "speed");
  assert.equal(games[16].mode, "read");
});
test("four math tracks and eight travel topics always have distinct choices", () => {
  for (const [make, count] of [
    [school, 4],
    [road, 8],
  ]) {
    for (let topic = 0; topic < count; topic++)
      for (let j = 0; j < 30; j++) {
        const qs = generate(() => make(topic));
        assert.equal(qs.length, 5);
        for (const q of qs) {
          assert.ok(Number.isFinite(Number(q.answer)));
          assert.ok(q.choices.includes(q.answer));
          assert.equal(new Set(q.choices).size, 4);
        }
      }
  }
  for (const n of Object.keys(scenes))
    for (const q of sceneQs(Number(n))) assert.ok(q.choices.includes(q.answer));
});
test("three-view construction uses column maxima, row maxima and footprint", () => {
  assert.deepEqual(
    project([1, 2, 0, 0, 3, 1, 2, 0, 1]),
    [2, 3, 1, 2, 3, 2, 1, 1, 0, 0, 1, 1, 1, 0, 1],
  );
});
