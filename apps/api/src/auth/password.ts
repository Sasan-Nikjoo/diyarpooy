import { hash, verify } from '@node-rs/argon2';

const ARGON2_OPTIONS = {
  // @node-rs/argon2 defaults to Argon2id; override only memory/time/parallelism.
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
};

export function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password, ARGON2_OPTIONS);
  } catch {
    return false;
  }
}
