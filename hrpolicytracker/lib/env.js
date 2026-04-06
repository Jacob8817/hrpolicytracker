export function getEnv(name, fallback = undefined) {
  return process.env[name] ?? fallback;
}

export function requireEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not configured.`);
  }

  return value;
}
