import { useState, useEffect } from 'react';
import type { EmployeeModel } from '~/types/employee';
import { Form, useNavigation } from "react-router";

interface TimesheetFormProps {
  timesheet?: any;
  employees: EmployeeModel[];
  isLoading?: boolean;
}

export default function TimesheetForm({ timesheet, employees, isLoading = false }: TimesheetFormProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const [formData, setFormData] = useState<any>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (timesheet) {
      setFormData({
        employee_id: timesheet.employee_id,
        start_time: timesheet.start_time ? timesheet.start_time.replace(' ', 'T') : '',
        end_time: timesheet.end_time ? timesheet.end_time.replace(' ', 'T') : '',
        note: timesheet.note || ''
      });
    } else {
      setFormData({
        employee_id: '',
        start_time: '',
        end_time: '',
        note: ''
      });
    }
  }, [timesheet]);

  function validateForm(): boolean {
    if (!formData) return false;

    const newErrors: Record<string, string> = {};

    if (!formData.employee_id) {
      newErrors.employee_id = 'Employee is required';
    }

    if (!formData.start_time) {
      newErrors.start_time = 'Start time is required';
    }

    if (!formData.end_time) {
      newErrors.end_time = 'End time is required';
    }

    if (formData.start_time && formData.end_time) {
      const startTime = new Date(formData.start_time);
      const endTime = new Date(formData.end_time);

      if (startTime >= endTime) {
        newErrors.end_time = 'End time must be after start time';
      }

      if (endTime <= startTime) {
        newErrors.start_time = 'Start time must be before end time';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    if (!formData) return;

    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    if (!formData || !validateForm()) {
      e.preventDefault();
    }
  }

  if (!formData) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const startTime = formData.start_time ? new Date(formData.start_time) : null;
  const endTime = formData.end_time ? new Date(formData.end_time) : null;
  
  let duration = '';
  if (startTime && endTime && endTime > startTime) {
    const diffMs = endTime.getTime() - startTime.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    duration = `${hours}h ${minutes}m`;
  }

  return (
    <Form method="post"
          className="bg-white rounded-xl shadow-sm p-6 space-y-6"
          onSubmit={handleSubmit}
    >
      {/* Section 1: Timesheet Information */}
      <div className="bg-white p-6 rounded-lg border border-gray-300">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          1. Timesheet Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Employee - Required */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employee <span className="text-red-500">*</span>
            </label>
            <select
              name="employee_id"
              value={formData.employee_id}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.employee_id ? 'border-red-500' : 'border-gray-300'
              }`}
              required
              disabled={isLoading || isSubmitting}
            >
              <option value="">Select an employee</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name}
                </option>
              ))}
            </select>
            {errors.employee_id && (
              <p className="mt-1 text-sm text-red-600">{errors.employee_id}</p>
            )}
          </div>

          {/* Duration Display */}
          {duration && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration
              </label>
              <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-lg font-semibold text-blue-700">{duration}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Time Period */}
      <div className="bg-white p-6 rounded-lg border border-gray-300">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          2. Time Period
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Start Time - Required */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              name="start_time"
              value={formData.start_time}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.start_time ? 'border-red-500' : 'border-gray-300'
              }`}
              required
              disabled={isLoading || isSubmitting}
            />
            {errors.start_time && (
              <p className="mt-1 text-sm text-red-600">{errors.start_time}</p>
            )}
          </div>

          {/* End Time - Required */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              name="end_time"
              value={formData.end_time}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.end_time ? 'border-red-500' : 'border-gray-300'
              }`}
              required
              disabled={isLoading || isSubmitting}
            />
            {errors.end_time && (
              <p className="mt-1 text-sm text-red-600">{errors.end_time}</p>
            )}
          </div>
        </div>
      </div>

      {/* Section 3: Additional Notes */}
      <div className="bg-white p-6 rounded-lg border border-gray-300">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          3. Work Summary
        </h3>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes / Summary (optional)
          </label>
          <textarea
            name="note"
            value={formData.note}
            onChange={handleChange}
            placeholder="Describe the work done during this timesheet period..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={4}
            disabled={isLoading || isSubmitting}
          />
          <small className="text-gray-500">Use this field to summarize what was accomplished</small>
        </div>
      </div>

      {/* Navigation and Action Buttons */}
      <div className="flex justify-between items-center pt-6 border-t">
        <div className="inline-flex items-center text-gray-600"></div>

        <div className="flex space-x-3">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            disabled={isLoading || isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading || isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {(isLoading || isSubmitting) ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {timesheet ? 'Updating...' : 'Creating...'}
              </>
            ) : timesheet ? (
              'Update Timesheet'
            ) : (
              'Create Timesheet'
            )}
          </button>
        </div>
      </div>
    </Form>
  );
}
