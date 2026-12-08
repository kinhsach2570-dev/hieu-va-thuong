import { makeRefreshHandler } from './handler.mjs';
Deno.serve(makeRefreshHandler(Deno.env.toObject()));
