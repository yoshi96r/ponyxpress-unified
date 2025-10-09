export const validateField = (value, rules) => {
  const errors = [];
  if (rules.required && !value) {
    errors.push('This field is required');
  }
  return errors;
};

export const ValidationRules = {
  email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { required: true, minLength: 8 }
};

export default { validateField, ValidationRules };
