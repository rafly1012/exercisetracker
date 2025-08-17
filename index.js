const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const bodyParser = require("body-parser");
const path = require("path");

app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

let users = [];
let exercises = [];

app.post("/api/users", (req, res) => {
  const username = req.body.username;
  if (!username) return res.json({ error: "username required" });

  const newUser = { username, _id: Date.now().toString() };
  users.push(newUser);
  res.json(newUser);
});

app.get("/api/users", (req, res) => {
  res.json(users);
});

app.post("/api/users/:_id/exercises", (req, res) => {
  const { description, duration, date } = req.body;
  const user = users.find((u) => u._id === req.params._id);
  if (!user) return res.json({ error: "user not found" });

  const exercise = {
    userId: user._id,
    description,
    duration: parseInt(duration),
    date: date ? new Date(date) : new Date(),
  };
  exercises.push(exercise);

  res.json({
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date.toDateString(),
    _id: user._id,
  });
});

app.get("/api/users/:_id/logs", (req, res) => {
  const { from, to, limit } = req.query;
  const user = users.find((u) => u._id === req.params._id);
  if (!user) return res.json({ error: "user not found" });

  let userExercises = exercises.filter((e) => e.userId === user._id);

  if (from)
    userExercises = userExercises.filter((e) => e.date >= new Date(from));
  if (to) userExercises = userExercises.filter((e) => e.date <= new Date(to));
  if (limit) userExercises = userExercises.slice(0, parseInt(limit));

  res.json({
    username: user.username,
    count: userExercises.length,
    _id: user._id,
    log: userExercises.map((e) => ({
      description: e.description,
      duration: e.duration,
      date: e.date.toDateString(),
    })),
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log("Your app is listening on port " + listener.address().port);
});
