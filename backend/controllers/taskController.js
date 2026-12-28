const ACCESS = {
  admin: { departments: "w", projects: "w", tasks: "w", attendance: "w", leave: "w" },
  manager: { projects: "w", tasks: "w", attendance: "w", leave: "w" },
  employee: { projects: "r", tasks: "r", attendance: "w", leave: "w" },
};
const PERSONAL = ["attendance", "leave"];
const str = (v) => String(v ?? "").trim();
const deny = (res) => res.status(403).json({ message: "Not allowed" });
const access = (req) => ACCESS[req.user.role]?.[req.params.type];
const canManage = (req) => req.user.role !== "employee" && access(req) === "w";

export async function list(req, res) {
  const { type } = req.params;
  if (!access(req)) return deny(res);
  const own = req.user.role === "employee" && PERSONAL.includes(type);
  res.json(await req.db.Record.find({ type, ...(own && { owner: req.user.id }) }).sort("-createdAt"));
}

export async function add(req, res) {
  const { type } = req.params;
  if (access(req) !== "w") return deny(res);
  if (!str(req.body.title)) return res.status(400).json({ message: "Title is required" });
  res.json(await req.db.Record.create({ type, title: str(req.body.title), detail: str(req.body.detail),
    status: PERSONAL.includes(type) ? "Pending" : "Open", owner: req.user.id, ownerName: req.user.name }));
}

export async function update(req, res) {
  if (!canManage(req)) return deny(res);
  await req.db.Record.updateOne({ _id: req.params.id, type: req.params.type }, { status: str(req.body.status) });
  res.json({ ok: true });
}

export async function remove(req, res) {
  if (!canManage(req)) return deny(res);
  await req.db.Record.deleteOne({ _id: req.params.id, type: req.params.type });
  res.json({ ok: true });
}