const express = require("express");

const app = express();
const PORT = 3000;

// Runs on every request: copies the X-Username header onto the request object
// so route handlers further down the chain don't have to know about headers.
function usernameMiddleware(req, res, next) {
  req.username = req.get("X-Username") ?? null;
  next();
}

function isArrayOfStrings(value) {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

// The request body arrives as a stream of chunks, so we collect them all before
// we can parse anything. next() is called inside the "end" handler because that
// is the only moment we know the whole body has arrived.
function bodyParserMiddleware(req, res, next) {
  const chunks = [];

  req.on("data", (chunk) => {
    chunks.push(chunk);
  });

  req.on("end", () => {
    const rawBody = Buffer.concat(chunks).toString("utf8");

    let parsed;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      res.status(400).send("Request body must be valid JSON.");
      return;
    }

    if (!isArrayOfStrings(parsed)) {
      res.status(400).send("Request body must be a JSON array of strings.");
      return;
    }

    req.body = parsed;
    next();
  });
}

app.use(usernameMiddleware);
app.use(bodyParserMiddleware);

function describeSubjects(subjects) {
  if (subjects.length === 0) {
    return "You have requested information about 0 subjects.";
  }
  const noun = subjects.length === 1 ? "subject" : "subjects";
  return `You have requested information about ${subjects.length} ${noun}: ${subjects.join(", ")}.`;
}

app.post("/", (req, res) => {
  const greeting = req.username
    ? `You are authenticated as ${req.username}.`
    : "You are not authenticated.";

  res.send(`${greeting}\n\n${describeSubjects(req.body)}`);
});

app.listen(PORT, () => {
  console.log(`middleware-custom listening on http://localhost:${PORT}`);
});
