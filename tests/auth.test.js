const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const User = require('../models/User');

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
});

describe('Auth: register & login', () => {
  test('register creates a user and returns token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'password' })
      .expect(201);

    expect(res.body.status).toBe('success');
    expect(res.body.data.user.email).toBe('test@example.com');
    expect(res.body.data.token).toBeTruthy();

    const users = await User.find();
    expect(users.length).toBe(1);
    expect(users[0].role).toBe('user');
  });

  test('login returns token for valid credentials', async () => {
    // create user
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Login User', email: 'login@example.com', password: 'password' })
      .expect(201);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'password' })
      .expect(200);

    expect(res.body.status).toBe('success');
    expect(res.body.data.token).toBeTruthy();
  });
});
