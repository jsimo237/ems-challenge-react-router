import { getDB } from "~/db/getDB";
import type { ActionFunctionArgs } from "react-router";

export async function action({ params, request }: ActionFunctionArgs) {
    if (request.method !== "DELETE") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
    }

    const id = parseInt(params.id!);

    if (isNaN(id)) {
        return Response.json({ error: "Invalid timesheet ID" }, { status: 400 });
    }

    const db = await getDB();

    // Check if timesheet exists
    const timesheet = await db.get("SELECT id FROM timesheets WHERE id = ?", [id]);
    if (!timesheet) {
        return Response.json({ error: "Timesheet not found" }, { status: 404 });
    }

    try {
        // Delete the timesheet
        await db.run("DELETE FROM timesheets WHERE id = ?", [id]);

        return Response.json({ success: true });
    } catch (error) {
        console.error("Error deleting timesheet:", error);
        return Response.json({ error: "Failed to delete timesheet" }, { status: 500 });
    }
}
