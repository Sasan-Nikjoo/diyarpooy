export const registerBodySchema = {
  type: 'object',
  required: ['email', 'password', 'displayName', 'locale'],
  properties: {
    email: { type: 'string', format: 'email', maxLength: 254 },
    password: { type: 'string', minLength: 12, maxLength: 128 },
    displayName: { type: 'string', minLength: 1, maxLength: 80 },
    locale: { type: 'string', enum: ['fa', 'en'] },
  },
};

export const loginBodySchema = {
  type: 'object',
  required: ['email', 'password'],
  properties: {
    email: { type: 'string', format: 'email', maxLength: 254 },
    password: { type: 'string', minLength: 1, maxLength: 128 },
  },
};

export const emailRequestBodySchema = {
  type: 'object',
  required: ['email', 'locale'],
  properties: {
    email: { type: 'string', format: 'email', maxLength: 254 },
    locale: { type: 'string', enum: ['fa', 'en'] },
  },
};

export const verifyEmailBodySchema = {
  type: 'object',
  required: ['token'],
  properties: {
    token: { type: 'string', minLength: 20, maxLength: 512 },
  },
};

export const resetPasswordBodySchema = {
  type: 'object',
  required: ['token', 'password'],
  properties: {
    token: { type: 'string', minLength: 20, maxLength: 512 },
    password: { type: 'string', minLength: 12, maxLength: 128 },
  },
};
