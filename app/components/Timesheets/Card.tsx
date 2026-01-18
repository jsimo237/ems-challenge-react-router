import { Link } from "react-router";
import { formatDate } from '~/utils/helpers';
import TimesheetActions from "./Actions";

interface TimesheetCardProps {
  timesheet: any;
  employeeName: string;
}

export default function TimesheetCard({ timesheet, employeeName }: TimesheetCardProps) {
  const startTime = new Date(timesheet.start_time);
  const endTime = new Date(timesheet.end_time);
  
  const diffMs = endTime.getTime() - startTime.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const duration = `${hours}h ${minutes}m`;

  function handleDeleteSuccess(deletedId: number) {
    window.location.reload();
  }

  return (
    <div className={`
      bg-white rounded-lg shadow-md overflow-hidden border-l-4
      border-purple-500 hover:shadow-lg
      transition-all duration-300 hover:shadow-purple-100
    `}>
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <Link
              to={`/timesheets/${timesheet.id}`}
              className="text-xl font-semibold text-gray-800 hover:text-blue-600 transition-colors"
            >
              Timesheet #{timesheet.id}
            </Link>
            <p className="text-sm text-gray-500">
              {formatDate(startTime.toISOString())}
            </p>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            {duration}
          </span>
        </div>

        {/* Information */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center text-gray-600">
            <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>{employeeName}</span>
          </div>

          <div className="flex items-center text-gray-600">
            <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>
              {startTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - {endTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {timesheet.note && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg border-l-2 border-gray-300">
              <p className="text-sm text-gray-700">
                <strong>Note:</strong> {timesheet.note}
              </p>
            </div>
          )}

          <div className="text-sm text-gray-500 pt-2 border-t">
            ID: #{timesheet.id} • Created: {formatDate(timesheet.created_at)}
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-5">
          <TimesheetActions
            timesheet={timesheet}
            compact={true}
            onDelete={() => handleDeleteSuccess(timesheet.id)}
          />
        </div>
      </div>
    </div>
  );
}
