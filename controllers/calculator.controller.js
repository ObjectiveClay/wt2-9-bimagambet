import { calculate } from '../lib/calculator.js';
import { validate } from '../lib/validate.js';
import { ValidationError } from '../lib/errors.js';

const round = (n) => Math.round(n * 10) / 10;
const rounded = (result) => ({
  ...result,
  humanAge: round(result.humanAge),
  dailyFoodG: round(result.dailyFoodG),
});

export function page(req, res) {
  if (Object.keys(req.query).length === 0) {
    return res.render('calculator', { title: 'Calculator', input: {}, errors: {}, result: null });
  }
  const { ok, values, errors } = validate(req.query);
  if (!ok) {
    return res.status(400).render('calculator', { title: 'Calculator', input: req.query, errors, result: null });
  }
  res.render('calculator', {
    title: 'Calculator', input: values, errors: {}, result: rounded(calculate(values)),
  });
}

export function api(req, res) {
  const { ok, values, errors } = validate(req.query);
  if (!ok) throw new ValidationError('Validation failed', errors);
  res.json({ input: values, result: rounded(calculate(values)), calculatedAt: new Date().toISOString() });
}
