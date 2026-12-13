import { afterAll, beforeAll, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import { app } from "../src/app.js";
import { getPrisma } from "../src/prisma.js";

const users = getPrisma().user;
const admin = request.agent(app);
const email = "new-f11@example.com";
const owner = "owner-f11@example.com";
const password = "Temporary123!";
const path = "/api/users";
const account = { name: "New customer", email, role: "CUSTOMER", initialPassword: password };
const cleanup = () => users.deleteMany({ where: { email: { in: [email, owner] } } });

beforeAll(async () => {
  await cleanup();
  await users.create({ data: { name: "Owner", email: owner, role: "ADMIN", passwordHash: bcrypt.hashSync(password, 10) } });
  await admin.post("/api/auth/login").send({ email: owner, password }).expect(200);
});

afterAll(async () => { await cleanup(); });

it("AC1 restricts user management to admins and protects the current account", async () => {
  await request(app).get(path).expect(401);
  for (const email of ["operator1@example.com", "customer1@example.com"]) {
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email, password: "Password123!" }).expect(200);
    await agent.get(path).expect(403);
    await agent.post(path).send(account).expect(403);
    await agent.patch(path + "/1").send({ isActive: false }).expect(403);
    await agent.post(path + "/1/reset-password").send(account).expect(403);
  }
  const { body } = await admin.get(path).expect(200);
  expect(JSON.stringify(body)).not.toContain("passwordHash");
  const me = body.data.find((row: { email: string }) => row.email === owner);
  await admin.patch(path + "/" + me.id).send({ isActive: false }).expect(403);
});

it("AC2 rejects malformed accounts, weak passwords and invalid targets", async () => {
  for (const invalid of [{ role: "STAFF" }, { name: " " }, { email: "bad" }, { initialPassword: "short" }]) {
    await admin.post(path).send({ ...account, ...invalid }).expect(400);
  }
  await admin.patch(path + "/abc").send({ isActive: false }).expect(400);
  await admin.patch(path + "/1").send({ isActive: "false" }).expect(400);
  await admin.post(path + "/2147483647/reset-password").send(account).expect(404);
});

it("AC3-5 creates, rotates, disables and restores an account without reviving sessions", async () => {
  const { body } = await admin.post(path).send({ ...account, email: email.toUpperCase() }).expect(201);
  expect(body.data).toMatchObject({ email, isActive: true, mustChangePassword: true });
  expect(body.data).not.toHaveProperty("passwordHash");
  await admin.post(path).send(account).expect(409);
  const target = path + "/" + body.data.id;
  const agent = request.agent(app);
  const login = "/api/auth/login";
  await agent.post(login).send({ email, password }).expect(200);
  await agent.get("/api/products").expect(403);
  const change = "/api/auth/change-password";
  await agent.post(change).send({ currentPassword: password, newPassword: password }).expect(400);
  const replacement = "Replacement123!";
  await agent.post(change).send({ currentPassword: password, newPassword: replacement }).expect(200);
  await agent.get("/api/auth/me").expect(200);
  await admin.post(target + "/reset-password").send(account).expect(200);
  await agent.get("/api/auth/me").expect(401);
  await agent.post(login).send({ email, password: replacement }).expect(401);
  await agent.post(login).send({ email, password }).expect(200);
  await agent.get("/api/products").expect(403);
  await admin.patch(target).send({ isActive: false }).expect(200);
  await request(app).post(login).send({ email, password }).expect(401);
  await admin.patch(target).send({ isActive: true }).expect(200);
  await agent.get("/api/auth/me").expect(401);
  await agent.post(login).send({ email, password }).expect(200);
});
