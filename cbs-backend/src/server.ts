import Fastify, { FastifyReply, FastifyRequest } from "fastify";
import { sysAdminRoutes } from "./routes/sysadmin.route";

const app = Fastify({ logger: true });

// app.get("/:name", async (req : FastifyRequest<{Params: {name : string}}>, reply : FastifyReply) => {
//   return {
//     message : `Welcome to Pearson Specter ${req.params.name}`
//   }
// });

// // Public /hello route
// app.get("/hello", async (req, reply) => {
//   return { message: "Hello, world!" };
// });

app.register(sysAdminRoutes, {prefix : '/sysadmin'})


// Start server
app.listen({ port: 3000 }, (err) => {
  if (err) throw err;
  console.log("Server running on http://localhost:3000");
});
