/** Only catches slips such as "ivan@". The server checks it again. */
export const emailError = (email: string): string | undefined =>
  /^[^\s@]+@[^\s@]+$/.test(email.trim()) ? undefined : "Write the whole address, such as name@example.com";
