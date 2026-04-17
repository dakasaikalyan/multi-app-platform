const jwt = require("jsonwebtoken");

function signUserJwt(user) {
  return jwt.sign(
    { id: user._id.toString(), name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

module.exports = { signUserJwt };

