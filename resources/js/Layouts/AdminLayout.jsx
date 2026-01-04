import Nav from "@/Components/Nav";
import Sidebar from "./Sidebar";
import { useState, useEffect } from "react";
import { Button } from "@/Components/ui/button";
import { IconCircleArrowUp } from "@irsyadadl/paranoid";
import { Toaster } from "@/Components/ui/toaster";


export function AdminLayout({ children }) {
    const [showScroll, setShowScroll] = useState(false);

    const checkScrollTop = () => {
        setShowScroll(window.pageYOffset > 400);
    };

    const scrollTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    useEffect(() => {
        window.addEventListener("scroll", checkScrollTop);
        return () => {
            window.removeEventListener("scroll", checkScrollTop);
        };
    }, []);

    return (
        <div className="flex min-h-screen bg-stone-100">
            <Sidebar />
            <div className="flex-1 flex flex-col bg-stone-100">
                <Nav />
                <main className="flex-1 p-4 overflow-auto">{children}</main>
                <Toaster/>
                {showScroll && (
                    <Button
                        className="fixed bottom-4 right-4 bg-amber-700 hover:bg-amber-800 text-white font-bold py-6 px-3 rounded-lg shadow-lg transition-transform transform hover:scale-105"
                        onClick={scrollTop}
                    >
                        <IconCircleArrowUp size={24} />
                    </Button>
                )}
            </div>
        </div>
    );
}
