import { useLoaderData, Link, Form } from "react-router";
import { useState, useMemo } from "react";
import { getDB } from "~/db/getDB";
import TimesheetActions from "~/components/Timesheets/Actions";
import CalendarView from "~/components/Timesheets/CalendarView";
import { formatDate } from "~/utils/helpers";

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const search = url.searchParams.get('search') || '';
  const employeeId = url.searchParams.get('employee') || '';
  const sortBy = url.searchParams.get('sortBy') || 'start_time';
  const sortOrder = url.searchParams.get('sortOrder') || 'desc';
  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = parseInt(url.searchParams.get('limit') || '10');

  const db = await getDB();

  // Get all employees for the filter dropdown
  const employees = await db.all('SELECT id, full_name FROM employees ORDER BY full_name');

  let query = `SELECT t.*, e.full_name, e.job_title, e.department 
               FROM timesheets t 
               JOIN employees e ON t.employee_id = e.id 
               WHERE 1=1`;
  const params: any[] = [];

  if (search) {
    query += " AND (e.full_name LIKE ? OR t.note LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }

  if (employeeId) {
    query += " AND t.employee_id = ?";
    params.push(parseInt(employeeId));
  }

  // Validate sort field
  const validSortFields = ['start_time', 'end_time', 'full_name', 'created_at'];
  const sortField = validSortFields.includes(sortBy) ? sortBy : 'start_time';

  query += ` ORDER BY ${sortField} ${sortOrder === 'asc' ? 'ASC' : 'DESC'}`;

  // Pagination
  const offset = (page - 1) * limit;
  query += " LIMIT ? OFFSET ?";
  params.push(limit, offset);

  const timesheets = await db.all(query, params);

  // Total count for pagination
  let countQuery = `SELECT COUNT(*) as total FROM timesheets t 
                   JOIN employees e ON t.employee_id = e.id 
                   WHERE 1=1`;
  const countParams: any[] = [];

  if (search) {
    countQuery += " AND (e.full_name LIKE ? OR t.note LIKE ?)";
    countParams.push(`%${search}%`, `%${search}%`);
  }

  if (employeeId) {
    countQuery += " AND t.employee_id = ?";
    countParams.push(parseInt(employeeId));
  }

  const countResult = await db.get(countQuery, countParams);
  const total = countResult.total;
  const totalPages = Math.ceil(total / limit);

  return { 
    timesheets, 
    employees, 
    search, 
    employeeId,
    total,
    totalPages,
    currentPage: page,
    limit,
    sortBy: sortField,
    sortOrder
  };
}

export default function TimesheetsPage() {
  const { 
    timesheets, 
    employees, 
    search: initialSearch, 
    employeeId: initialEmployeeId,
    total,
    totalPages,
    currentPage,
    limit,
    sortBy,
    sortOrder
  } = useLoaderData() as any;

  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');
  const [localSearch, setLocalSearch] = useState(initialSearch);

  function handleDeleteSuccess(deletedId: number) {
    window.location.reload();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with actions */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Timesheets</h1>
              <p className="mt-2 text-gray-600">
                Manage your timesheets here. Total: {total} timesheets
              </p>
            </div>

            <div className="flex space-x-3">
              <Link
                to="/timesheets/new"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Timesheet
              </Link>

              <Link
                to="/employees"
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.856-1.487M15 10a3 3 0 11-6 0 3 3 0 016 0zM6 20a9 9 0 0118 0v-2a9 9 0 00-9-9 9 9 0 00-9 9v2z" />
                </svg>
                Employees
              </Link>
            </div>
          </div>
        </div>

        {/* Filters and search */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            {/* Search bar */}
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
                    placeholder="Search by employee name or notes..."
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

            {/* Filter by Employee */}
            <div>
              <Form method="get" className="h-full">
                <input type="hidden" name="search" value={initialSearch} />
                <select
                  name="employee"
                  value={initialEmployeeId}
                  onChange={(e) => e.target.form?.submit()}
                  className="w-full h-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Employees</option>
                  {employees.map((emp: any) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.full_name}
                    </option>
                  ))}
                </select>
              </Form>
            </div>

            {/* Toggle view mode */}
            <div className="flex justify-end">
              <div className="inline-flex rounded-lg border border-gray-300 p-1">
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-1 rounded-md ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode('calendar')}
                  className={`px-3 py-1 rounded-md ${viewMode === 'calendar' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Sort and results */}
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              Showing {timesheets.length} of {total} timesheets
            </div>

            <Form method="get" className="flex items-center space-x-2">
              <input type="hidden" name="search" value={initialSearch} />
              <input type="hidden" name="employee" value={initialEmployeeId} />
              <span className="text-sm text-gray-600">Sort by:</span>
              <select
                name="sortBy"
                value={sortBy}
                onChange={(e) => e.target.form?.submit()}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
              >
                <option value="start_time">Start Time</option>
                <option value="end_time">End Time</option>
                <option value="full_name">Employee Name</option>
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

        {/* Table View */}
        {viewMode === 'table' ? (
          timesheets.length > 0 ? (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <Form method="get" className="inline">
                        <input type="hidden" name="search" value={initialSearch} />
                        <input type="hidden" name="employee" value={initialEmployeeId} />
                        <button type="submit" name="sortBy" value="full_name" className="hover:text-gray-700">
                          Employee
                        </button>
                      </Form>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <Form method="get" className="inline">
                        <input type="hidden" name="search" value={initialSearch} />
                        <input type="hidden" name="employee" value={initialEmployeeId} />
                        <button type="submit" name="sortBy" value="start_time" className="hover:text-gray-700">
                          Start Time
                        </button>
                      </Form>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <Form method="get" className="inline">
                        <input type="hidden" name="search" value={initialSearch} />
                        <input type="hidden" name="employee" value={initialEmployeeId} />
                        <button type="submit" name="sortBy" value="end_time" className="hover:text-gray-700">
                          End Time
                        </button>
                      </Form>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Notes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <Form method="get" className="inline">
                        <input type="hidden" name="search" value={initialSearch} />
                        <input type="hidden" name="employee" value={initialEmployeeId} />
                        <button type="submit" name="sortBy" value="created_at" className="hover:text-gray-700">
                          Created Date
                        </button>
                      </Form>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {timesheets.map((timesheet: any) => {
                    const startTime = new Date(timesheet.start_time);
                    const endTime = new Date(timesheet.end_time);
                    return (
                      <tr key={timesheet.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Link 
                            to={`/employees/${timesheet.employee_id}`}
                            className="text-sm font-medium text-blue-600 hover:text-blue-900"
                          >
                            {timesheet.full_name}
                          </Link>
                          <p className="text-sm text-gray-500">
                            {timesheet.job_title || 'No job title'}
                          </p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {startTime.toLocaleString('en-US', { 
                              year: 'numeric', 
                              month: '2-digit', 
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {endTime.toLocaleString('en-US', { 
                              year: 'numeric', 
                              month: '2-digit', 
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 line-clamp-2">
                            {timesheet.note || '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{formatDate(timesheet.created_at)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <TimesheetActions
                            timesheet={timesheet}
                            onDelete={() => handleDeleteSuccess(timesheet.id)}
                            compact={true}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-xl shadow-sm">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No timesheets found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {initialSearch || initialEmployeeId
                  ? 'Try adjusting your search or filter to find what you\'re looking for.'
                  : 'Get started by creating a new timesheet.'}
              </p>
              <div className="mt-6">
                <Link
                  to="/timesheets/new"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  New Timesheet
                </Link>
              </div>
            </div>
          )
        ) : (
          // Calendar View
          <CalendarView timesheets={timesheets} />
        )}

        {/* Pagination */}
        {totalPages > 1 && viewMode === 'table' && (
          <div className="mt-8 flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex space-x-2">
              <Form method="get" className="inline">
                <input type="hidden" name="search" value={initialSearch} />
                <input type="hidden" name="sortBy" value={sortBy} />
                <input type="hidden" name="sortOrder" value={sortOrder} />
                <input type="hidden" name="employee" value={initialEmployeeId} />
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
                      <input type="hidden" name="search" value={initialSearch} />
                      <input type="hidden" name="sortBy" value={sortBy} />
                      <input type="hidden" name="sortOrder" value={sortOrder} />
                      <input type="hidden" name="employee" value={initialEmployeeId} />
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
                <input type="hidden" name="search" value={initialSearch} />
                <input type="hidden" name="sortBy" value={sortBy} />
                <input type="hidden" name="sortOrder" value={sortOrder} />
                <input type="hidden" name="employee" value={initialEmployeeId} />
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
      </div>
    </div>
  );
}
