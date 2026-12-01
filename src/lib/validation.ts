export type RegistrationForm = { fullName: string; email: string; password: string; confirm: string; phone: string };
export function validateRegistration(f: RegistrationForm) {
  const e: Partial<Record<keyof RegistrationForm, string>> = {};
  if (f.fullName.trim().split(/\s+/).length < 2) e.fullName = "Enter your first and last name.";
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email address.";
  if (f.password.length < 8 || !/[A-Z]/.test(f.password) || !/\d/.test(f.password)) e.password = "Use at least 8 characters with an uppercase letter and a number.";
  if (f.confirm !== f.password) e.confirm = "Passwords don’t match.";
  if (f.phone && !/^\+?[\d\s-]{7,16}$/.test(f.phone)) e.phone = "Enter a valid phone number or leave it blank.";
  return e;
}

