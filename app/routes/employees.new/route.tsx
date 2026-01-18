import EmployeeForm from '~/components/Employees/Form';
import {redirect, type ActionFunction, Link} from "react-router";
import { getDB } from "~/db/getDB";
import Layout from "~/components/UI/Layout";

export const action: ActionFunction = async ({ request }) => {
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
        `INSERT INTO employees (
      full_name, email, phone, department, job_title,
      salary, birth_date, active, 
      start_date, end_date, medias, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
            now
        ]
    );

    return redirect("/employees");
};

export default function NewEmployeePage() {
    const headerActions = (
        <>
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
            title : `New Employee`,
            subtitle : `Fill in the form to add a new employee.`,
            breadcrumbItems: [
                { label: "Employees", href: "/employees" },
                { label: "New" }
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
        <EmployeeForm />

    </Layout>
    );
}