# WT2 A1: Variant 9, Pet Adoption Center

Calculates a pet's age in human years, life stage and daily dry food portion.

## Run
Node.js 24 LTS.

    npm install
    npm test
    npm start

Open http://localhost:3000

## Environment variables
| Name | Default | Meaning |
|---|---|---|
| PORT | 3000 | server port |

## Endpoints
| Method | Path | Result |
|---|---|---|
| GET | / | form |
| GET | /style.css | styles |
| POST | /calculate | HTML result, 400, 413 |
| GET | /api/calculate?species=dog&age=5&weight=20&size=medium | JSON, 400 |
| GET | /api/history?limit=20 | JSON, newest first, 400 |
| DELETE | /api/history | 204 |
| GET | /api/history.csv | CSV file |
| GET | /about | student info |

## Decisions
- Life stages: junior < 2, adult 2 to < 7, senior >= 7 (not defined in the task).
- Under 2 years the human age is interpolated: 0-1 gives 0-15, 1-2 gives 15-24.
- Limits: age 0-30, weight 0.1-100 kg, one decimal. Dog size is required only for dogs.
- Writes to history.json go through a promise queue.

## Screenshots
![Form](screenshots/form.png)
![Result](screenshots/result.png)
![Validation errors](screenshots/error400.png)
![Postman](screenshots/postman.png)