import { FastifyInstance } from 'fastify';
import { TodoService } from '../domain/service.js';
import { CreateTodoInput, UpdateTodoInput } from '../domain/types.js';
import { z } from 'zod';

const createTodoSchema = z.object({
  title: z.string().min(1, 'Title is required'),
});

const updateTodoSchema = z.object({
  title: z.string().min(1, 'Title cannot be empty').optional(),
  completed: z.boolean().optional(),
});

const paramsSchema = z.object({
  id: z.string().uuid('Invalid UUID'),
});

export async function registerRoutes(app: FastifyInstance, service: TodoService) {
  app.get('/todos', async () => {
    return service.getAll();
  });

  app.get('/todos/:id', async (request, reply) => {
    const { id } = paramsSchema.parse(request.params);
    const todo = await service.getById(id);
    if (!todo) return reply.code(404).send({ error: 'Not found' });
    return todo;
  });

  app.post('/todos', async (request, reply) => {
    const input = createTodoSchema.parse(request.body) as CreateTodoInput;
    const todo = await service.create(input);
    return reply.code(201).send(todo);
  });

  app.patch('/todos/:id', async (request, reply) => {
    const { id } = paramsSchema.parse(request.params);
    const input = updateTodoSchema.parse(request.body) as UpdateTodoInput;
    const todo = await service.update(id, input);
    if (!todo) return reply.code(404).send({ error: 'Not found' });
    return todo;
  });

  app.delete('/todos/:id', async (request, reply) => {
    const { id } = paramsSchema.parse(request.params);
    const deleted = await service.delete(id);
    if (!deleted) return reply.code(404).send({ error: 'Not found' });
    return reply.code(204).send();
  });

  app.get('/health', async () => ({ status: 'ok' }));
}