---
name: fever-java
description: Java, Spring and architecture rules of fever-events, with where each kind of class goes. Use when writing or reviewing its Java code.
---

Everything is under `com.fever.events`:

| You need | It goes in |
| --- | --- |
| A business rule on an event or a zone | A method of the record in `domain/model` |
| A business error | `domain/exception`, extending `DomainException`, and handled in `GlobalExceptionHandler` |
| A new thing to ask | A record in `application/query`, an interface in `port/in`, a service |
| A new thing to do | A record in `application/command`, an interface in `port/in`, a service |
| Data from outside | An interface in `port/out`, and an adapter in `infrastructure/adapter/out` |
| An address | `infrastructure/adapter/in/web`, with a DTO in `dto` and a mapper in `mapper` |

- Domain types and requests are records without setters. Entities are the only classes that change.
- Beans get what they need through `@RequiredArgsConstructor` and `private final` fields. No `@Autowired` outside tests.
- `@Transactional` and the cache annotations are on the service's `handle`. Reads use `readOnly = true`.
- MapStruct maps between layers. Lombok comes before MapStruct in the `pom.xml`; keep that order.
- A call to another system has `@Retry` and `@CircuitBreaker`, a fallback that throws a domain exception, and its
  settings in `application.properties`. The app keeps answering from Postgres when that system is down.
- Settings are read with a variable and a default for local work, such as `${REDIS_HOST:localhost}`.
- Logs use `@Slf4j` with `{}`, never string concatenation.
