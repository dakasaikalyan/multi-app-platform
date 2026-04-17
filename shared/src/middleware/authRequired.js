const jwt = require("jsonwebtoken");
const { TOKEN_COOKIE_NAME } = require("../utils/cookies");

function authRequired(req, res, next) {
  try {
    const token = req.cookies?.[TOKEN_COOKIE_NAME];
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

module.exports = { authRequired };

