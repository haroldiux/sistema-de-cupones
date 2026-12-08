export class DomainError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 400, code = 'DOMAIN_ERROR') {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class ValidationError extends DomainError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class InvalidCredentialsError extends DomainError {
  constructor(message = 'Usuario o contraseña incorrectos.') {
    super(message, 401, 'INVALID_CREDENTIALS');
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message = 'Debe iniciar sesión para continuar.') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends DomainError {
  constructor(message = 'No tiene permisos para realizar esta acción.') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class NotFoundError extends DomainError {
  constructor(message = 'Recurso no encontrado.') {
    super(message, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends DomainError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}

export class InsufficientBalanceError extends DomainError {
  constructor(available: number, requested: number) {
    super(
      `Saldo insuficiente. Disponible: Bs ${available.toFixed(2)}, solicitado: Bs ${requested.toFixed(2)}.`,
      409,
      'INSUFFICIENT_BALANCE',
    );
  }
}

export class CardInactiveError extends DomainError {
  constructor(status: string) {
    const label =
      status === 'SUSPENDED'
        ? 'suspendida'
        : status === 'DEPLETED'
          ? 'sin saldo disponible'
          : 'inactiva';
    super(`La tarjeta está ${label} y no puede procesarse.`, 409, 'CARD_INACTIVE');
  }
}
