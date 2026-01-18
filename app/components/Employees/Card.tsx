import type { EmployeeModel } from '../../types/employee';
import { Link } from "react-router";
import EmployeeActions from "~/components/Employees/Actions";
import {formatAmount, formatDate,calculateAge} from "~/utils/helpers";

interface CardProps {
  employee: EmployeeModel;
}

export default function EmployeeCard({ employee }: CardProps) {

  const age = calculateAge(employee.birth_date as any);
  
  // Parse medias if it's a string
  const medias = employee.medias && typeof employee.medias === 'string' 
                ? JSON.parse(employee.medias)
                : (employee.medias || {});

  function handleDeleteSuccess(deletedId: number) {
    window.location.reload();
  }

  return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div className="p-6">

          {/* En-tête */}
          <div className="flex justify-between items-start mb-4">

            <div className="gap-4 flex justify-between">
              {medias.photo && (
                  <img
                      src={medias.photo}
                      alt={employee.full_name}
                      className="w-fulls rounded-full size-18 object-cover object-center"
                  />
              )}
             <div>
               <Link
                   to={`/employees/${employee.id}`}
                   className="text-xl font-semibold text-gray-800 hover:text-blue-600 transition-colors"
               >
                 {employee.full_name}
               </Link>
               <p className="text-sm text-gray-500">
                 {employee.job_title || 'No job title'}
               </p>
             </div>
            </div>

            <span className={`
                px-3 py-1 rounded-full text-xs font-medium
                ${employee.active
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }
              `}>
                {employee.active ? 'Active' : 'Inactive'}
          </span>
          </div>

          {/* Informations */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center text-gray-600">
              <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="truncate">{employee.email}</span>
            </div>


            <div className="grid gap-4">

              {employee.phone && (
                  <div className="flex items-center text-gray-600">
                    <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M3 5a2 2 0 012-2h2.28a2 2 0 011.94 1.44l.62 2.06a2 2 0 01-.45 2.06l-1.21 1.21a16 16 0 006.34 6.34l1.21-1.21a2 2 0 012.06-.45l2.06.62A2 2 0 0121 18.72V21a2 2 0 01-2 2h-.28C8.47 23 1 15.53 1 6.72V6a2 2 0 012-1z"/>
                    </svg>

                    <span>{employee.phone}</span>
                  </div>
              )}

              <div className="flex items-center text-gray-600">
                <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{formatAmount(employee.salary || 0)}</span>
              </div>

              <div className="flex items-center text-gray-600">
                <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span className="truncate">{employee.department || 'No department'}</span>
              </div>
            </div>

            <div className="grid gap-4">
              {age && (
                  <div className="flex items-center text-gray-600">
                    <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.701 2.701 0 00-1.5-.454M9 6v2m3-2v2m3-2v2M9 3h.01M12 3h.01M15 3h.01M21 21v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7h18zm-3-9v-2a2 2 0 00-2-2H8a2 2 0 00-2 2v2h12z" />
                    </svg>
                    <span>{age} years</span>
                  </div>
              )}
            </div>

            <div className="text-sm text-gray-500 pt-2 border-t">
              ID: #{employee.id} • Joined: {formatDate(employee.created_at)}
            </div>

            {/* Media links */}
            {medias && (medias.cv || medias.id) && (
              <div className="flex gap-2 pt-2">
                {medias.cv && (
                  <a
                    href={medias.cv}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-3 py-1 text-xs bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors"
                    title="Download CV"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    CV
                  </a>
                )}
                {medias.id && (
                  <a
                    href={medias.id}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-3 py-1 text-xs bg-green-50 text-green-600 rounded hover:bg-green-100 transition-colors"
                    title="View ID Document"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-5m-4 0l-4-4m0 0L8 4m4 4l4-4" />
                    </svg>
                    ID
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex space-x-5">
            <EmployeeActions
                employee={employee}
                onDelete={() => handleDeleteSuccess(employee.id)}
            />
          </div>
        </div>
      </div>
  );
}