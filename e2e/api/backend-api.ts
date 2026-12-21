import type { APIRequestContext } from '@playwright/test';
import { credentials } from '../rules/credentials';

interface Job {
  id: number;
  name: string;
  description: string;
}

interface JobsResponse {
  data: Job[];
}

interface CreateUserResponse {
  response: {
    status: boolean;
    id: number;
  };
}

export class BackendApi {
  constructor(private readonly request: APIRequestContext) {}

  async createUser(email: string): Promise<number> {
    const jobsResponse = await this.request.get('/jobs/list');
    if (!jobsResponse.ok()) {
      throw new Error(`Could not list jobs (${jobsResponse.status()}): ${await jobsResponse.text()}`);
    }

    const { data: jobs } = (await jobsResponse.json()) as JobsResponse;
    const job = jobs.find((candidate) => candidate.name === credentials.testJobName);
    if (!job) {
      throw new Error(`Required integration-test job "${credentials.testJobName}" was not seeded`);
    }

    const createResponse = await this.request.post('/auth/users/create', {
      data: {
        name: 'Integration Test User',
        email,
        password: credentials.validPassword,
        jobId: job.id
      }
    });
    if (!createResponse.ok()) {
      throw new Error(`Could not create test user (${createResponse.status()}): ${await createResponse.text()}`);
    }

    const { response } = (await createResponse.json()) as CreateUserResponse;
    return response.id;
  }
}
