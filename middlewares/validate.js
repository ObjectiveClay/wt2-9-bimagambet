import { ValidationError } from '../lib/errors.js';

const TRUE = ['on', 'true', '1'];
const FALSE = ['off', 'false', '0'];

function range(label, min, max, unit = '') {
  if (min !== undefined && max !== undefined) return `${label} must be between ${min} and ${max}${unit}`;
  if (min !== undefined) return `${label} must be at least ${min}${unit}`;
  return `${label} must be at most ${max}${unit}`;
}

// Converts a raw string to a value only after checking it. Returns { value } or { error }.
function check(rule, raw, label) {
  const { type, min, max } = rule;
  const hasRange = min !== undefined || max !== undefined;

  if (type === 'string') {
    if ((min !== undefined && raw.length < min) || (max !== undefined && raw.length > max)) {
      return { error: range(label, min, max, ' characters') };
    }
    return { value: raw };
  }

  if (type === 'number' || type === 'integer') {
    const pattern = type === 'integer' ? /^-?\d+$/ : /^-?\d+(\.\d+)?$/;
    if (!pattern.test(raw)) {
      return { error: `${label} must be ${type === 'integer' ? 'a whole number' : 'a number'}` };
    }
    const value = Number(raw);
    if ((min !== undefined && value < min) || (max !== undefined && value > max)) {
      return { error: range(label, min, max) };
    }
    return { value };
  }

  if (type === 'date') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(Date.parse(raw))) {
      return { error: `${label} must be a date (YYYY-MM-DD)` };
    }
    if (hasRange && ((min && raw < min) || (max && raw > max))) return { error: range(label, min, max) };
    return { value: raw };
  }

  if (type === 'enum') {
    if (!rule.values.includes(raw)) return { error: `${label} must be one of: ${rule.values.join(', ')}` };
    return { value: raw };
  }

  throw new Error(`Unknown schema type: ${type}`);
}

// validate(schema, { source }) -> middleware. Collects all errors, then calls next(err).
export function validate(schema, { source = 'body' } = {}) {
  return (req, res, next) => {
    const input = req[source] ?? {};
    const errors = {};
    const values = {};

    for (const [field, rule] of Object.entries(schema)) {
      const label = rule.label ?? field;
      let raw = input[field];
      if (typeof raw === 'string') raw = raw.trim();
      const missing = raw === undefined || raw === null || raw === '';

      if (rule.type === 'boolean') {
        if (missing || FALSE.includes(String(raw))) values[field] = false;
        else if (TRUE.includes(String(raw))) values[field] = true;
        else errors[field] = `${label} must be true or false`;
        continue;
      }

      if (missing) {
        if (rule.required) errors[field] = `${label} is required`;
        else if (rule.default !== undefined) values[field] = rule.default;
        continue;
      }

      const result = check(rule, String(raw), label);
      if (result.error) errors[field] = result.error;
      else values[field] = result.value;
    }

    if (Object.keys(errors).length > 0) return next(new ValidationError('Validation failed', errors));
    req.validated = values;
    next();
  };
}
