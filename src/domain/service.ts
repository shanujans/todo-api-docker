import { TodoRepository } from './repository.js';
import { Todo, CreateTodoInput, UpdateTodoInput } from './types.js';

export class TodoService {
  constructor(private readonly repository: TodoRepository) {}

  async getAll(): Promise<Todo[]> {
    return this.repository.findAll();
  }

  async getById(id: string): Promise<Todo | null> {
    return this.repository.findById(id);
  }

  async create(input: CreateTodoInput): Promise<Todo> {
    return this.repository.create(input);
  }

  async update(id: string, input: UpdateTodoInput): Promise<Todo | null> {
    return this.repository.update(id, input);
  }

  async delete(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }
}