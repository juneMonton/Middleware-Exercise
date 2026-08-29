# Middleware Exercise

Reasoning about code re-use is an important skill, and middlewares are common patterns.

## The exercise

Write an Express application which responds to `POST /` and uses two middlewares:

1. One which reads an `X-Username` header and makes the value available to the
   route handler.
2. One which parses the request body, which should be a JSON array of strings.

Then write a second version of the application which replaces one of your
middlewares with an off-the-shelf one.

## How to submit

Make a pull request adding two new directories - one containing your Express
application with two custom-written middlewares, and one which replaces one
with an off-the-shelf middleware.
