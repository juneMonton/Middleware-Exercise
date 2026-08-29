const express = require("express");

const app = express();
const PORT = 3001;

// Identical to the custom version: there is no built-in middleware for this,
// because reading a custom header is application-specific.
function usernameMiddleware(req, res, next) {
  req.username = req.get("X-Username") ?? null;
  next();
}

app.use(usernameMiddleware);

// Replaces the hand-written body parser. Note that express.json() only parses
// the body when the request carries Content-Type: application/json - otherwise
// it leaves req.body untouched and passes the request straight on.
app.use(express.json());

function describeSubjects(subjects) {
  if (subjects.length === 0) {
    return "You have requested information about 0 subjects.";
  }
  const noun = subjects.length === 1 ? "subject" : "subjects";
  return `You have requested information about ${subjects.length} ${noun}: ${subjects.join(", ")}.`;
}

app.post("/", (req, res) => {
  const subjects = req.body;

  // express.json() guarantees valid JSON, but not that it is an array of
  // strings - that check is still ours to make.
  if (!Array.isArray(subjects) || !subjects.every((item) => typeof item === "string")) {
    res.status(400).send("Request body must be a JSON array of strings.");
    return;
  }

  const greeting = req.username
    ? `You are authenticated as ${req.username}.`
    : "You are not authenticated.";

  res.send(`${greeting}\n\n${describeSubjects(subjects)}`);
});

// Error-handling middleware: four parameters instead of three, which is how
// Express recognises it. Registered after the routes so it catches whatever
// they - or express.json() - throw. Without it, malformed JSON produces a
// default HTML page containing a stack trace.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400) {
    res.status(400).send("Request body must be valid JSON.");
    return;
  }
  next(err);
});

app.listen(PORT, () => {
  console.log(`middleware-external listening on http://localhost:${PORT}`);
});
