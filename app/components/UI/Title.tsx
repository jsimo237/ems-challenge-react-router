interface PageTitleProps {
    title: string;
    subtitle?: string;
    tags?: Array<{ label: string; color?: 'green' | 'red' | 'blue' | 'gray' | 'yellow' }>;
    actions?: React.ReactNode;
}

const tagColorClasses = {
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    blue: 'bg-blue-100 text-blue-800',
    gray: 'bg-gray-100 text-gray-800',
    yellow: 'bg-yellow-100 text-yellow-800'
};

export default function PageTitle({ title, subtitle, tags = [], actions }: PageTitleProps) {
    return (
        <div className="flex justify-between items-start mb-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">{title}</h1>

                {subtitle && (
                    <p className="mt-2 text-gray-600">{subtitle}</p>
                )}

                {tags.length > 0 && (
                    <div className="flex items-center space-x-2 mt-2">
                        {tags.map((tag, index) => (
                            <span
                                key={index}
                                className={`px-3 py-1 rounded-full text-sm font-medium ${tagColorClasses[tag.color || 'gray']}`}
                            >
                {tag.label}
              </span>
                        ))}
                    </div>
                )}
            </div>

            {actions && (
                <div className="flex space-x-3">
                    {actions}
                </div>
            )}
        </div>
    );
}