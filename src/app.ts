import express from 'express';

export const app = express();

app.use(express.json());

// (Do not modify) Health check endpoint
app.get('/health', function (_, res) {
  res.sendStatus(200);
});

function parseOperand(value: unknown): number | undefined {
  if (typeof value !== 'string' || value.trim() === '') {
    return undefined;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

const operations = {
  add: (a: number, b: number) => a + b,
  subtract: (a: number, b: number) => a - b,
  multiply: (a: number, b: number) => a * b,
  divide: (a: number, b: number) => a / b,
};

for (const [name, calculate] of Object.entries(operations)) {
  app.get(`/api/v1/${name}`, (req, res) => {
    const a = parseOperand(req.query.a);
    const b = parseOperand(req.query.b);

    if (a === undefined || b === undefined) {
      res.status(400).json({ error: 'Invalid operands' });
      return;
    }

    if (name === 'divide' && b === 0) {
      res.status(400).json({ error: 'Division by zero' });
      return;
    }

    res.json({ result: calculate(a, b) });
  });
}
