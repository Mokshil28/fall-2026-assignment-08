import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import { app } from '../src/app.js';

const request = supertest(app);

// ============================================================
// Health endpoint — example provided, do not modify
// ============================================================
describe('GET /health', () => {
  it('should return 200 OK', async () => {
    const res = await request.get('/health');
    expect(res.statusCode).toEqual(200);
  });
});

describe.each([
  { operation: 'add', positiveResult: 15, negativeResult: -5 },
  { operation: 'subtract', positiveResult: 5, negativeResult: -15 },
  { operation: 'multiply', positiveResult: 50, negativeResult: -50 },
  { operation: 'divide', positiveResult: 2, negativeResult: -2 },
])('GET /api/v1/$operation', ({ operation, positiveResult, negativeResult }) => {
  const endpoint = `/api/v1/${operation}`;

  it('calculates the result for valid operands', async () => {
    const res = await request.get(endpoint).query({ a: '10', b: '5' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ result: positiveResult });
  });

  it('handles a negative operand', async () => {
    const res = await request.get(endpoint).query({ a: '-10', b: '5' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ result: negativeResult });
  });

  it.each(['a=10', 'b=5'])('returns 400 for missing operands (%s)', async (query) => {
    const res = await request.get(endpoint).query(query);
    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid operands' });
  });

  it.each(['a=foo&b=5', 'a=10&b=foo', 'a=&b=5', 'a=10&b=%20', 'a=1&a=2&b=5', 'a=10&b=Infinity'])(
    'returns 400 for invalid operands (%s)',
    async (query) => {
      const res = await request.get(endpoint).query(query);
      expect(res.statusCode).toBe(400);
      expect(res.body).toEqual({ error: 'Invalid operands' });
    },
  );
});

describe('division by zero', () => {
  it('returns 400 when the divisor is zero', async () => {
    const res = await request.get('/api/v1/divide').query({ a: '10', b: '0' });
    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ error: 'Division by zero' });
  });
});
