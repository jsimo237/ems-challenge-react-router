import { useLoaderData, Link, Form } from "react-router"
import { getDB } from "~/db/getDB"
import type { EmployeeModel } from "~/types/employee";
import EmployeeCard from "~/components/Employees/Card";
import EmployeeActions from "~/components/Employees/Actions";
import { useState, useMemo } from "react";
import { DEPARTMENTS } from "~/constants/departments";
import {formatDate} from "~/utils/helpers";

export async function loader({ request }: { request: Request }) {
    const url = new URL(request.url);
    const search = url.searchParams.get('search') || '';
    const sortBy = url.searchParams.get('sortBy') || 'created_at';
    const sortOrder = url.searchParams.get('sortOrder') || 'desc';
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const department = url.searchParams.get('department') || '';

    const db = await getDB();

    let query = "SELECT * FROM employees WHERE 1=1";
    const params: any[] = [];

    if (search) {
        query += " AND (full_name LIKE ? OR email LIKE ? OR job_title LIKE ?)";
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (department) {
        query += " AND department = ?";
        params.push(department);
    }

    // Valider le champ de tri
    const validSortFields = ['full_name', 'email', 'salary', 'start_date', 'created_at', 'department'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';

    query += ` ORDER BY ${sortField} ${sortOrder === 'asc' ? 'ASC' : 'DESC'}`;

    // Pagination
    const offset = (page - 1) * limit;
    query += " LIMIT ? OFFSET ?";
    params.push(limit, offset);

    const employees = await db.all(query, params);

    // Total count pour la pagination
    let countQuery = "SELECT COUNT(*) as total FROM employees WHERE 1=1";
    const countParams: any[] = [];

    if (search) {
        countQuery += " AND (full_name LIKE ? OR email LIKE ? OR job_title LIKE ?)";
        countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (department) {
        countQuery += " AND department = ?";
        countParams.push(department);
    }

    const countResult = await db.get(countQuery, countParams);
    const total = countResult.total;
    const totalPages = Math.ceil(total / limit);

    // Get unique departments for filter
    const departments = await db.all("SELECT DISTINCT department FROM employees WHERE department IS NOT NULL AND department != ''");

    return {
        employees,
        total,
        totalPages,
        currentPage: page,
        limit,
        search,
        sortBy: sortField,
        sortOrder,
        department,
        departments: departments.map(d => d.department)
    };
}

export default function EmployeesPage() {
    const {
        employees,
        total,
        totalPages,
        currentPage,
        limit,
        search,
        sortBy,
        sortOrder,
        department,
    } = useLoaderData() as any;

    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
    const [localSearch, setLocalSearch] = useState(search);

    function handleDeleteSuccess(deletedId: number) {
        window.location.reload();
    }

    function getMediasForEmployee(employee: EmployeeModel) {
        return  employee.medias && typeof employee.medias === 'string'
                                ? JSON.parse(employee.medias)
                                : (employee.medias || {});
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header with actions */}
                <div className="mb-8">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Employees</h1>
                            <p className="mt-2 text-gray-600">
                                Manage your employees here. Total: {total} employees
                            </p>
                        </div>

                        <div className="flex space-x-3">
                            <Link
                                to="/employees/new"
                                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                New Employee
                            </Link>

                            <Link
                                to="/timesheets"
                                className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                Timesheets
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Filtres et recherche */}
                <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        {/* Barre de recherche */}
                        <div className="md:col-span-2">
                            <Form method="get" className="flex">
                                <div className="relative flex-grow">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                    </div>
                                    <input
                                        type="text"
                                        name="search"
                                        value={localSearch}
                                        onChange={(e) => setLocalSearch(e.target.value)}
                                        placeholder="Search by name, email, or job title..."
                                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Search
                                </button>
                            </Form>
                        </div>

                        {/* Filtre par département */}
                        <div>
                            <Form method="get" className="h-full">
                                <input type="hidden" name="search" value={search} />
                                <select
                                    name="department"
                                    value={department}
                                    onChange={(e) => e.target.form?.submit()}
                                    className="w-full h-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">All Departments</option>
                                    {DEPARTMENTS.map((dept: string) => (
                                        <option key={dept} value={dept}>{dept}</option>
                                    ))}
                                </select>
                            </Form>
                        </div>

                        {/* Toggle view mode */}
                        <div className="flex justify-end">
                            <div className="inline-flex rounded-lg border border-gray-300 p-1">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`px-3 py-1 rounded-md ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setViewMode('table')}
                                    className={`px-3 py-1 rounded-md ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Tri et résultats */}
                    <div className="flex justify-between items-center">
                        <div className="text-sm text-gray-500">
                            Showing {employees.length} of {total} employees
                        </div>

                        <Form method="get" className="flex items-center space-x-2">
                            <input type="hidden" name="search" value={search} />
                            <input type="hidden" name="department" value={department} />
                            <span className="text-sm text-gray-600">Sort by:</span>
                            <select
                                name="sortBy"
                                value={sortBy}
                                onChange={(e) => e.target.form?.submit()}
                                className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
                            >
                                <option value="full_name">Name</option>
                                <option value="email">Email</option>
                                <option value="department">Department</option>
                                <option value="salary">Salary</option>
                                <option value="start_date">Start Date</option>
                                <option value="created_at">Created Date</option>
                            </select>
                            <button
                                type="submit"
                                name="sortOrder"
                                value={sortOrder === 'asc' ? 'desc' : 'asc'}
                                className="px-2 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
                            >
                                {sortOrder === 'asc' ? '↑' : '↓'}
                            </button>
                        </Form>
                    </div>
                </div>

                {/* Liste des employés */}
                {viewMode === 'grid' ? (
                    // Vue Grid
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {employees.map((employee: EmployeeModel) => (
                            <EmployeeCard key={employee.id} employee={employee} />
                        ))}
                    </div>
                ) : (
                    // Vue Table (max 5 columns)
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <Form method="get" className="inline">
                                        <input type="hidden" name="search" value={search} />
                                        <input type="hidden" name="department" value={department} />
                                        <button type="submit" name="sortBy" value="full_name" className="hover:text-gray-700">
                                            Name
                                        </button>
                                    </Form>
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <Form method="get" className="inline">
                                        <input type="hidden" name="search" value={search} />
                                        <input type="hidden" name="department" value={department} />
                                        <button type="submit" name="sortBy" value="email" className="hover:text-gray-700">
                                            Email
                                        </button>
                                    </Form>
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <Form method="get" className="inline">
                                        <input type="hidden" name="search" value={search} />
                                        <input type="hidden" name="department" value={department} />
                                        <button type="submit" name="sortBy" value="department" className="hover:text-gray-700">
                                            Department
                                        </button>
                                    </Form>
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <Form method="get" className="inline">
                                        <input type="hidden" name="search" value={search} />
                                        <input type="hidden" name="department" value={department} />
                                        <button type="submit" name="sortBy" value="created_at" className="hover:text-gray-700">
                                          Created Date
                                        </button>
                                    </Form>
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                            {employees.map((employee: EmployeeModel) => (
                                <tr key={employee.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="gap-4 flex justify-between">
                                                {getMediasForEmployee(employee)?.photo && (
                                                    <img
                                                        src={getMediasForEmployee(employee).photo}
                                                        alt={employee.full_name}
                                                        className="w-fulls rounded-full size-15 object-cover object-center"
                                                    />
                                                )}

                                               <div>
                                                   <Link to={`/employees/${employee.id}`} className="text-sm font-medium text-blue-600 hover:text-blue-900">
                                                       {employee.full_name}
                                                   </Link>
                                                   <p className="text-sm text-gray-500">
                                                       {employee.job_title || 'No job title'}
                                                   </p>
                                               </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{employee.email}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{employee.department}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{formatDate(employee.created_at)}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                          employee.active
                                              ? 'bg-green-100 text-green-800'
                                              : 'bg-red-100 text-red-800'
                                      }`}>
                                        {employee.active ? 'Active' : 'Inactive'}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <EmployeeActions
                                            employee={employee}
                                            onDelete={() => handleDeleteSuccess(employee.id)}
                                        />
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-between">
                        <div className="text-sm text-gray-500">
                            Page {currentPage} of {totalPages}
                        </div>
                        <div className="flex space-x-2">
                            <Form method="get" className="inline">
                                <input type="hidden" name="search" value={search} />
                                <input type="hidden" name="sortBy" value={sortBy} />
                                <input type="hidden" name="sortOrder" value={sortOrder} />
                                <input type="hidden" name="department" value={department} />
                                <input type="hidden" name="limit" value={limit} />
                                <input type="hidden" name="page" value={Math.max(1, currentPage - 1)} />
                                <button
                                    type="submit"
                                    disabled={currentPage <= 1}
                                    className={`px-4 py-2 border border-gray-300 rounded-lg ${
                                        currentPage <= 1
                                            ? 'text-gray-400 cursor-not-allowed'
                                            : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    Previous
                                </button>
                            </Form>

                            {/* Page numbers */}
                            <div className="flex space-x-1">
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (currentPage <= 3) {
                                        pageNum = i + 1;
                                    } else if (currentPage >= totalPages - 2) {
                                        pageNum = totalPages - 4 + i;
                                    } else {
                                        pageNum = currentPage - 2 + i;
                                    }

                                    return (
                                        <Form key={pageNum} method="get" className="inline">
                                            <input type="hidden" name="search" value={search} />
                                            <input type="hidden" name="sortBy" value={sortBy} />
                                            <input type="hidden" name="sortOrder" value={sortOrder} />
                                            <input type="hidden" name="department" value={department} />
                                            <input type="hidden" name="limit" value={limit} />
                                            <input type="hidden" name="page" value={pageNum} />
                                            <button
                                                type="submit"
                                                className={`px-3 py-2 rounded-lg ${
                                                    currentPage === pageNum
                                                        ? 'bg-blue-600 text-white'
                                                        : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                                                }`}
                                            >
                                                {pageNum}
                                            </button>
                                        </Form>
                                    );
                                })}
                            </div>

                            <Form method="get" className="inline">
                                <input type="hidden" name="search" value={search} />
                                <input type="hidden" name="sortBy" value={sortBy} />
                                <input type="hidden" name="sortOrder" value={sortOrder} />
                                <input type="hidden" name="department" value={department} />
                                <input type="hidden" name="limit" value={limit} />
                                <input type="hidden" name="page" value={Math.min(totalPages, currentPage + 1)} />
                                <button
                                    type="submit"
                                    disabled={currentPage >= totalPages}
                                    className={`px-4 py-2 border border-gray-300 rounded-lg ${
                                        currentPage >= totalPages
                                            ? 'text-gray-400 cursor-not-allowed'
                                            : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    Next
                                </button>
                            </Form>
                        </div>
                    </div>
                )}

                {/* Résultats vides */}
                {employees.length === 0 && (
                    <div className="text-center py-12">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No employees found</h3>
                        <p className="mt-1 text-sm text-gray-500">
                            {search || department
                                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                                : 'Get started by creating a new employee.'}
                        </p>
                        <div className="mt-6">
                            <Link
                                to="/employees/new"
                                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Add New Employee
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}