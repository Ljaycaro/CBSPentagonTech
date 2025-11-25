// src/server.ts
import Fastify from "fastify";
import cors from "@fastify/cors";
import { sysAdminRoutes } from "./routes/sysadmin.routes";


const start = async () => {
  const app = Fastify({ logger: true });

  // enable CORS (dev)
  await app.register(cors, { origin: "*" });
  await app.register(sysAdminRoutes, { prefix: "/auth" }); // optional prefix

  try {
    await app.listen({ port: 3000 });
    console.log("Server running on http://localhost:3000");
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }

}

start();