const express = require("express");

const app = express();
const PORT = 3000;

// Runs on every request: copies the X-Username header onto the request object
// so route handlers further down the chain don't have to know about headers.
function usernameMiddleware(req, res, next) {
  req.username = req.get("X-Username") ?? null;
  next();
}

app.use(usernameMiddleware);

app.post("/", (req, res) => {
  if (req.username) {
    res.send(`You are authenticated as ${req.username}.`);
  } else {
    res.send("You are not authenticated.");
  }
});

app.listen(PORT, () => {
  console.log(`middleware-custom listening on http://localhost:${PORT}`);
});
