import { Link } from "react-router";

interface HeaderProps {
    title?: string;
    subtitle?: string;
    showBackButton?: boolean;
    backUrl?: string;
    actions?: React.ReactNode;
    breadcrumbItems?: Array<{ label: string; href?: string }>;
}

export default function Header({
                                   title,
                                   subtitle,
                                   showBackButton = false,
                                   backUrl = "/",
                                   actions,
                                   breadcrumbItems = []
                               }: HeaderProps) {
    return (
        <header className="mb-8">
            {/* Breadcrumb */}
            {breadcrumbItems.length > 0 && (
                <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-4s">
                    {breadcrumbItems.map((item, index) => (
                        <div key={index} className="flex items-center">
                            {item.href ? (
                                <Link to={item.href} className="hover:text-gray-700">
                                    {item.label}
                                </Link>
                            ) : (
                                <span className="text-gray-700 font-medium">{item.label}</span>
                            )}
                            {index < breadcrumbItems.length - 1 && (
                                <svg className="w-4 h-4 mx-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            )}
                        </div>
                    ))}
                </nav>
            )}

            {/* Main header */}
            <div className="flex justify-between items-start">
                <div>
                    {showBackButton && (
                        <Link
                            to={backUrl}
                            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back
                        </Link>
                    )}

                    {title && (
                        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
                    )}

                    {subtitle && (
                        <p className="mt-2 text-gray-600">{subtitle}</p>
                    )}
                </div>

                {/* Actions */}
                {actions && (
                    <div className="flex space-x-3">
                        {actions}
                    </div>
                )}
            </div>
        </header>
    );
}