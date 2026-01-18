import EmployeeForm from '~/components/Employees/Form';
import {redirect, type ActionFunction, type LoaderFunction, Link} from "react-router";
import { getDB } from "~/db/getDB";
import { useLoaderData } from 'react-router';
import Layout from "~/components/UI/Layout";
import EmployeeActions from "~/components/Employees/Actions";

export const loader: LoaderFunction = async ({ params }) => {
    const id = parseInt(params.id || '');

    if (isNaN(id)) {
        throw new Response("Not Found", { status: 404 });
    }

    const db = await getDB();
    const employee = await db.get('SELECT * FROM employees WHERE id = ?', [id]);

    if (!employee) {
        throw new Response("Employee not found", { status: 404 });
    }

    employee.active = Boolean(employee.active);
    
    // Parse medias JSON if it exists
    if (employee.medias && typeof employee.medias === 'string') {
        try {
            employee.medias = JSON.parse(employee.medias);
        } catch {
            employee.medias = {};
        }
    }

    // Formater les dates pour l'affichage dans les champs date
    if (employee.birth_date) {
        employee.birth_date = employee.birth_date.split('T')[0];
    }
    if (employee.start_date) {
        employee.start_date = employee.start_date.split('T')[0];
    }
    if (employee.end_date) {
        employee.end_date = employee.end_date.split('T')[0];
    }

    return { employee };
};

export const action: ActionFunction = async ({ request, params }) => {
    const id = parseInt(params.id || '');
    const formData = await request.formData();

    const employeeData = {
        full_name: formData.get("full_name") as string,
        email: formData.get("email") as string,
        phone: formData.get("phone") as string,
        department: formData.get("department") as string,
        job_title: formData.get("job_title") as string,
        salary: parseFloat(formData.get("salary") as string) || 0,
        active: formData.get("active") === "on",
        birth_date: formData.get("birth_date") as string,
        start_date: formData.get("start_date") as string,
        end_date: formData.get("end_date") as string || null,
        medias: formData.get("medias") ? JSON.parse(formData.get("medias") as string) : null
    };

    const db = await getDB();
    const now = new Date().toISOString();

    await db.run(
        `UPDATE employees SET
                              full_name = ?,
                              email = ?,
                              phone = ?,
                              department = ?,
                              job_title = ?,
                              salary = ?,
                              birth_date = ?,
                              active = ?,
                              start_date = ?,
                              end_date = ?,
                              medias = ?,
                              updated_at = ?
         WHERE id = ?`,
        [
            employeeData.full_name,
            employeeData.email,
            employeeData.phone,
            employeeData.department,
            employeeData.job_title,
            employeeData.salary,
            employeeData.birth_date,
            employeeData.active ? 1 : 0,
            employeeData.start_date,
            employeeData.end_date,
            employeeData.medias ? JSON.stringify(employeeData.medias) : null,
            now,
            id
        ]
    );

    return redirect("/employees");
};

export default function EditEmployeePage() {
    const { employee } = useLoaderData() as { employee: any };

    const headerActions = (
             <>
            <EmployeeActions
                employee={employee}
                visibleActions={['view', 'delete', 'timesheet']}
                compact={false}
                onDelete={() => redirect("/employees")}
            />
            <Link
                to="/employees"
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
                Back to List
            </Link>
        </>
    );

    const additionalFooterLinks = [

    ];

    return (
        <Layout
            headerProps={{
                title : `Edit ${employee.full_name}`,
                subtitle : `ID: #${employee.id} • Make changes to employee information`,
                breadcrumbItems: [
                    { label: "Employees", href: "/employees" },
                    { label: employee.full_name, href: `/employees/${employee.id}` },
                    { label: "Edit" }
                ],
                actions: headerActions,
                showBackButton: false,
                // backUrl: `/employees/${employee.id}`
            }}
            footerProps={{
                additionalLinks: additionalFooterLinks,
                showQuickLinks: true
            }}
            className="max-w-6xl"
        >
            <EmployeeForm employee={employee} />

        </Layout>
    );
}