export function checkProfile(req, res, next) {
  if (!String(req.body.name ?? "").trim()) return res.status(400).json({ message: "Name is required" });
  next();
}