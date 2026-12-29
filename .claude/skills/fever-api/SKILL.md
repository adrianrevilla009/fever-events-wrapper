---
name: fever-api
description: Add or change an HTTP address of fever-events without breaking who uses it. Use for new endpoints, parameters, answer fields or error codes.
---

1. **Decide if it breaks somebody.** Removing or renaming a field, a new required parameter, another type or another
   status does. Then it needs a new version beside `/api/v1`, and a decision by the person.
2. Every answer is `EventResponse.Base`: `data` or `error`, the other one `null`. Fields are in `snake_case` through
   `@JsonProperty`, and dates in ISO form without a zone.
3. Errors go through `GlobalExceptionHandler`, with a code in capitals such as `INVALID_DATE_RANGE`. Wrong input is
   400. Details of an unexpected error are only in the log.
4. The controller turns parameters into a query or command, calls the `port/in` interface and maps the result. Nothing
   else.
5. Describe it with `@Operation`, `@Parameter` with an example, and `@ApiResponse` for each status. Look at the result
   on `/swagger-ui.html`.
6. Nothing asks who is calling yet. If the address changes data or shows something private, tell the person.
7. Test a good call, each error and the limits. Then update the **API Reference** in the project's `README.md`.
