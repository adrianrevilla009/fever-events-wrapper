---
name: fever-tests
description: How fever-events is tested, which kind of test to write and what is there to reuse. Use when writing or fixing its tests.
---

| What you test | How | Example |
| --- | --- | --- |
| A rule of the domain | Plain JUnit, no Spring, no mocks | `EventTest` |
| A service | Mockito for the ports, `@InjectMocks` for the service | `SyncEventsServiceTest` |
| The events API's client | `BaseServerTestConfiguration`: WireMock with Postgres and Redis | `EventClientAdapterTest` |
| Database or cache | `BaseContainerTestConfiguration`: Postgres and Redis in Testcontainers | `RedisCacheTest` |

- Use the cheapest kind that would catch the mistake. A query, a mapping to the database or a cache key needs the real
  thing; a mock would only repeat what you think.
- Names say what should happen: `shouldNotPersistWhenProviderIsUnavailable`. AssertJ for results, `verify` only for
  what leaves the service.
- XML from the events API is in `EventAPIResponseMockData`. Add new cases there.
- Fixed dates, never `now()`, when the date matters to the result.
- Surefire runs every `*Test`. Classes ending in `IT` or `IntegrationTest` run later, in `mvn verify`. There are none
  yet.
- Coverage below 70% of the lines fails the build. DTOs and entities don't count.
- Test the limits of a search: an event that starts exactly at the end, one longer than the range, and an empty result.
