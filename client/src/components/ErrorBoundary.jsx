import React from "react";

export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error) {
        console.error("UI crashed:", error);
    }
    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center p-6">
                    <div className="max-w-lg w-full bg-white border rounded-2xl shadow-sm p-6">
                        <h1 className="text-xl font-semibold">Something went wrong</h1>
                        <p className="text-sm text-gray-600 mt-2">
                            Try refreshing the page. If it keeps happening, check the console for details.
                        </p>
                        <pre className="mt-4 text-xs bg-gray-50 border rounded-xl p-3 overflow-auto">
                            {String(this.state.error?.message || this.state.error)}
                        </pre>
                        <button
                            className="mt-4 px-4 py-2 rounded-xl bg-black text-white"
                            onClick={() => window.location.reload()}
                        >
                            Refresh
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}
