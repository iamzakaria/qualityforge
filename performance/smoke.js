import http from 'k6/http';
import { check, sleep } from 'k6';

const profiles = {
  smoke: { vus: 2, duration: '10s' },
  load: { vus: 10, duration: '1m' },
  stress: {
    stages: [
      { duration: '30s', target: 10 },
      { duration: '30s', target: 30 },
      { duration: '30s', target: 0 },
    ],
  },
  spike: {
    stages: [
      { duration: '5s', target: 2 },
      { duration: '5s', target: 30 },
      { duration: '15s', target: 30 },
      { duration: '10s', target: 0 },
    ],
  },
  endurance: { vus: 5, duration: '10m' },
};
const profile = __ENV.QF_K6_PROFILE || 'smoke';
if (!Object.hasOwnProperty.call(profiles, profile)) {
  throw new Error(`Unknown k6 profile: ${profile}`);
}

export const options = {
  ...profiles[profile],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
    checks: ['rate>0.99'],
  },
};

export default function () {
  const response = http.get('http://127.0.0.1:4173/api/products');
  check(response, {
    'status 200': (result) => result.status === 200,
    'catalog payload': (result) =>
      result.status === 200 && result.json('0.name') === 'Notebook',
  });
  sleep(0.1);
}
