import { Link } from "react-router";

interface FooterProps {
    showQuickLinks?: boolean;
    additionalLinks?: Array<{ label: string; href: string; icon?: React.ReactNode }>;
    className?: string;
}

export default function Footer({
                                   showQuickLinks = true,
                                   additionalLinks = [],
                                   className = ""
                               }: FooterProps) {
    const defaultLinks = [
        { label: "Employees", href: "/employees", icon: "👥" },
        { label: "New Employee", href: "/employees/new", icon: "➕" },
        { label: "Timesheets", href: "/timesheets", icon: "📋" },
        { label: "Create New Timesheet", href: "/timesheets/new", icon: "➕" },

    ];

    const allLinks = [...defaultLinks, ...additionalLinks];

    return (
        <footer className={`mt-12 pt-8 border-t border-gray-200 ${className}`}>
            {/* Quick links section */}
            {showQuickLinks && allLinks.length > 0 && (
                <div className="mb-8">
                    <p className="text-sm text-gray-500 mb-4 text-center">Quick Navigation</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        {allLinks.map((link, index) => (
                            <Link
                                key={index}
                                to={link.href}
                                className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                {link.icon && <span className="mr-2">{link.icon}</span>}
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Copyright and info */}
            <div className="text-center text-sm text-gray-500">
                <p>Employee Management System © {new Date().getFullYear()}</p>
                <p className="mt-1">Built with React Router & SQLite by Joel Simo</p>
            </div>

            {/* Alternative simple links */}
            <div className="mt-4 text-center">
                <div className="flex justify-center space-x-6 text-sm">
                    <Link to="/employees" className="text-blue-600 hover:text-blue-800">
                        Employees
                    </Link>
                    <Link to="/employees/new" className="text-blue-600 hover:text-blue-800">
                        New Employee
                    </Link>
                    <Link to="/timesheets" className="text-blue-600 hover:text-blue-800">
                        Timesheets
                    </Link>
                </div>
            </div>
        </footer>
    );
}