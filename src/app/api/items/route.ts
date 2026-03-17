import { getItems } from "@src/lib/data/items";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const searchQuery = searchParams.get("q");

    const items = await getItems({ query: searchQuery ?? "" });

    return Response.json(items)
}