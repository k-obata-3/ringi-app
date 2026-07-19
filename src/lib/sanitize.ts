export function toSafeUser<T extends { passwordHash: string }>(
  user: T
): Omit<T, "passwordHash"> {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}
