/** Logs in as Ivan (user 1) for a test. The signature is not real, but the frontend never checks it. */
export const logIn = (claims: object = {}) => {
  const payload = btoa(JSON.stringify({ sub: "Ivan", userId: 1, roles: "DEVELOPER", ...claims }));
  const token = `header.${payload}.signature`;
  localStorage.setItem("token", token);
  return token;
};
