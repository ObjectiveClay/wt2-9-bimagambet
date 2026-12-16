# WT2: Variant 9, Pet Adoption Center

Assignments A1 (plain Node.js calculator) and A2 (Express 5, MVC, EJS, CRUD for pets).

## Run
Node.js 24 LTS.

    npm install
    npm test
    npm start

Open http://localhost:3000. Use `npm run dev` for auto-restart.

## Environment variables
| Name | Default | Meaning |
|---|---|---|
| PORT | 3000 | server port |
| PETS_FILE | data/pets.json | data file (used by tests) |

## Structure
    app.js, server.js          app setup / listen
    routes/                    routers mounted with prefixes
    controllers/               req, res, services
    services/                  business rules, no req/res
    models/                    repository (fs/promises) and the pet schema
    middlewares/               logger, validate, load-item, not-found, error-handler
    views/                     EJS pages and partials
    lib/                       A1 calculator, calculator validation, errors, student info

Middleware order in app.js: parsers and static, logger, routes, not found, error handler.

## Pages
| Method | Path | Result |
|---|---|---|
| GET | / | home |
| GET | /pets | list with ?q, ?species, ?status, ?sort, ?order (400 for invalid values) |
| GET | /pets/new | empty form |
| POST | /pets | create: 303 to /pets/:id, 400 form with errors |
| GET | /pets/:id | details (404) |
| GET | /pets/:id/edit | filled form (404) |
| POST | /pets/:id | update: 303, 400, 404, 409 |
| POST | /pets/:id/delete | delete after confirm(): 303 to /pets, 404 |
| GET | /calculator | A1 calculator (400 for invalid values) |
| GET | /about | student info |

## JSON endpoints
| Method | Path | Result |
|---|---|---|
| GET | /api/pets | array, same q, filter and sort as the list page; 400 |
| GET | /api/pets/:id | object; 404 `{ "error": "NotFound", "message": "..." }` |
| GET | /api/calculate | A1 calculator result; 400 JSON |

## Business rule
An adopted pet cannot go back to available or reserved. The service answers with `ConflictError`, the error handler turns it into **409**, and the form shows the message.

## Decisions
- Controllers and services are shared by pages and JSON; only `res.render` or `res.json` differs.
- Services throw domain errors (ValidationError, NotFoundError, ConflictError) without status codes; the error handler maps them to 400, 404, 409.
- One `petSchema` is used by `validate()` for create and update, and the form attributes (min, max, maxlength) are generated from it.
- The list page query is validated with the same `validate()` middleware (`source: 'query'`).
- Supertest is a devDependency, used only in tests.

## Screenshots
![List with filters](screenshots/a2-list-filters.png)
![Form with errors](screenshots/a2-form-errors.png)
![Details](screenshots/a2-details.png)
![404](screenshots/a2-404.png)
![Script test](screenshots/a2-script-test.png)
