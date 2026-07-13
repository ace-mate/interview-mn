import { RPCHandler } from "@orpc/server/fetch";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { env } from "../config/env";
import { base } from "./orpc/base";
import { logging } from "./orpc/middlewares/logging";
import { requireAuth } from "./orpc/middlewares/require-auth";
import { coursesRouter } from "./orpc/routers/courses";
import { mapErrors } from "./orpc/middlewares/map-errors";

const appRouter = base
    .use(logging)
    .use(mapErrors)
    .use(requireAuth)
    .router({
        courses: coursesRouter,
    });

const handler = new RPCHandler(appRouter);

const app = new Hono();

// Allow the browser (web app, separate origin) to call the RPC endpoint and
app.use(
    "/rpc/*",
    cors({
        origin: (origin) => (env.WEB_ORIGIN.includes(origin) ? origin : null),
        allowMethods: ["GET", "POST", "OPTIONS"],
        allowHeaders: ["Content-Type", "Authorization"],
    }),
);

app.use("/rpc/*", async (c) => {
    const { matched, response } = await handler.handle(c.req.raw, {
        prefix: "/rpc",
        context: { headers: c.req.raw.headers },
    });

    if (matched) {
        return c.newResponse(response.body, response);
    }

    return c.notFound();
});

export { app };
