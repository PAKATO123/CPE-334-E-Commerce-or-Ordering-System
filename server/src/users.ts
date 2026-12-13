import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { getPrisma } from "./prisma.js";
import { isPasswordComplex } from "./middleware/auth.js";

export const usersRouter = Router();
const select = { id: true, name: true, email: true, role: true, isActive: true, mustChangePassword: true };

function fail(res: Response, status: number, code: string, message: string) {
  return res.status(status).json({ error: { code, message } });
}

usersRouter.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

usersRouter.get("/", async (_req, res, next) => {
  try {
    const data = await getPrisma().user.findMany({ select, orderBy: { email: "asc" } });
    res.json({ data });
  } catch (error) {
    next(error);
  }
});

async function saveAccount(req: Request, res: Response) {
  const { name, email, role, initialPassword, isActive } = req.body ?? {};
  const create = req.params.id === undefined;
  const id = Number(req.params.id);
  const users = getPrisma().user;

  if (!create && (!/^[1-9]\d*$/.test(req.params.id) || id > 2147483647)) {
    return fail(res, 400, "INVALID_ID", "Invalid user ID.");
  }
  try {
    if (req.method === "PATCH") {
      if (typeof isActive !== "boolean") return fail(res, 400, "INVALID_STATUS", "Choose an account status.");
      if (!isActive && id === req.session.user!.id) {
        return fail(res, 403, "SELF_DEACTIVATION_PROHIBITED", "You cannot disable your own account.");
      }
      const data = await users.update({
        where: { id }, data: { isActive, sessionVersion: isActive ? undefined : { increment: 1 } }, select,
      });
      return res.json({ data });
    }

    if (create && (typeof name !== "string" || !name.trim() || name.length > 100 ||
        typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        !["CUSTOMER", "OPERATOR", "ADMIN"].includes(role))) {
      return fail(res, 400, "INVALID_ACCOUNT", "Enter a valid name, email and role.");
    }
    if (!isPasswordComplex(initialPassword)) {
      return fail(res, 400, "WEAK_PASSWORD", "Use 8+ characters with uppercase, lowercase and a number (maximum 72 bytes).");
    }
    const credentials = { passwordHash: await bcrypt.hash(initialPassword, 10), mustChangePassword: true };
    const data = create
      ? await users.create({
          data: { name: name.trim(), email: email.trim().toLowerCase(), role, ...credentials }, select,
        })
      : await users.update({ where: { id }, data: { ...credentials, sessionVersion: { increment: 1 } }, select });
    return res.status(create ? 201 : 200).json({ data });
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "P2002") return fail(res, 409, "EMAIL_EXISTS", "Email already registered.");
    if (code === "P2025") return fail(res, 404, "USER_NOT_FOUND", "Account no longer exists.");
    return fail(res, 500, "INTERNAL_ERROR", "Unable to save account.");
  }
}

usersRouter.post("/", saveAccount);
usersRouter.patch("/:id", saveAccount);
usersRouter.post("/:id/reset-password", saveAccount);
