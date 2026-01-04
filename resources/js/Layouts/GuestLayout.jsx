// GuestLayout.jsx
import ApplicationLogo from "@/Components/ApplicationLogo";
import { Link } from "@inertiajs/react";

export default function Guest({ children }) {
    return (
        <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-b from-stone-100 to-stone-200 px-4">
            {/* Logo */}
            <div className="flex justify-center mb-6">
                <Link href="/" className="flex items-center gap-2">
                    <ApplicationLogo className="w-16 h-16 drop-shadow-md" />
                </Link>
            </div>

            {/* Card */}
            <div className="w-full sm:max-w-md bg-white/90 backdrop-blur-sm shadow-lg rounded-2xl px-8 py-6">
                {children}
            </div>
        </div>
    );
}
