import { base } from "../base";

export const logging = base.middleware(async ({ next, path }, input) => {
    const procedure = path.join(".");
    const startedAt = Date.now();

    console.info("[api] request", procedure, { at: new Date(startedAt).toISOString(), input });

    try {
        const result = await next();
        const finishedAt = Date.now();
        console.info("[api] response", procedure, {
            at: new Date(finishedAt).toISOString(),
            durationMs: finishedAt - startedAt,
            output: result.output,
        });
        return result;
    } catch (error) {
        const finishedAt = Date.now();
        console.error("[api] error", procedure, {
            at: new Date(finishedAt).toISOString(),
            durationMs: finishedAt - startedAt,
            error,
        });
        throw error;
    }
});
