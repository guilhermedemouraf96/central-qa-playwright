import { request, type FullConfig } from '@playwright/test';
import { credentials } from './rules/credentials';

interface LoginResponse {
  accessToken: string;
}

interface JobsResponse {
  data: Array<{ id: number; name: string; description: string }>;
}

export default async function globalSetup(_config: FullConfig): Promise<void> {
  const api = await request.newContext({
    baseURL: process.env['API_URL'] ?? 'http://127.0.0.1:18080'
  });

  try {
    const login = await api.post('/auth/users/login', {
      data: {
        email: credentials.adminEmail,
        password: credentials.adminPassword
      }
    });
    if (!login.ok()) {
      throw new Error(`Backend admin login failed (${login.status()}): ${await login.text()}`);
    }

    const { accessToken } = (await login.json()) as LoginResponse;
    const jobsResponse = await api.get('/jobs/list');
    let jobs: JobsResponse['data'] = [];

    if (jobsResponse.ok()) {
      jobs = ((await jobsResponse.json()) as JobsResponse).data;
    } else if (jobsResponse.status() !== 422) {
      throw new Error(`Could not list backend jobs (${jobsResponse.status()}): ${await jobsResponse.text()}`);
    }

    if (jobs.some((job) => job.name === credentials.testJobName)) {
      return;
    }

    const createJob = await api.post('/jobs/create', {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: {
        name: credentials.testJobName,
        description: 'Role used by end-to-end integration tests'
      }
    });
    if (!createJob.ok()) {
      throw new Error(`Could not seed the integration test job (${createJob.status()}): ${await createJob.text()}`);
    }
  } finally {
    await api.dispose();
  }
}
