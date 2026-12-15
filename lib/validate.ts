export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isPhone = (v: string) => /^[6-9]\d{9}$/.test(v.trim());
export const isPin = (v: string) => /^[1-9]\d{5}$/.test(v.trim());
export const isStrongPassword = (v: string) => v.length >= 8 && /[a-z]/i.test(v) && /\d/.test(v);

export const messages = {
  required: "This field is required",
  email: "Enter a valid email address, such as name@example.com",
  phone: "Enter a 10-digit mobile number starting with 6, 7, 8 or 9",
  pin: "Enter a 6-digit pin code",
  aadhaar: "Enter the 12-digit Aadhaar number",
  password: "Use at least 8 characters with a letter and a number",
  match: "The two passwords do not match",
  emailTaken: "An account with this email already exists",
};
