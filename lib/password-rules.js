// Same rules as the backend's @IsStrongPassword() default, so a password
// that passes here is never refused by the server.
export const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (p) => p.length >= 8 },
  { label: "An uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { label: "A lowercase letter", test: (p) => /[a-z]/.test(p) },
  { label: "A number", test: (p) => /\d/.test(p) },
  { label: "A symbol (e.g. ! @ # $)", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export const checkPassword = (password = "") =>
  PASSWORD_RULES.map((rule) => ({ ...rule, ok: rule.test(password) }));

export const isStrongPassword = (password = "") =>
  PASSWORD_RULES.every((rule) => rule.test(password));
