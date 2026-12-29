---
paths:
  - "projects/fever-events/src/**/*.java"
---

# Layers of fever-events

- `domain` imports nothing from Spring, JPA, Jackson or the other two layers. `@JsonIgnoreProperties` in the model is
  the one exception so far. Don't add more.
- `application` does not import `infrastructure`. It may use Spring's annotations for beans, transactions and caches.
- `infrastructure` implements the ports. Controllers and schedulers call a `port/in` interface, never a service or a
  repository.
- A query goes through `SearchEventsUseCase` and `EventReadRepository`, a change through `SyncEventsUseCase` and
  `EventWriteRepository`. Don't mix them.
- Entities and the DTOs of the events API don't leave their adapter.
- What writes events has to empty the `events` cache.
