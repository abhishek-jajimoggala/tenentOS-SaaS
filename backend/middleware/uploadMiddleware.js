export function checkImage(req, res, next) {
  const { photo } = req.body;
  if (photo && !/^data:image\/(png|jpeg|webp);base64,/.test(photo))
    return res.status(400).json({ message: "Use a PNG, JPG or WEBP image" });
  next();
}