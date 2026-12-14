export function validate(input) {
  const errors = {};
  const species = String(input.species ?? '');
  const size = String(input.size ?? '');

  if (!['dog', 'cat'].includes(species)) errors.species = 'Choose dog or cat';
  if (species === 'dog' && !['small', 'medium', 'large'].includes(size)) {
    errors.size = 'Choose small, medium or large';
  }

  const number = (field, label, min, max) => {
    const raw = String(input[field] ?? '').trim();
    const value = Number(raw);
    if (!/^\d+(\.\d)?$/.test(raw) || value < min || value > max) {
      errors[field] = `${label} must be between ${min} and ${max} (1 decimal max)`;
    }
    return value;
  };

  const age = number('age', 'Age', 0, 30);
  const weight = number('weight', 'Weight', 0.1, 100);

  return {
    ok: Object.keys(errors).length === 0,
    values: { species, age, weight, size: species === 'dog' ? size : null },
    errors,
  };
}
