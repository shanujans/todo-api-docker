import { Pool, PoolClient } from 'pg';
import { TodoRepository } from '../../domain/repository.js';
import { Todo, CreateTodoInput, UpdateTodoInput } from '../../domain/types.js';

function mapRow(row: Record<string, unknown>): Todo {
  return {
    id: row.id as string,
    title: row.title as string,
    completed: row.completed as boolean,
    createdAt: row.created_at as Date,
    updatedAt: row.updated_at as Date,
  };
}

export class PostgresTodoRepository implements TodoRepository {
  constructor(private readonly pool: Pool) {}

  async findAll(): Promise<Todo[]> {
    const { rows } = await this.pool.query('SELECT * FROM todos ORDER BY created_at DESC');
    return rows.map(mapRow);
  }

  async findById(id: string): Promise<Todo | null> {
    const { rows } = await this.pool.query('SELECT * FROM todos WHERE id = $1', [id]);
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async create(input: CreateTodoInput): Promise<Todo> {
    const { rows } = await this.pool.query(
      'INSERT INTO todos (title) VALUES ($1) RETURNING *',
      [input.title]
    );
    return mapRow(rows[0]);
  }

  async update(id: string, input: UpdateTodoInput): Promise<Todo | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (input.title !== undefined) {
      fields.push(`title = $${idx++}`);
      values.push(input.title);
    }
    if (input.completed !== undefined) {
      fields.push(`completed = $${idx++}`);
      values.push(input.completed);
    }
    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const { rows } = await this.pool.query(
      `UPDATE todos SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async delete(id: string): Promise<boolean> {
    const { rowCount } = await this.pool.query('DELETE FROM todos WHERE id = $1', [id]);
    return (rowCount ?? 0) > 0;
  }

  async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }
}