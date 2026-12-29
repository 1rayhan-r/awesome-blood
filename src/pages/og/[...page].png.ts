import type { APIRoute, GetStaticPaths } from "astro";
import { cardResponse } from "../../card";
import { pages, type Page } from "../../site";

export const getStaticPaths = (async () =>
  (await pages()).filter((page) => page.path && !page.sharedCard).map((page) => ({
    params: { page: page.path.slice(0, -1) },
    props: { page },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ page: Page }> = ({ props }) => cardResponse(props.page);
