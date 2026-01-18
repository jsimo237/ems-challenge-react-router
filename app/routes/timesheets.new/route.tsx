import TimesheetForm from '~/components/Timesheets/Form';
import { redirect, type ActionFunction, Link, useLoaderData } from "react-router";
import { getDB } from "~/db/getDB";
import Layout from "~/components/UI/Layout";

export async function loader() {
  const db = await getDB();
  const employees = await db.all('SELECT id, full_name FROM employees ORDER BY full_name');
  return { employees };
}

export const action: ActionFunction = async ({ request }) => {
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
    `INSERT INTO timesheets (employee_id, start_time, end_time, note, created_at, updated_at) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      timesheetData.employee_id,
      timesheetData.start_time,
      timesheetData.end_time,
      timesheetData.note,
      now,
      now
    ]
  );

  return redirect("/timesheets");
};

export default function NewTimesheetPage() {
  const { employees } = useLoaderData() as any;

  const headerActions = (
    <>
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
        title: "New Timesheet",
        subtitle: "Create a new timesheet entry",
        breadcrumbItems: [
          { label: "Timesheets", href: "/timesheets" },
          { label: "New" }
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
      <TimesheetForm employees={employees} />
    </Layout>
  );
}
