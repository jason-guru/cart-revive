const { CRON_SECRET, API_URL = 'http://localhost:4000' } = process.env;

const response = await fetch(`${API_URL}/api/recovery/run`, {
  method: 'POST',
  headers: { authorization: `Bearer ${CRON_SECRET}` },
});
console.log(response.status, await response.json());
