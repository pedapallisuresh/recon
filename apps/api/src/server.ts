import Fastify from "fastify";
import { ReconOrchestrator, searchKnowledge } from "@recon/core";

const app = Fastify({ logger: true });
const recon = new ReconOrchestrator();
const audit: Array<Record<string, unknown>> = [];

app.get("/health", async () => ({ status: "ok", service: "recon-api" }));

app.post("/api/evaluations", async (request, reply) => {
  try {
    const result = await recon.reviewAction(request.body);
    const record = { id: crypto.randomUUID(), request: request.body, result };
    audit.unshift(record);
    return reply.code(200).send(record);
  } catch (error) {
    return reply.code(400).send({ error: error instanceof Error ? error.message : "Invalid request" });
  }
});

app.get("/api/evaluations", async () => audit);

app.get<{ Querystring: { q?: string } }>("/api/knowledge", async (request) => {
  return searchKnowledge(request.query.q ?? "");
});

const port = Number(process.env.RECON_PORT ?? 3333);
app.listen({ port, host: "0.0.0.0" }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
