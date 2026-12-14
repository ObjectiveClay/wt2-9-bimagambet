const PER_YEAR = { small: 4, medium: 5, large: 6 };

function toHumanAge(species, age, size) {
  if (age <= 1) return age * 15;
  if (age <= 2) return 15 + (age - 1) * 9;
  const perYear = species === 'cat' ? 4 : PER_YEAR[size];
  return 24 + (age - 2) * perYear;
}

// Чистая функция
export function calculate({ species, age, weight, size }) {
  return {
    humanAge: toHumanAge(species, age, size),
    lifeStage: age < 2 ? 'junior' : age < 7 ? 'adult' : 'senior',
    dailyFoodG: weight * (species === 'dog' ? 25 : 30),
  };
}
