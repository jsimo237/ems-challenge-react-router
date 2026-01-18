import { getDB } from "~/db/getDB";
import type { ActionFunctionArgs } from "react-router";
import { deleteEmployeeMedia } from "~/utils/mediaManager";

export async function action({ params, request }: ActionFunctionArgs) {
    if (request.method !== "DELETE") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
    }

    const id = parseInt(params.id!);

    if (isNaN(id)) {
        return Response.json({ error: "Invalid employee ID" }, { status: 400 });
    }

    const db = await getDB();

    // Check if employee exists and get medias
    const employee = await db.get("SELECT id, medias FROM employees WHERE id = ?", [id]);
    if (!employee) {
        return Response.json({ error: "Employee not found" }, { status: 404 });
    }

    try {
        // Delete media files
        if (employee.medias) {
            try {
                const medias = typeof employee.medias === 'string' ? JSON.parse(employee.medias) : employee.medias;
                deleteEmployeeMedia(medias);
            } catch (e) {
                console.error("Error deleting media:", e);
            }
        }

        // Delete related timesheets first
        await db.run("DELETE FROM timesheets WHERE employee_id = ?", [id]);

        // Delete the employee
        await db.run("DELETE FROM employees WHERE id = ?", [id]);

        return Response.json({ success: true });
    } catch (error) {
        console.error("Error deleting employee:", error);
        return Response.json({ error: "Failed to delete employee" }, { status: 500 });
    }
}