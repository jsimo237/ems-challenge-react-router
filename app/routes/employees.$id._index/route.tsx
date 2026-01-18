import { useLoaderData, Link } from "react-router";
import { getDB } from "~/db/getDB";
import type { EmployeeModel } from "~/types/employee";
import Layout from "~/components/UI/Layout";
import Header from "~/components/UI/Header";
import Footer from "~/components/UI/Footer";
import Card from "~/components/UI/Card";
import PageTitle from "~/components/UI/Title";
import {formatDate,formatAmount,calculateAge} from "~/utils/helpers";
import EmployeeActions from "~/components/Employees/Actions";
import { redirect } from "react-router"


export async function loader({ params }: { params: { id: string } }) {
    const id = parseInt(params.id);

    if (isNaN(id)) {
        throw new Response("Not Found", { status: 404 });
    }
    const db = await getDB();
    const employee = await db.get("SELECT * FROM employees WHERE id = ?", [id]);

    if (!employee) {
        throw new Response("Employee not found", { status: 404 });
    }

    employee.active = Boolean(employee.active);
    employee.age = calculateAge(employee?.birth_date);
    
    // Parse medias JSON if it exists
    if (employee.medias && typeof employee.medias === 'string') {
        try {
            employee.medias = JSON.parse(employee.medias);
        } catch {
            employee.medias = {};
        }
    }
    
    const formattedEmployee = {
        ...employee,
        formatted_birth_date: formatDate(employee.birth_date),
        formatted_start_date: formatDate(employee.start_date),
        formatted_end_date: formatDate(employee.end_date)
    };

    return { employee: formattedEmployee };
}

function handleDeleteSuccess(deletedId: number) {
    return redirect("/employees")
}

// Composants d'icônes réutilisables
const PersonIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const BriefcaseIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);

const StatsIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

export default function EmployeePage() {
    const { employee } = useLoaderData() as { employee: any };

   function calculateTenure(startDate: string){
        const start = new Date(startDate);
        const today = new Date();
        const years = today.getFullYear() - start.getFullYear();
        const months = today.getMonth() - start.getMonth();

        let totalMonths = years * 12 + months;
        if (today.getDate() < start.getDate()) {
            totalMonths--;
        }

        const yearsPart = Math.floor(totalMonths / 12);
        const monthsPart = totalMonths % 12;

        if (yearsPart === 0) {
            return `${monthsPart} month${monthsPart !== 1 ? 's' : ''}`;
        } else if (monthsPart === 0) {
            return `${yearsPart} year${yearsPart !== 1 ? 's' : ''}`;
        } else {
            return `${yearsPart} year${yearsPart !== 1 ? 's' : ''}, ${monthsPart} month${monthsPart !== 1 ? 's' : ''}`;
        }
    };

    // Actions pour le header
    const headerActions = (
                            <>
                                <EmployeeActions
                                    employee={employee}
                                    visibleActions={['edit', 'delete', 'timesheet']}
                                    compact={false}
                                    onDelete={() => handleDeleteSuccess(employee.id)}
                                />
                                <Link
                                    to="/employees"
                                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Back to List
                                </Link>
                            </>
                        );

    // Liens additionnels pour le footer
    const additionalFooterLinks = [
                        { label: "Edit this Employee", href: `/employees/${employee.id}/edit`, icon: "✏️" },
                        { label: "View Timesheets", href: `/timesheets?employee=${employee.id}`, icon: "📅" }
                    ];

    return (
        <Layout
            headerProps={{
                title: "Employee Details",
                subtitle: `Viewing details for ${employee.full_name}`,
                breadcrumbItems: [
                    { label: "Employees", href: "/employees" },
                    { label: employee.full_name }
                ],
                actions: headerActions
            }}
            footerProps={{
                additionalLinks: additionalFooterLinks,
                showQuickLinks: true
            }}
        >
            {/* Page Title avec tags */}
            <PageTitle
                title={employee.full_name}
                subtitle={`ID: #${employee.id}`}
                tags={[
                    { label: employee.active ? "Active" : "Inactive", color: employee.active ? "green" : "red" },
                    { label: employee.department || "No Department", color: "blue" }
                ]}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                <div className="lg:col-span-2 space-y-8">
                    {/* Carte Informations Personnelles */}
                    <Card
                        title="Personal Information"
                        icon={<PersonIcon />}
                        iconColor="blue"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Full Name</h3>
                                <p className="text-lg text-gray-900">{employee.full_name}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Email Address</h3>
                                <p className="text-lg text-gray-900">{employee.email}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Phone Number</h3>
                                <p className="text-lg text-gray-900">{employee.phone || 'Not provided'}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Date of Birth</h3>
                                <p className="text-lg text-gray-900">{employee.formatted_birth_date || 'Not provided'}</p>
                            </div>
                        </div>
                    </Card>

                    {/* Carte Informations Professionnelles */}
                    <Card
                        title="Professional Information"
                        icon={<BriefcaseIcon />}
                        iconColor="green"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Job Title</h3>
                                <p className="text-lg text-gray-900">{employee.job_title || 'Not specified'}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Department</h3>
                                <p className="text-lg text-gray-900">{employee.department || 'Not assigned'}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Salary</h3>
                                <p className="text-lg font-semibold text-gray-900">{formatAmount(employee.salary || 0)}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Employment Dates</h3>
                                <div className="space-y-1">
                                    <p className="text-gray-900">Start: {employee.formatted_start_date}</p>
                                    {employee.formatted_end_date && (
                                        <p className="text-gray-900">End: {employee.formatted_end_date}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Carte Médias et Documents */}
                    {employee.medias && (Object.keys(employee.medias).length > 0) && (
                        <Card
                            title="Media & Documents"
                            icon={
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            }
                            iconColor="yellow"
                        >
                            <div className="space-y-4">
                                {employee.medias.photo && (
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-500 mb-3">Profile Photo</h3>
                                        <img
                                            src={employee.medias.photo}
                                            alt={employee.full_name}
                                            className="w-full h-64 object-cover rounded-lg border border-gray-200"
                                        />
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    {employee.medias.cv && (
                                        <a
                                            href={employee.medias.cv}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
                                        >
                                            <div className="text-center">
                                                <svg className="w-8 h-8 text-blue-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                <span className="text-sm font-medium text-blue-600">CV/Resume</span>
                                            </div>
                                        </a>
                                    )}

                                    {employee.medias.id && (
                                        <a
                                            href={employee.medias.id}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-colors"
                                        >
                                            <div className="text-center">
                                                <svg className="w-8 h-8 text-green-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-5m-4 0l-4-4m0 0L8 4m4 4l4-4" />
                                                </svg>
                                                <span className="text-sm font-medium text-green-600">ID Document</span>
                                            </div>
                                        </a>
                                    )}
                                </div>
                            </div>
                        </Card>
                    )}
                </div>

                {/* Colonne droite */}
                <div className="space-y-8">
                    {/* Carte Statistiques */}
                    <Card
                        title="Employee Stats"
                        icon={<StatsIcon />}
                        iconColor="purple"
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-500">Status</p>
                                    <p className="font-medium">{employee.active ? 'Active' : 'Inactive'}</p>
                                </div>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                    employee.active
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                }`}>
                                  {employee.active ? 'Working' : 'Left'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-500">Annual Salary</p>
                                    <p className="font-medium">{formatAmount(employee.salary || 0)}</p>
                                </div>
                                <span className="text-sm text-gray-500">Yearly</span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-500">Age</p>
                                    <p className="font-medium">{employee.age} years</p>
                                </div>
                                <span className="text-sm text-gray-500">
                                    {formatDate(employee.birth_date?.split(',')[0])}
                                </span>
                            </div>
                        </div>
                    </Card>

                </div>
            </div>
        </Layout>
    );
}