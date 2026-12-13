require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const Expense = require('../models/Expense');

const valid = { title: 'Coffee', amount: 120.5, category: 'Food' };

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/spendwise_test');
});
beforeEach(async () => { await Expense.deleteMany({}); });
afterAll(async () => {
  await Expense.deleteMany({});
  await mongoose.disconnect();
});
describe('POST /api/expenses', () => {
  it('creates an expense and persists it', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Coffee');
    expect(await Expense.countDocuments()).toBe(1);
  });
  it('rejects missing title', async () => {
    const res = await request(app).post('/api/expenses').send({ amount: 10 });
    expect(res.status).toBe(400);
    expect(res.body.details).toContain('Title is required');
  });
  it('rejects zero/negative amount', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, amount: -5 });
    expect(res.status).toBe(400);
  });
  it('rejects invalid category', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, category: 'Magic' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses', () => {
  it('lists and filters by category', async () => {
    await Expense.create([valid, { title: 'Bus', amount: 30, category: 'Transport' }]);
    const all = await request(app).get('/api/expenses');
    expect(all.body).toHaveLength(2);
    const food = await request(app).get('/api/expenses?category=Food');
    expect(food.body).toHaveLength(1);
    expect(food.body[0].title).toBe('Coffee');
  });
  it('returns an accurate summary', async () => {
    await Expense.create([valid, { title: 'Lunch', amount: 100, category: 'Food' }, { title: 'Bus', amount: 30, category: 'Transport' }]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.total).toBe(250.5);
    expect(res.body.byCategory[0]).toMatchObject({ category: 'Food', total: 220.5, count: 2 });
  });
});

describe('PUT/DELETE /api/expenses/:id', () => {
  it('updates an expense', async () => {
    const e = await Expense.create(valid);
    const res = await request(app).put(`/api/expenses/${e._id}`).send({ amount: 200 });
    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(200);
  });
  it('validates on update', async () => {
    const e = await Expense.create(valid);
    const res = await request(app).put(`/api/expenses/${e._id}`).send({ amount: 0 });
    expect(res.status).toBe(400);
  });
  it('deletes an expense', async () => {
    const e = await Expense.create(valid);
    const res = await request(app).delete(`/api/expenses/${e._id}`);
    expect(res.status).toBe(200);
    expect(await Expense.countDocuments()).toBe(0);
  });
  it('returns 400 for a malformed id and 404 for a missing one', async () => {
    expect((await request(app).delete('/api/expenses/abc')).status).toBe(400);
    expect((await request(app).delete(`/api/expenses/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
  });
});

it('returns 404 JSON for unknown routes', async () => {
  const res = await request(app).get('/api/nope');
  expect(res.status).toBe(404);
});
