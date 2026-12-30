/** Indian mobile number, with or without +91, 0 or spaces. */
export const isPhone = (value: string) => /^(?:\+?91|0)?[6-9]\d{9}$/.test(value.replace(/[\s-]/g, ''));
export const isPincode = (value: string) => /^[1-9]\d{5}$/.test(value.replace(/\s/g, ''));
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
