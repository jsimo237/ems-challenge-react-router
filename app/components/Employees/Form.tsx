import { useState, useEffect } from 'react';
import type { EmployeeModel } from '~/types/employee';
import { DEPARTMENTS } from "~/constants/departments";
import { Form, useNavigation } from "react-router";
import MediaUploader from './MediaUploader';

const MINIMUM_WAGE = 1000;

interface FormProps {
  employee?: EmployeeModel;
  isLoading?: boolean;
}

export default function EmployeeForm({ employee, isLoading = false }: FormProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  // Éviter l'hydration mismatch en utilisant useState avec un effet
  const [formData, setFormData] = useState<EmployeeModel | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [medias, setMedias] = useState<any>({});

  // Pré-remplir le formulaire après le montage (côté client seulement)
  useEffect(function loadEmployeeData() {
    if (employee) {
      setFormData({
        ...employee,
        start_date: employee.start_date?.split('T')[0] || '',
        end_date: employee.end_date?.split('T')[0] || null,
        birth_date: employee.birth_date?.split('T')[0] || ''
      });
      if (employee.medias) {
        setMedias(employee.medias);
      }
    } else {
      // Valeurs par défaut pour la création - initialisées côté client seulement
      setFormData({
        full_name: null,
        email: null,
        phone: null,
        job_title: null,
        salary: 0,
        department: null,
        birth_date: null,
        start_date: new Date().toISOString().split('T')[0], // Nouveau date côté client
        end_date: null,
        active: true
      } as EmployeeModel);
    }
  }, [employee]);

  function validateForm(): boolean {
    if (!formData) return false;

    const newErrors: Record<string, string> = {};

    // 1. Validation des champs personnels (Personal Information)
    if (!formData.full_name?.trim()) {
      newErrors.full_name = 'Full name is required';
    }

    if (!formData.email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (formData.phone && !/^[\+]?[0-9\s\-\(\)]{10,}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Invalid phone number (minimum 10 digits)';
    }

    // Validation date de naissance (compliance: vérifier si > 18 ans)
    if (formData.birth_date) {
      const birthDate = new Date(formData.birth_date);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      if (age < 18) {
        newErrors.birth_date = 'Employee must be at least 18 years old';
      }
    }

    // 2. Validation des champs professionnels (Professional Information)
    if (!formData.start_date) {
      newErrors.start_date = 'Start date is required';
    } else {
      const startDate = new Date(formData.start_date);
      const today = new Date();
      if (startDate > today) {
        newErrors.start_date = 'Start date cannot be in the future';
      }
    }

    if (formData.end_date) {
      const startDate = new Date(formData.start_date);
      const endDate = new Date(formData.end_date);
      if (endDate <= startDate) {
        newErrors.end_date = 'End date must be after start date';
      }
    }

    // Compliance: Salaire minimum (ex: $1000)
    if (formData.salary && formData.salary < MINIMUM_WAGE) {
      newErrors.salary = `Salary must be at least $${MINIMUM_WAGE}`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    if (!formData) return;

    const { name, value, type } = e.target;

    setFormData(prev => ({
      ...prev!,
      [name]: type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : type === 'number'
              ? value === '' ? 0 : Number(value)
              : value || ''
    }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    if (!formData || !validateForm()) {
      e.preventDefault();
      return;
    }

    // Add medias to form data as hidden input
    const form = e.currentTarget as HTMLFormElement;
    const mediasInput = document.createElement('input');
    mediasInput.type = 'hidden';
    mediasInput.name = 'medias';
    mediasInput.value = JSON.stringify(medias);
    form.appendChild(mediasInput);
  }

  // Retourner un chargement pendant l'initialisation
  if (!formData) {
    return (
        <div className="bg-white rounded-xl shadow-sm p-6 flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
    );
  }

  return (
      <Form method="post"
            className="bg-white rounded-xl shadow-sm p-6 space-y-6"
            onSubmit={handleSubmit}
      >

        {/* Section 1: Personal Information */}
        <div className="bg-white p-6 rounded-lg border border-gray-300">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            1. Personal Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name - Required */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.full_name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="John Doe"
                  required
                  disabled={isLoading || isSubmitting}
              />
              {errors.full_name && (
                  <small className="mt-1 text-sm text-red-600">{errors.full_name}</small>
              )}
            </div>

            {/* Email - Required */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="john.doe@example.com"
                  required
                  disabled={isLoading || isSubmitting}
              />
              {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.phone ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="+1 (555) 123-4567"
                  disabled={isLoading || isSubmitting}
              />
              {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
              )}
            </div>

            {/* Birth Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date of Birth
              </label>
              <input
                  type="date"
                  name="birth_date"
                  value={formData.birth_date}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.birth_date ? 'border-red-500' : 'border-gray-300'
                  }`}
                  max={new Date().toISOString().split('T')[0]}
                  disabled={isLoading || isSubmitting}
              />
              {errors.birth_date && (
                  <p className="mt-1 text-sm text-red-600">{errors.birth_date}</p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Professional Information */}
        <div className="bg-white p-6 rounded-lg border border-gray-300">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            2. Professional Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Job Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Title
              </label>
              <input
                  type="text"
                  name="job_title"
                  value={formData.job_title}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.job_title ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Software Developer"
                  disabled={isLoading || isSubmitting}
              />
              {errors.job_title && (
                  <p className="mt-1 text-sm text-red-600">{errors.job_title}</p>
              )}
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department
              </label>
              <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isLoading || isSubmitting}
              >
                <option value="">Select a department</option>
                {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                ))}
              </select>
              {errors.department && (
                  <p className="mt-1 text-sm text-red-600">{errors.department}</p>
              )}
            </div>

            {/* Salary */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Salary ($) <span className="text-red-500">*</span>
              </label>
              <input
                  type="number"
                  name="salary"
                  value={formData.salary || ''}
                  onChange={handleChange}
                  min="1000"
                  step="100"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.salary ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                  disabled={isLoading || isSubmitting}
              />
              {errors.salary && (
                  <p className="mt-1 text-sm text-red-600">{errors.salary}</p>
              )}
              <small className="text-gray-500">Minimum wage: $1000</small>
            </div>

            {/* Start Date - Required */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date <span className="text-red-500">*</span>
              </label>
              <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.start_date ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                  disabled={isLoading || isSubmitting}
              />
              {errors.start_date && (
                  <p className="mt-1 text-sm text-red-600">{errors.start_date}</p>
              )}
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date (optional)
              </label>
              <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.end_date ? 'border-red-500' : 'border-gray-300'
                  }`}
                  disabled={isLoading || isSubmitting}
              />
              {errors.end_date && (
                  <p className="mt-1 text-sm text-red-600">{errors.end_date}</p>
              )}
            </div>

            {/* Status */}
            <div className="flex items-center">
              <input
                  type="checkbox"
                  name="active"
                  id="active"
                  checked={formData.active}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  disabled={isLoading || isSubmitting}
              />
              <label htmlFor="active" className="ml-2 block text-sm text-gray-700">
                Active Employee
              </label>
            </div>
          </div>
        </div>

        {/* Section 3: Media & Documents */}
        {employee && (
          <MediaUploader
            employeeId={employee.id}
            medias={medias}
            onMediaUpdate={setMedias}
            isLoading={isLoading || isSubmitting}
          />
        )}

        {/* Navigation and Action Buttons */}
        <div className="flex justify-between items-center pt-6 border-t">
          {/* Navigation to employees list */}
          <div className="inline-flex items-center text-gray-600 hover:text-gray-900"></div>

          {/* Action Buttons */}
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
                    {employee ? 'Updating...' : 'Creating...'}
                  </>
              ) : employee ? (
                  'Update Employee'
              ) : (
                  'Create Employee'
              )}
            </button>
          </div>
        </div>
      </Form>
  );
}