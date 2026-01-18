import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
    children: any;
    headerProps?: React.ComponentProps<typeof Header>;
    footerProps?: React.ComponentProps<typeof Footer>;
    className?: string;
    showHeader?: boolean;
    showFooter?: boolean;
}

export default function Layout({
                                   children,
                                   headerProps,
                                   footerProps,
                                   className = '',
                                   showHeader = true,
                                   showFooter = true
                               }: LayoutProps) {
    return (
        <div className="min-h-screen bg-gray-50">
            <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${className}`}>
                {showHeader && <Header {...headerProps} />}

                <main>
                    {children}
                </main>

                {showFooter && <Footer {...footerProps} />}
            </div>
        </div>
    );
}