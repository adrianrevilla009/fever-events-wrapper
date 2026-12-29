// How the search holds up: kit load search. Change it with --env RATE=200 --env DURATION=2m.
import http from 'k6/http'
import { check } from 'k6'

const APP = __ENV.APP || 'http://localhost:8080'
const rate = Number(__ENV.RATE || 50)

export const options = {
  scenarios: {
    search: { executor: 'constant-arrival-rate', rate, timeUnit: '1s', duration: __ENV.DURATION || '30s', preAllocatedVUs: 20, maxVUs: 200 },
  },
  // The test fails if these are not met.
  thresholds: { http_req_failed: ['rate<0.01'], 'http_req_duration{name:search}': ['p(95)<300'], dropped_iterations: ['count<1'] },
}

export function setup() {
  http.post(`${APP}/api/v1/events/sync`)
}

export default function () {
  // Different months, so that not every answer comes from the cache.
  const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0')
  const answer = http.get(`${APP}/api/v1/events/search?starts_at=2021-${month}-01T00:00:00&ends_at=2021-12-31T00:00:00`, { tags: { name: 'search' } })
  check(answer, { 'is 200': (it) => it.status === 200 })
}
