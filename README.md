# Client-server calculator

A simple web calculator with a Go backend.

## Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Go
- All calculations are performed on the backend via `POST /api/calculate`

## Run locally

```bash
go run .
```

Then open <http://localhost:8080>.

## API

### Request

`POST /api/calculate`

```json
{
  "a": 10,
  "b": 5,
  "operation": "+"
}
```

### Response

```json
{
  "result": 15
}
```

Supported operations:

- `+`
- `-`
- `*`
- `/`
- `%`
