import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../lib/calculator.js';

const cases = [
  // species, age, weight, size, humanAge, stage, food
  ['cat', 0.5, 4, null, 7.5, 'junior', 120],
  ['cat', 5, 4, null, 36, 'adult', 120],
  ['dog', 1, 10, 'small', 15, 'junior', 250],
  ['dog', 2, 10, 'small', 24, 'adult', 250], // boundary: adult
  ['dog', 7, 20, 'medium', 49, 'senior', 500], // boundary: senior
  ['dog', 10, 30, 'large', 72, 'senior', 750],
];

for (const [species, age, weight, size, humanAge, lifeStage, dailyFoodG] of cases) {
  test(`${species} ${size ?? ''} age ${age}`, () => {
    assert.deepEqual(calculate({ species, age, weight, size }),
      { humanAge, lifeStage, dailyFoodG });
  });
}
