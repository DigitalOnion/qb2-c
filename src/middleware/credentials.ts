import { Pool } from 'pg';

// Temporary in-memory user store (domain -> (username -> password)) for domains other than QB_DOMAIN.
const users = new Map<string, Map<string, string>>([
  ['pets.com', new Map([
    ['Sky', 'beans'],
    ['Chris', 'Lentils'],
  ])],
]);

// Postgres connection pool, created on first use. Connection settings come from the standard
// PG* environment variables (PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD).
let pool: Pool | undefined;
function getPool(): Pool {
  pool ??= new Pool();
  return pool;
}

// Resolves to true if the username/password combination is valid for the domain, false otherwise.
// For QB_DOMAIN the check is done by the Postgres function check_credentials(username, password);
// any other domain is looked up in the in-memory users store.
async function checkCredentials(domain: string, username: string, password: string): Promise<boolean> {
  if (typeof username !== 'string' || typeof password !== 'string') {
    return false;
  }

  if (process.env.QB_DOMAIN && domain === process.env.QB_DOMAIN) {
    const result = await getPool().query<{ ok: boolean }>(
      'SELECT check_credentials($1, $2) AS ok',
      [username, password],
    );
    return result.rows[0]?.ok === true;
  }

  const domainUsers = users.get(domain);
  return domainUsers?.get(username) === password;
}

export { checkCredentials };
