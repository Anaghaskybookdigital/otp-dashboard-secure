const express = require("express");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const session = require("express-session");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Fixed password for login
const FIXED_PASSWORD = "5#!LdXj.n7P87Dz";

// Simple in-memory OTP store
const OTP_STORE = {};

app.use(bodyParser.json());
app.use(express.static("public"));
app.use(
  session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: true,
  })
);

// Configure email
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "anaghaskybookdigital@gmail.com", // Replace with your email
    pass: "trcc vqfr cixp qmxq",    // Use Gmail App Password
  },
});

// Login route: check password, send OTP
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (password !== FIXED_PASSWORD) {
    return res.json({ success: false, message: "Incorrect password" });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  OTP_STORE[email] = otp;

  transporter.sendMail({
    from: "anaghaskybookdigital@gmail.com",
    to: email,
    subject: "Your OTP for Dashboard",
    text: `Your OTP is: ${otp}. It is valid for a short time.`,
  }, (err, info) => {
    if (err) {
      console.error(err);
      return res.json({ success: false, message: "Failed to send OTP" });
    }
    req.session.email = email; // store email in session
    res.json({ success: true });
  });
});

// Verify OTP
app.post("/verify", (req, res) => {
  const { email, otp } = req.body;
  if (OTP_STORE[email] && OTP_STORE[email] === otp) {
    delete OTP_STORE[email];
    req.session.loggedIn = true;
    return res.json({ success: true });
  }
  res.json({ success: false, message: "Incorrect OTP" });
});

// Serve protected dashboard
app.get("/dashboard", (req, res) => {
  if (req.session.loggedIn) {
    res.sendFile(path.join(__dirname, "protected", "dashboard.html"));
  } else {
    res.redirect("/login.html");
  }
});
// Redirect root to login page
app.get("/", (req, res) => {
  res.redirect("/login.html");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

