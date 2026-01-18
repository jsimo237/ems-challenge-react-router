import TimesheetForm from '~/components/Timesheets/Form';
import { redirect, type ActionFunction, type LoaderFunction, Link } from "react-router";
import { getDB } from "~/db/getDB";
import { useLoaderData } from 'react-router';
import Layout from "~/components/UI/Layout";
import TimesheetActions from "~/components/Timesheets/Actions";

export const loader: LoaderFunction = async ({ params }) => {
    const id = parseInt(params.id || '');

    if (isNaN(id)) {
        throw new Response("Not Found", { status: 404 });
    }

    const db = await getDB();
    const timesheet = await db.get('SELECT * FROM timesheets WHERE id = ?', [id]);

    if (!timesheet) {
        throw new Response("Timesheet not found", { status: 404 });
    }

    const employees = await db.all('SELECT id, full_name FROM employees WHERE active = 1 ORDER BY full_name');

    return { timesheet, employees };
};

export const action: ActionFunction = async ({ request, params }) => {
    const id = parseInt(params.id || '');
    const formData = await request.formData();

    const timesheetData = {
        employee_id: parseInt(formData.get("employee_id") as string),
        start_time: formData.get("start_time") as string,
        end_time: formData.get("end_time") as string,
        note: formData.get("note") as string || null
    };

    const db = await getDB();
    const now = new Date().toISOString();

    await db.run(
        `UPDATE timesheets SET
                              employee_id = ?,
                              start_time = ?,
                              end_time = ?,
                              note = ?,
                              updated_at = ?
         WHERE id = ?`,
        [
            timesheetData.employee_id,
            timesheetData.start_time,
            timesheetData.end_time,
            timesheetData.note,
            now,
            id
        ]
    );

    return redirect("/timesheets");
};

export default function EditTimesheetPage() {
    const { timesheet, employees } = useLoaderData() as any;

    const headerActions = (
        <>
            <TimesheetActions
                timesheet={timesheet}
                compact={false}
                visibleActions={['view', 'delete']}
                onDelete={() => window.location.href = "/timesheets"}
            />
            <Link
                to="/timesheets"
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
                Back to Timesheets
            </Link>
        </>
    );

    const additionalFooterLinks = [
       
    ];

    return (
        <Layout
            headerProps={{
                title: "Edit Timesheet",
                subtitle: `Editing timesheet #${timesheet.id}`,
                breadcrumbItems: [
                    { label: "Timesheets", href: "/timesheets" },
                    { label: `#${timesheet.id}`, href: `/timesheets/${timesheet.id}` },
                    { label: "Edit" }
                ],
                actions: headerActions,
                showBackButton: false
            }}
            footerProps={{
                additionalLinks: additionalFooterLinks,
                showQuickLinks: true
            }}
            className="max-w-6xl"
        >
            <TimesheetForm timesheet={timesheet} employees={employees} />
        </Layout>
    );
}
