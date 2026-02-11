import Fastify from "fastify";
import fastifyCors from "@fastify/cors";
import { ResolveRequestSchema } from "@vinegar/shared";
import { z } from "zod";
import { ProductResolver } from "./resolver";
import { RateLimiter } from "./rate-limiter";

let resolver: ProductResolver;
let rateLimiter: RateLimiter;

try {
  resolver = new ProductResolver();
  rateLimiter = new RateLimiter(60000, 30); // 30 requests per minute
  console.log("✓ Resolver and rate limiter initialized");
} catch (error) {
  console.error("✗ Failed to initialize resolver:", error);
  process.exit(1);
}

const app = Fastify({
  logger: true,
});

// Setup CORS
try {
  app.register(fastifyCors, {
    origin: (process.env.CORS_ORIGIN || "http://localhost:3000").split(","),
    credentials: true,
  });
  console.log("✓ CORS registered");
} catch (error) {
  console.error("✗ Failed to register CORS:", error);
  process.exit(1);
}

// Health check
app.get("/health", async (request, reply) => {
  return { status: "ok" };
});

// Main resolver endpoint
app.post<{ Body: { url: string } }>("/api/resolve", async (request, reply) => {
  const clientIp = request.ip;

  // Rate limiting
  if (!rateLimiter.isAllowed(clientIp)) {
    reply.status(429);
    return {
      error: "Too many requests. Please try again later.",
    };
  }

  // Validate input
  try {
    ResolveRequestSchema.parse(request.body);
  } catch (error) {
    reply.status(400);
    return {
      error:
        error instanceof z.ZodError
          ? error.errors[0].message
          : "Invalid request",
    };
  }

  try {
    const result = await resolver.resolve(request.body.url);
    reply.status(200);
    return result;
  } catch (error) {
    console.error("Resolver error:", error);
    reply.status(400);
    return {
      error:
        error instanceof Error ? error.message : "Failed to resolve product",
    };
  }
});

// Start server
const start = async () => {
  try {
    const port = parseInt(process.env.PORT || "3001", 10);
    const nodeEnv = process.env.NODE_ENV || "development";
    
    console.log(`Starting API server...`);
    console.log(`  Environment: ${nodeEnv}`);
    console.log(`  Port: ${port}`);
    console.log(`  CORS Origin: ${process.env.CORS_ORIGIN || "http://localhost:3000"}`);
    
    await app.listen({ port, host: "0.0.0.0" });
    console.log(`✓ API server running on http://localhost:${port}`);
  } catch (err) {
    console.error("✗ Failed to start API server:", err);
    process.exit(1);
  }
};

start().catch((err) => {
  console.error("✗ Unhandled error during startup:", err);
  process.exit(1);
});
