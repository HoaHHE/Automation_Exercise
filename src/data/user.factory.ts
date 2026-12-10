import { randomBytes } from 'node:crypto';
import type { User } from '@models/models';

export const DEFAULT_PASSWORD = 'Test@12345';

/**
 * Creates a brand-new user for each invocation.
 * The email/name includes a random string plus a timestamp, ensuring no collisions during parallel execution
 * and preventing any overlap with data from previous runs.
 */
export function buildUser(overrides: Partial<User> = {}): User {
  const suffix = `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;

  return {
    name: `lhh0203_${suffix}`,
    email: `lhh0203.${suffix}@gmail.com`,
    password: DEFAULT_PASSWORD,
    title: 'Mr',
    birthDate: { day: '2', month: '3', year: '2003' },
    firstName: 'Le',
    lastName: 'Hoa',
    company: 'Cong Ty TNHH P.A VIETNAM',
    address1: '65a, 102 Street',
    address2: 'District 9',
    country: 'Singapore',
    state: 'Ho Chi Minh',
    city: 'Ho Chi Minh City',
    zipcode: '700000',
    mobileNumber: '0888833024',
    ...overrides,
  };
}
