import test from "node:test";
import assert from "node:assert/strict";
import { deck, finish, fresh, games, today } from "../src/data.ts";
test("every question has a unique answer and distractors", () => {
  for (const g of games.filter((g) =>
    ["quiz", "story", "spell", "duel"].includes(g.mode),
  )) {
    for (let grade = g.min; grade <= g.max; grade++) {
      const qs = deck(g.id, grade);
      assert.ok(qs.length >= 8);
      for (const q of qs) {
        assert.ok(q.choices.includes(q.answer));
        assert.equal(q.choices.length, new Set(q.choices).size);
        assert.ok(q.choices.length > 1);
      }
    }
  }
});
test("daily math has ten fresh, distinct questions per grade", () => {
  for (let i = 0; i < 50; i++)
    for (let grade = 1; grade <= 9; grade++) {
      const qs = deck(-1, grade);
      assert.equal(new Set(qs.map((q) => q.text)).size, 10);
    }
});
test("errors clear on success and daily rewards are idempotent", () => {
  const r = {
    date: today(),
    score: 0,
    total: 1,
    title: "数学",
    id: 0,
    grade: 2,
  };
  const q = deck(0, 2)[0];
  const p = finish(finish(fresh(), r, [q], []), r, [q], []);
  assert.equal(p.days.length, 1);
  assert.equal(p.wrong.length, 1);
  let a = finish(p, r, [], [q]);
  assert.equal(a.wrong.length, 0);
  const now = Date.now();
  for (let i = 2; i <= 30; i++)
    a = finish(a, { ...r, date: "day" + i }, [], []);
  assert.ok(
    a.until - now >= 13 * 86400000 && a.until - now < 13 * 86400000 + 1000,
  );
  assert.equal(finish(a, { ...r, date: "day30" }, [], []).until, a.until);
});
