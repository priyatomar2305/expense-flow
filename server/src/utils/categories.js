const predefined = {
  income: ['Salary', 'Freelancing', 'Business', 'Other'],
  expense: ['Food', 'Shopping', 'Transport', 'Bills', 'Education', 'Entertainment', 'Healthcare', 'Other']
};

export function normalizeCategory(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
}

export function validateCategory(type, value) {
  const category = normalizeCategory(value);
  if (!category) return '';
  const known = predefined[type] ?? [];
  const match = known.find((item) => item.toLowerCase() === category.toLowerCase());
  return match || category;
}

export { predefined as categories };
