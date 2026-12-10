import type { APIRequestContext } from '@playwright/test';
import type { User } from '@models/models';

interface ApiResult {
  responseCode: number;
  message: string;
}

/**
 * Helper that calls the public automationexercise.com API (API 11 & API 12) to
 * prepare and clean up test data quickly and reliably, instead of going through the UI.
 *
 * Note: the site returns HTTP 200 for every request; the business status code is in
 * the JSON body (responseCode), so the body must be read to know whether a call succeeded.
 */
export class AccountApi {
  constructor(private readonly request: APIRequestContext) {}

  async createAccount(user: User): Promise<void> {
    const res = await this.request.post('/api/createAccount', {
      form: {
        name: user.name,
        email: user.email,
        password: user.password,
        title: user.title,
        birth_date: user.birthDate.day,
        birth_month: user.birthDate.month,
        birth_year: user.birthDate.year,
        firstname: user.firstName,
        lastname: user.lastName,
        company: user.company,
        address1: user.address1,
        address2: user.address2,
        country: user.country,
        zipcode: user.zipcode,
        state: user.state,
        city: user.city,
        mobile_number: user.mobileNumber,
      },
    });
    const body = await this.parse(res.text());
    if (body.responseCode !== 201) {
      throw new Error(`createAccount failed for ${user.email}: ${body.responseCode} ${body.message}`);
    }
  }

  /** Deletes an account. Returns true on success; never throws, so it is safe to use in teardown. */
  async deleteAccount(user: Pick<User, 'email' | 'password'>): Promise<boolean> {
    try {
      const res = await this.request.delete('/api/deleteAccount', {
        form: { email: user.email, password: user.password },
      });
      const body = await this.parse(res.text());
      return body.responseCode === 200;
    } catch {
      return false;
    }
  }

  private async parse(textPromise: Promise<string>): Promise<ApiResult> {
    const text = await textPromise;
    try {
      return JSON.parse(text) as ApiResult;
    } catch {
      throw new Error(`Unexpected API response (not JSON): ${text.slice(0, 200)}`);
    }
  }
}
