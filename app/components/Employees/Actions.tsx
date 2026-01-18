import { useState } from 'react';
import { Link } from "react-router";
import type { EmployeeModel } from '../../types/employee';

// availables actions
export type ActionType = 'view' | 'edit' | 'delete' | 'timesheet';

interface ActionsProps {
    employee: EmployeeModel;
    onDelete?: () => void;
    onView?: () => void;
    onEdit?: () => void;
    onTimesheet?: () => void;
    onDocuments?: () => void;
    onHistory?: () => void;
    // Actions to display (default: view, edit, delete)
    visibleActions?: ActionType[];
    // Mode compact for tables (true) or detailed for card (false)
    compact?: boolean;
    // Custom labels for actions
    labels?: Partial<Record<ActionType, string>>;
    
    className?: string;
}

export default function EmployeeActions({
                                            employee,
                                            onDelete,
                                            onView,
                                            onEdit,
                                            onTimesheet,
                                            onDocuments,
                                            onHistory,
                                            visibleActions = ['view', 'edit', 'delete'],
                                            compact = false,
                                            labels = {},
                                            className = ''
                                        }: ActionsProps) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);


    const defaultLabels: Record<ActionType, string> = {
        view: 'View',
        edit: 'Edit',
        delete: 'Delete',
        timesheet: 'Timesheet',
    };


    const actionLabels = { ...defaultLabels, ...labels };



    // Classes CSS par action
    const actionClasses: Record<ActionType, string> = {
        view: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
        edit: 'bg-green-50 text-green-700 hover:bg-green-100',
        delete: 'bg-red-50 text-red-700 hover:bg-red-100',
        timesheet: 'bg-purple-50 text-purple-700 hover:bg-purple-100',
        documents: 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100',
        history: 'bg-gray-50 text-gray-700 hover:bg-gray-100'
    };

    async function handleDelete() {
        setIsDeleting(true);
        try {
            const response = await fetch(`/api/employees/${employee.id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                if (onDelete) {
                    onDelete();
                }
                setShowDeleteModal(false);
            } else {
                const data = await response.json();
                alert(data.error || 'Error deleting employee');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error deleting employee');
        } finally {
            setIsDeleting(false);
        }
    }

    function handleView() {
        if (onView) {
            onView();
        }
    }

    function handleEdit() {
        if (onEdit) {
            onEdit();
        }
    }

    function handleTimesheet() {
        if (onTimesheet) {
            onTimesheet();
        }
    }

    function handleDocuments() {
        if (onDocuments) {
            onDocuments();
        }
    }

    function handleHistory() {
        if (onHistory) {
            onHistory();
        }
    }

    // Gestionnaires d'actions
    const actionHandlers: Record<ActionType, () => void> = {
        view: handleView,
        edit: handleEdit,
        delete: () => setShowDeleteModal(true),
        timesheet: handleTimesheet,
    };

    // Rendu des actions en mode compact (pour les tables)
    if (compact) {
        return (
            <>
                <div className="flex space-x-2">
                    {visibleActions.includes('view') && (
                        <Link
                            to={`/employees/${employee.id}`}
                            className="inline-flex items-center px-2 py-1 text-sm text-blue-600 hover:text-blue-900"
                            onClick={handleView}
                        >
                            {actionLabels.view}
                        </Link>
                    )}

                    {visibleActions.includes('edit') && (
                        <Link
                            to={`/employees/${employee.id}/edit`}
                            className="inline-flex items-center px-2 py-1 text-sm text-green-600 hover:text-green-900"
                            onClick={handleEdit}
                        >
                            {actionLabels.edit}
                        </Link>
                    )}

                    {visibleActions.includes('delete') && (
                        <button
                            onClick={() => setShowDeleteModal(true)}
                            className="inline-flex items-center px-2 py-1 text-sm text-red-600 hover:text-red-900"
                        >
                            {actionLabels.delete}
                        </button>
                    )}

                    {visibleActions.includes('timesheet') && (
                        <Link
                            to={`/timesheets?employee=${employee.id}`}
                            className="inline-flex items-center px-2 py-1 text-sm text-purple-600 hover:text-purple-900"
                            onClick={handleTimesheet}
                        >
                            {actionLabels.timesheet}
                        </Link>
                    )}

                </div>

                {/* Modal de suppression */}
                {showDeleteModal && (
                    <DeleteModal
                        employee={employee}
                        isDeleting={isDeleting}
                        onCancel={() => setShowDeleteModal(false)}
                        onConfirm={handleDelete}
                    />
                )}
            </>
        );
    }

    // Rendu des actions en mode détaillé (pour les cartes)
    return (
        <>
            <div className={`flex space-x-2 ${className}`}>
                {visibleActions.includes('view') && (
                    <Link
                        to={`/employees/${employee.id}`}
                        className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg transition-colors ${actionClasses.view}`}
                        onClick={handleView}
                    >
                        <span className="text-sm">{actionLabels.view}</span>
                    </Link>
                )}

                {visibleActions.includes('edit') && (
                    <Link
                        to={`/employees/${employee.id}/edit`}
                        className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg transition-colors ${actionClasses.edit}`}
                        onClick={handleEdit}
                    >
                        <span className="text-sm">{actionLabels.edit}</span>
                    </Link>
                )}

                {visibleActions.includes('delete') && (
                    <button
                        onClick={() => setShowDeleteModal(true)}
                        className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg transition-colors ${actionClasses.delete}`}
                    >
                        <span className="text-sm">{actionLabels.delete}</span>
                    </button>
                )}

                {visibleActions.includes('timesheet') && (
                    <Link
                        to={`/timesheets?employee=${employee.id}`}
                        className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg transition-colors ${actionClasses.timesheet}`}
                        onClick={handleTimesheet}
                    >
                        <span className="text-sm">{actionLabels.timesheet}</span>
                    </Link>
                )}

                {visibleActions.includes('documents') && (
                    <button
                        onClick={handleDocuments}
                        className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg transition-colors ${actionClasses.documents}`}
                    >
                        <span className="text-sm">{actionLabels.documents}</span>
                    </button>
                )}

                {visibleActions.includes('history') && (
                    <button
                        onClick={handleHistory}
                        className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg transition-colors ${actionClasses.history}`}
                    >
                        <span className="text-sm">{actionLabels.history}</span>
                    </button>
                )}
            </div>

            {showDeleteModal && (
                <DeleteModal
                    employee={employee}
                    isDeleting={isDeleting}
                    onCancel={() => setShowDeleteModal(false)}
                    onConfirm={handleDelete}
                />
            )}
        </>
    );
}

// Delete Modal Component
function DeleteModal({
                         employee,
                         isDeleting,
                         onCancel,
                         onConfirm
                     }: {
    employee: EmployeeModel;
    isDeleting: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    return (
        <div className="fixed inset-0 bg-gray-900/20 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
                <div className="p-6">
                    <div className="flex items-center mb-4">
                        <div className="flex-shrink-0 bg-red-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.346 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                        </div>
                        <div className="ml-4">
                            <h3 className="text-lg font-medium text-gray-900">
                                Confirm Delete
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                                This action cannot be undone
                            </p>
                        </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg mb-6">
                        <p className="text-gray-700">
                            Are you sure you want to delete{' '}
                            <span className="font-semibold">
                {employee.full_name}
              </span>
                            ?
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                            Email: {employee.email} • Job title: {employee.job_title}
                        </p>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <button
                            onClick={onCancel}
                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                            disabled={isDeleting}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onConfirm}
                            disabled={isDeleting}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                        >
                            {isDeleting ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Deleting...
                                </>
                            ) : (
                                'Confirm Delete'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}