import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { INestApplication, VersioningType } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

type HttpCase = {
  label: string;
  method: string;
  path: string;
  expectedStatus: number;
  headers: Record<string, string>;
  body?: string;
};

function readHttpCases(file: string): HttpCase[] {
  const filePath = fileURLToPath(new URL(`../${file}`, import.meta.url));
  const content = readFileSync(filePath, 'utf8');
  const host = content.match(/^@host\s*=\s*(.+)$/m)?.[1]?.trim();
  if (!host) {
    throw new Error(`${file} does not define @host`);
  }

  return content
    .split(/(?=^###\s)/m)
    .slice(1)
    .map((block) => {
      const lines = block.split(/\r?\n/);
      const label = lines[0].replace(/^###\s*/, '').trim();
      const expectedStatus = Number(
        label.match(/(?:คาดหวัง|expected)\s+(\d{3})/i)?.[1],
      );
      const requestLineIndex = lines.findIndex((line) =>
        /^(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\s+/.test(line),
      );
      if (!expectedStatus || requestLineIndex < 0) {
        throw new Error(`${file} has an incomplete request: ${label}`);
      }

      const [, method, rawPath] = lines[requestLineIndex].match(
        /^(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\s+(.+)$/,
      )!;
      const headers: Record<string, string> = {};
      let bodyStart = requestLineIndex + 1;
      while (bodyStart < lines.length && lines[bodyStart].trim() !== '') {
        const header = lines[bodyStart].match(/^([^:]+):\s*(.*)$/);
        if (header) {
          headers[header[1]] = header[2];
        }
        bodyStart++;
      }

      const rawBody = lines
        .slice(bodyStart + 1)
        .join('\n')
        .trim();
      const url = new URL(rawPath.replaceAll('{{host}}', host));
      return {
        label,
        method,
        path: `${url.pathname}${url.search}`,
        expectedStatus,
        headers,
        ...(rawBody ? { body: rawBody } : {}),
      };
    });
}

describe('REST Client .http contracts (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(['books.http', 'equipments.http', 'menus.http', 'bookings.http'])(
    'runs every request in %s and checks its expected status',
    async (file) => {
      const cases = readHttpCases(file);
      expect(cases.length).toBeGreaterThan(0);

      for (const testCase of cases) {
        let call = request(app.getHttpServer())[testCase.method.toLowerCase()](
          testCase.path,
        );
        for (const [name, value] of Object.entries(testCase.headers)) {
          call = call.set(name, value);
        }
        if (testCase.body !== undefined) {
          call = call.send(testCase.body);
        }

        const response = await call;
        expect(
          response.status,
          `${testCase.method} ${testCase.path}: ${testCase.label}`,
        ).toBe(testCase.expectedStatus);
      }
    },
  );
});
