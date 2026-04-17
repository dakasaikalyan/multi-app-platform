require("dotenv").config();

const bcrypt = require("bcryptjs");
const { connectDb } = require("./db");
const User = require("./models/User");

async function seed() {
  await connectDb();

  const email = "test@test.com";
  const existing = await User.findOne({ email });
  if (!existing) {
    const hashed = await bcrypt.hash("123456", 10);
    await User.create({ name: "Test User", email, password: hashed });
    // eslint-disable-next-line no-console
    console.log("Seeded default user test@test.com / 123456");
  } else {
    // eslint-disable-next-line no-console
    console.log("Default user already exists");
  }
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  });

