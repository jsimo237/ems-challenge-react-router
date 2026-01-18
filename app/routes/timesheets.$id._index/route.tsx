import { useLoaderData, Link } from "react-router";
import { getDB } from "~/db/getDB";
import type { LoaderFunction } from "react-router";
import Layout from "~/components/UI/Layout";
import Card from "~/components/UI/Card";
import PageTitle from "~/components/UI/Title";
import { formatDate } from '~/utils/helpers';
import TimesheetActions from "~/components/Timesheets/Actions";

export const loader: LoaderFunction = async ({ params }) => {
    const id = parseInt(params.id || '');

    if (isNaN(id)) {
        throw new Response("Not Found", { status: 404 });
    }

    const db = await getDB();
    const timesheet = await db.get(
        `SELECT t.*, e.full_name, e.job_title, e.department 
         FROM timesheets t 
         JOIN employees e ON t.employee_id = e.id 
         WHERE t.id = ?`,
        [id]
    );

    if (!timesheet) {
        throw new Response("Timesheet not found", { status: 404 });
    }

    return { timesheet };
};

const ClockIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const UserIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const DocumentIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

export default function TimesheetDetailPage() {
    const { timesheet } = useLoaderData() as { timesheet: any };

    const startTime = new Date(timesheet.start_time);
    const endTime = new Date(timesheet.end_time);
    
    const diffMs = endTime.getTime() - startTime.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const duration = `${hours}h ${minutes}m`;

    const headerActions = (
        <>
            <TimesheetActions
                timesheet={timesheet}
                visibleActions={['edit', 'delete']}
                compact={false}
                onDelete={() => window.location.href = "/timesheets"}
            />
            <Link
                to="/timesheets"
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
                title: "Timesheet Details",
                subtitle: `Timesheet #${timesheet.id}`,
                breadcrumbItems: [
                    { label: "Timesheets", href: "/timesheets" },
                    { label: `#${timesheet.id}` }
                ],
                actions: headerActions
            }}
            footerProps={{
                additionalLinks: additionalFooterLinks,
                showQuickLinks: true
            }}
        >
            <PageTitle
                title={`Timesheet #${timesheet.id}`}
                subtitle={formatDate(startTime.toISOString())}
                tags={[
                    { label: duration, color: "purple" }
                ]}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Time Information Card */}
                    <Card
                        title="Time Period"
                        icon={<ClockIcon />}
                        iconColor="purple"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Start Time</h3>
                                <p className="text-lg text-gray-900">
                                    {startTime.toLocaleString()}
                                </p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">End Time</h3>
                                <p className="text-lg text-gray-900">
                                    {endTime.toLocaleString()}
                                </p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Total Duration</h3>
                                <p className="text-lg font-semibold text-gray-900">{duration}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Date</h3>
                                <p className="text-lg text-gray-900">
                                    {startTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </p>
                            </div>
                        </div>
                    </Card>

                    {/* Employee Information Card */}
                    <Card
                        title="Employee Information"
                        icon={<UserIcon />}
                        iconColor="blue"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Employee Name</h3>
                                <Link
                                    to={`/employees/${timesheet.employee_id}`}
                                    className="text-lg text-blue-600 hover:text-blue-700 transition-colors"
                                >
                                    {timesheet.full_name}
                                </Link>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Employee ID</h3>
                                <p className="text-lg text-gray-900">#{timesheet.employee_id}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Job Title</h3>
                                <p className="text-lg text-gray-900">{timesheet.job_title || 'Not specified'}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Department</h3>
                                <p className="text-lg text-gray-900">{timesheet.department || 'Not assigned'}</p>
                            </div>
                        </div>
                    </Card>

                    {/* Notes Card */}
                    {timesheet.note && (
                        <Card
                            title="Work Summary"
                            icon={<DocumentIcon />}
                            iconColor="yellow"
                        >
                            <div className="prose prose-sm max-w-none">
                                <p className="text-gray-700 whitespace-pre-wrap">{timesheet.note}</p>
                            </div>
                        </Card>
                    )}
                </div>

                {/* Right Column Stats */}
                <div className="space-y-8">
                    <Card
                        title="Timesheet Stats"
                        icon={
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        }
                        iconColor="green"
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-500">Hours Worked</p>
                                    <p className="font-medium">{duration}</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-500">Created</p>
                                    <p className="font-medium text-xs">{formatDate(timesheet.created_at)}</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-500">Last Updated</p>
                                    <p className="font-medium text-xs">{formatDate(timesheet.updated_at)}</p>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </Layout>
    );
}
