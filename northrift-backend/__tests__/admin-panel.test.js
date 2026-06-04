const request = require('supertest');
const { createMemoryDb } = require('../db/memoryDb');

async function register(app, payload) {
  return request(app).post('/auth/register').send(payload);
}

async function login(app, email, password) {
  return request(app).post('/auth/login').send({ email, password });
}

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

describe('Single-HTML site + admin APIs', () => {
  let app;
  let memoryDb;

  beforeEach(async () => {
    process.env.JWT_SECRET = 'test-secret';
    process.env.PORT = '0';

    memoryDb = createMemoryDb();

    jest.resetModules();
    jest.doMock('../db/connect', () => {
      return async function connectDB() {
        return memoryDb;
      };
    });

    process.env.JWT_SECRET = 'test-secret';

    // Require after env is set
    // eslint-disable-next-line global-require
    const { createApp } = require('../app');
    app = createApp();
  });

  afterAll(async () => {
    jest.dontMock('../db/connect');
  });

  test('GET / serves the unified HTML', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('North Rift Valley Church');
    expect(res.text).toContain('Admin Dashboard');
  });

  test('first registered user becomes admin; later users become user', async () => {
    const r1 = await register(app, { name: 'A', email: 'a@a.com', password: 'pass123' });
    expect(r1.statusCode).toBe(200);

    const r2 = await register(app, { name: 'B', email: 'b@b.com', password: 'pass123' });
    expect(r2.statusCode).toBe(200);

    const l1 = await login(app, 'a@a.com', 'pass123');
    expect(l1.statusCode).toBe(200);
    const token1 = l1.body.token;
    expect(token1).toBeTruthy();

    const l2 = await login(app, 'b@b.com', 'pass123');
    const token2 = l2.body.token;
    expect(token2).toBeTruthy();

    const payload1 = JSON.parse(Buffer.from(token1.split('.')[1], 'base64url').toString('utf8'));
    const payload2 = JSON.parse(Buffer.from(token2.split('.')[1], 'base64url').toString('utf8'));
    expect(payload1.role).toBe('superadmin');
    expect(payload2.role).toBe('admin');
  });

  test('admin can update and read sections; non-admin cannot update', async () => {
    // Bootstrap: 1st -> superadmin, 2nd -> admin, 3rd -> user
    await register(app, { name: 'Super', email: 'super@test.com', password: 'pass123' });
    await register(app, { name: 'Admin', email: 'admin@test.com', password: 'pass123' });
    await register(app, { name: 'User', email: 'user@test.com', password: 'pass123' });

    const adminLogin = await login(app, 'admin@test.com', 'pass123');
    const userLogin = await login(app, 'user@test.com', 'pass123');
    const adminToken = adminLogin.body.token;
    const userToken = userLogin.body.token;

    const bad = await request(app)
      .put('/content/update-section')
      .set(auth(userToken))
      .send({ section: 'about', content: 'Hello' });
    expect(bad.statusCode).toBe(403);

    const ok = await request(app)
      .put('/content/update-section')
      .set(auth(adminToken))
      .send({ section: 'about', content: 'Hello from admin' });
    expect(ok.statusCode).toBe(200);

    const read = await request(app).get('/content/about');
    expect(read.statusCode).toBe(200);
    expect(read.body.content).toBe('Hello from admin');
  });

  test('contact messages: public can POST, admin can GET list', async () => {
    // Bootstrap: 1st -> superadmin, 2nd -> admin
    await register(app, { name: 'Super2', email: 'super2@test.com', password: 'pass123' });
    await register(app, { name: 'Admin2', email: 'admin2@test.com', password: 'pass123' });
    const adminLogin = await login(app, 'admin2@test.com', 'pass123');
    const adminToken = adminLogin.body.token;

    const post = await request(app).post('/contact').send({ name: 'N', email: 'n@n.com', message: 'Hi' });
    expect(post.statusCode).toBe(200);

    const listDenied = await request(app).get('/contact');
    expect(listDenied.statusCode).toBe(401);

    const list = await request(app).get('/contact').set(auth(adminToken));
    expect(list.statusCode).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body.length).toBeGreaterThanOrEqual(1);

    const msgId = list.body[0]._id;
    expect(typeof msgId).toBe('string');
    const del = await request(app).delete(`/contact/${msgId}`).set(auth(adminToken));
    expect(del.statusCode).toBe(200);
  });

  test('admin stats requires admin and returns expected fields', async () => {
    // Bootstrap: 1st -> superadmin, 2nd -> admin
    await register(app, { name: 'Super3', email: 'super3@test.com', password: 'pass123' });
    await register(app, { name: 'Admin3', email: 'admin3@test.com', password: 'pass123' });
    const adminLogin = await login(app, 'admin3@test.com', 'pass123');
    const adminToken = adminLogin.body.token;

    const denied = await request(app).get('/admin/stats');
    expect(denied.statusCode).toBe(401);

    const ok = await request(app).get('/admin/stats').set(auth(adminToken));
    expect(ok.statusCode).toBe(200);
    expect(typeof ok.body.totalUsers).toBe('number');
    expect(typeof ok.body.totalMessages).toBe('number');
    expect(typeof ok.body.totalSections).toBe('number');
  });
});

