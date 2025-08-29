/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  moduleFileExtensions: ['ts','js'],
  transform: { '^.+\\.(ts|tsx)$': ['ts-jest', {}] }
};
