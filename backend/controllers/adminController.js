import { safe } from "./employeeController.js";

export const listUsers = async (req, res) => res.json((await req.db.User.find()).map(safe));

export async function changeRole(req, res) {
  if (req.params.id === req.user.id) return res.status(403).json({ message: "You cannot change your own role" });
  await req.db.User.updateOne({ _id: req.params.id }, { role: req.body.role }, { runValidators: true });
  res.json({ ok: true });
}