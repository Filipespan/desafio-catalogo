// No desenvolvimento, o Angular repassa /api para a API. O endereço vem da variável API_URL.
export default {
  '/api': { target: process.env.API_URL ?? 'http://localhost:3333' },
};
