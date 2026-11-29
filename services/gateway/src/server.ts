import { Pool } from 'pg';
import { env } from './config/env.js';
import { buildApp } from './app.js';
import { PostgresRefreshTokenStore } from './repositories/token.repository.js';
import { AuthService, type UserIdentity, type UserLookup } from './services/auth.service.js';
import { getKeyMaterial } from './config/keys.js';

class PostgresUserLookup implements UserLookup {
  constructor(private readonly pool: Pool) {}

  async findByEmail(email: string): Promise<UserIdentity | null> {
    const result = await this.pool.query(
      `SELECT id, email, password_hash, role, tenant_id
       FROM auth.users
       WHERE email = $1
       LIMIT 1`,
      [email],
    );
    if (result.rowCount === 0) return null;
    const row = result.rows[0];
    return {
      id: row.id,
      email: row.email,
      passwordHash: row.password_hash,
      role: row.role,
      tenantId: row.tenant_id,
    };
  }
}

async function start(): Promise<void> {
  await getKeyMaterial();

  const pool = new Pool({ connectionString: env.DATABASE_URL });
  const userLookup = new PostgresUserLookup(pool);
  const tokenStore = new PostgresRefreshTokenStore(pool);
  const authService = new AuthService(userLookup, tokenStore);

  const app = await buildApp({ authService });

  await app.listen({ port: env.PORT, host: '0.0.0.0' });
}

start().catch((err) => {
  console.error('Failed to start DWMS Gateway:', err);
  process.exit(1);
});
