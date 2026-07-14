import 'dotenv/config';
import Fastify from 'fastify';
import pg from 'pg';
import { registerRoutes } from './presentation/routes.js';
import { TodoService } from './domain/service.js';
import { InMemoryTodoRepository } from './infrastructure/in_memory/repository.js';
import { PostgresTodoRepository } from './infrastructure/postgres/repository.js';
import { Pool } from 'pg';
import { TodoRepository } from './domain/repository.js';

const { Pool: PgPool } = pg;

const usePostgres = process.env.DATABASE_URL !== undefined;

async function main() {
  const app = Fastify({ logger: true });

  let repository: TodoRepository;
  let pool: Pool | undefined;

  if (usePostgres) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is required when using Postgres');
    }
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query('SELECT 1');
    repository = new PostgresTodoRepository(pool);
    app.log.info('Using Postgres repository');
  } else {
    repository = new InMemoryTodoRepository();
    app.log.info('Using in-memory repository');
  }

  const service = new TodoService(repository);

  await registerRoutes(app, service);

  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '0.0.0.0';

  try {
    await app.listen({ port, host });
    app.log.info(`Server listening on http://${host}:${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }

  const shutdown = async () => {
    app.log.info('Shutting down...');
    await app.close();
    if (pool) await pool.end();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main();