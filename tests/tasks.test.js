const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const User = require('../models/User');
const Task = require('../models/Task');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});
});

describe('Tasks RBAC', () => {
  test('user can create and manage only their own tasks, admin can view all and delete any', async () => {
    // register user A
    const r1 = await request(app).post('/api/auth/register').send({ name: 'A', email: 'a@example.com', password: 'password' });
    const tokenA = r1.body.data.token;
    const userAId = r1.body.data.user.id;

    // user A creates a task
    const t1 = await request(app).post('/api/tasks').set('Authorization', `Bearer ${tokenA}`).send({ title: 'Task A' }).expect(201);

    // register user B
    const r2 = await request(app).post('/api/auth/register').send({ name: 'B', email: 'b@example.com', password: 'password' });
    const tokenB = r2.body.data.token;
    const userBId = r2.body.data.user.id;

    // user B attempts to delete A's task -> should be forbidden
    await request(app).delete(`/api/tasks/${t1.body.data.task._id}`).set('Authorization', `Bearer ${tokenB}`).expect(403);

    // Promote user B to admin directly in DB
    await User.findByIdAndUpdate(userBId, { role: 'admin' });

    // Admin (user B) lists tasks and should see A's task
    const allTasks = await request(app).get('/api/tasks').set('Authorization', `Bearer ${tokenB}`).expect(200);
    expect(allTasks.body.count).toBeGreaterThanOrEqual(1);

    // Admin deletes A's task
    await request(app).delete(`/api/tasks/${t1.body.data.task._id}`).set('Authorization', `Bearer ${tokenB}`).expect(200);
  });
});
