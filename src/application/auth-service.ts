import {
  ConflictError,
  InvalidCredentialsError,
  ValidationError,
} from '@/domain/errors';
import type { User } from '@/domain/types';
import { hashPassword, verifyPassword } from '@/infrastructure/auth/crypto';
import { userRepository } from '@/infrastructure/repositories/user-repository';

export const authService = {
  login(username: string, password: string): User {
    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      throw new ValidationError('Ingrese usuario y contraseña.');
    }

    const found = userRepository.findByUsername(cleanUsername);
    if (!found || !verifyPassword(password, found.passwordHash)) {
      throw new InvalidCredentialsError();
    }

    const { passwordHash: _ignored, ...safeUser } = found;
    void _ignored;
    return safeUser;
  },

  createClientUser(input: {
    username: string;
    fullName: string;
    phone?: string | null;
    password: string;
  }): User {
    const cleanUsername = input.username.trim().toLowerCase();
    const cleanName = input.fullName.trim();

    if (!/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
      throw new ValidationError(
        'El nombre de usuario debe tener entre 3 y 32 caracteres (letras, números, puntos o guiones).',
      );
    }
    if (cleanName.length < 2) {
      throw new ValidationError('Ingrese el nombre completo del cliente.');
    }
    if (input.password.length < 4) {
      throw new ValidationError(
        'La contraseña debe tener al menos 4 caracteres.',
      );
    }

    const existing = userRepository.findByUsername(cleanUsername);
    if (existing) {
      throw new ConflictError(
        `El usuario "${cleanUsername}" ya está registrado.`,
      );
    }

    return userRepository.createUser({
      username: cleanUsername,
      fullName: cleanName,
      phone: input.phone ?? null,
      role: 'CLIENT',
      passwordHash: hashPassword(input.password),
    });
  },
};
