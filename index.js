const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const bcrypt = require("bcryptjs");

const User = require("./models/UserModel");
const Membership = require("./models/MembershipModel");
const Transaction = require("./models/TransactionModel");
const { isAuth, isAdmin } = require("./middleware/auth");

const app = express();

// DATABASE
// mongoose.connect("mongodb+srv://vijaysinghal004:vijaysinghal004@cluster0.dgzcbmy.mongodb.net/?appName=Cluster0")
mongoose.connect("mongodb://127.0.0.1:27017/eventDB")
//   .then(() => console.log("MongoDB Connected"))
//   .catch(err => console.log(err));
// mongoose.connect("mongodb+srv://vijaysinghal004:vijaysinghal004@cluster0.dgzcbmy.mongodb.net/eventDB?retryWrites=true&w=majority")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));


// MIDDLEWARE
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(express.json());

app.use(session({
  secret: "secret123",
  resave: false,
  saveUninitialized: false
}));

app.set("view engine", "ejs");

// ---------------- AUTH ROUTES ----------------

// Login page
app.get("/", (req, res) => {
  res.render("login");
});

// Register page
app.get("/register", (req, res) => {
  res.render("register");
});

// Register
app.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.send("All fields required");
  }

  const hashed = await bcrypt.hash(password, 10);

  await User.create({
    name,
    email,
    password: hashed,
    role
  });

  res.redirect("/");
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.send("User not found");

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.send("Wrong password");

  req.session.user = user;
  res.redirect("/dashboard");
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

// Dashboard
app.get("/dashboard", isAuth, (req, res) => {
  res.render("dashboard", { user: req.session.user });
});

// ---------------- MEMBERSHIP ----------------

// Add Membership page
app.get("/add-membership", isAuth, isAdmin, (req, res) => {
  res.render("addMembership");
});

// Add Membership
app.post("/add-membership", isAuth, isAdmin, async (req, res) => {
  const { name, duration } = req.body;

  const membershipNumber = "MEM" + Date.now();

  const startDate = new Date();
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + parseInt(duration));

  await Membership.create({
    membershipNumber,
    name,
    duration,
    startDate,
    endDate,
    status: "active"
  });

  await Transaction.create({
    membershipNumber,
    amount: duration * 100
  });

  res.redirect("/memberships");
});

// View Memberships
app.get("/memberships", isAuth, async (req, res) => {
  const memberships = await Membership.find();
  res.render("memberships", { memberships });
});

// Update Membership page
app.get("/update-membership/:id", isAuth, isAdmin, async (req, res) => {
  const membership = await Membership.findById(req.params.id);
  res.render("updateMembership", { membership });
});

// Update Membership
app.post("/update-membership/:id", isAuth, isAdmin, async (req, res) => {
  const { action, duration } = req.body;

  const membership = await Membership.findById(req.params.id);

  if (action === "extend") {
    membership.endDate.setMonth(
      membership.endDate.getMonth() + parseInt(duration)
    );

    await Transaction.create({
      membershipNumber: membership.membershipNumber,
      amount: duration * 100
    });
  }

  if (action === "cancel") {
    membership.status = "cancelled";
  }

  await membership.save();
  res.redirect("/memberships");
});


// ---------------- REPORT ----------------

app.get("/report", isAuth, async (req, res) => {
  const active = await Membership.find({ status: "active" });

  const expired = await Membership.find({
    endDate: { $lt: new Date() }
  });

  res.render("report", { active, expired });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
