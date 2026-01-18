interface CardProps {
    children: React.ReactNode;
    title?: string;
    subtitle?: string;
    icon?: React.ReactNode;
    iconColor?: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'gray';
    padding?: 'none' | 'sm' | 'md' | 'lg';
    className?: string;
    headerActions?: React.ReactNode;
}

const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
};

const iconColorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    purple: 'bg-purple-100 text-purple-600',
    gray: 'bg-gray-100 text-gray-600'
};

export default function Card({
                                 children,
                                 title,
                                 subtitle,
                                 icon,
                                 iconColor = 'blue',
                                 padding = 'md',
                                 className = '',
                                 headerActions
                             }: CardProps) {
    return (
        <div className={`bg-white rounded-xl shadow-sm ${paddingClasses[padding]} ${className}`}>
            {/* Header */}
            {(title || icon || headerActions) && (
                <div className={`flex items-center ${title || icon ? 'mb-6' : 'mb-4'}`}>
                    {icon && (
                        <div className={`p-3 rounded-lg ${iconColorClasses[iconColor]}`}>
                            {icon}
                        </div>
                    )}

                    <div className="flex-1">
                        {title && (
                            <h2 className={`text-xl font-semibold text-gray-900 ${icon ? 'ml-4' : ''}`}>
                                {title}
                            </h2>
                        )}
                        {subtitle && (
                            <p className={`text-gray-500 ${icon ? 'ml-4' : ''} mt-1`}>
                                {subtitle}
                            </p>
                        )}
                    </div>

                    {headerActions && (
                        <div className="ml-4">
                            {headerActions}
                        </div>
                    )}
                </div>
            )}

            {/* Content */}
            {children}
        </div>
    );
}