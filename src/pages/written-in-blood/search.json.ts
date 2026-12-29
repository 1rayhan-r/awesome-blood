import type { APIRoute } from "astro";
import { catalog } from "../../catalog";

export const GET: APIRoute = () => Response.json(catalog);
