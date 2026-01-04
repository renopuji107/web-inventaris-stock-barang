import React, { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import { Button } from "@/Components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetOverlay,
    SheetTrigger,
} from "@/Components/ui/sheet";
import ApplicationLogo from "@/Components/ApplicationLogo";
import {
    IconHome5,
    IconPeople,
    IconCirclePerson,
    IconGear,
    IconLogout,
    IconChevronDown,
    IconHamburger,
    IconToolbox,
    IconGraduate,
    IconBagHeart,
} from "@irsyadadl/paranoid";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import {
    CakeSlice,
    Combine,
    Croissant,
    FileText,
    Layers,
    Package,
    PackageMinus,
    PackagePlus,
    ShoppingBag,
    UserRoundSearchIcon,
    Users,
    Warehouse,
} from "lucide-react";

export default function Nav() {
    const { auth } = usePage().props;
    const { url } = usePage();

    // State to manage sheet visibility
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    // Determine if the link is active
    const isActiveLink = (link) =>
        url === link ? "bg-amber-800 text-white" : "text-gray-900";

    return (
        <header className="flex h-14 items-center gap-4 border-b bg-stone-200 px-4 lg:h-[60px] lg:px-6">
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                    <Button
                        appearance="outline"
                        size="icon"
                        className="md:hidden bg-stone-500 hover:bg-stone-600"
                        aria-label="Toggle navigation menu"
                        onClick={() => setIsSheetOpen(!isSheetOpen)}
                    >
                        <IconHamburger className="h-5 w-5" />
                    </Button>
                </SheetTrigger>
                <SheetOverlay />
                <SheetContent
                    side="left"
                    className="flex flex-col bg-stone-200 p-4 w-[300px] overflow-y-auto max-h-screen"
                >
                    <nav className="flex flex-col gap-2 text-lg font-medium">
                        <Link
                            href={route("dashboard")}
                            className={`flex items-center gap-2 text-lg font-semibold`}
                            onClick={() => setIsSheetOpen(false)} // Close sheet on link click
                        >
                            <ApplicationLogo />
                            {/* <span className="text-2xl font-extrabold tracking-tight text-amber-900 drop-shadow-lg font-poppins">
                                Baking Empire
                            </span> */}
                            <span className="hidden lg:inline">Dashboard</span>
                        </Link>
                        <Link
                            href={route("dashboard")}
                            className={`flex items-center gap-4 rounded-xl px-3 py-2 hover:text-gray-100 hover:bg-orange-300 ${isActiveLink(
                                "/dashboard"
                            )}`}
                            onClick={() => setIsSheetOpen(false)} // Close sheet on link click
                        >
                            <IconHome5 className="h-5 w-5" />
                            Dashboard
                        </Link>
                        <Link
                            href={route("warehouses.index")}
                            className={`flex items-center gap-4 rounded-xl px-3 py-2 hover:text-gray-100 hover:bg-orange-300 ${isActiveLink(
                                "/warehouses"
                            )}`}
                            onClick={() => setIsSheetOpen(false)} // Close sheet on link click
                        >
                            <Warehouse className="h-5 w-5" />
                            Warehouse
                        </Link>
                        <Link
                            href={route("categories.index")}
                            className={`flex items-center gap-4 rounded-xl px-3 py-2 hover:text-gray-100 hover:bg-orange-300 ${isActiveLink(
                                "/categories"
                            )}`}
                            onClick={() => setIsSheetOpen(false)} // Close sheet on link click
                        >
                            <Layers className="h-5 w-5" />
                            Category
                        </Link>
                        {auth.user && auth.user.role === "superadmin" && (
                            <Link
                                href={route("products.index")}
                                className={`flex items-center gap-4 rounded-xl px-3 py-2 hover:text-gray-100 hover:bg-orange-300 ${isActiveLink(
                                    "/products"
                                )}`}
                                onClick={() => setIsSheetOpen(false)} // Close sheet on link click
                            >
                                <Package className="h-5 w-5" />
                                Product
                            </Link>
                        )}
                        {/* {auth.user && auth.user.role === "superadmin" && (
                            <Link
                                href={route("clients.index")}
                                className={`flex items-center gap-4 rounded-xl px-3 py-2 hover:text-gray-100 hover:bg-orange-300 ${isActiveLink(
                                    "/clients"
                                )}`}
                                onClick={() => setIsSheetOpen(false)} // Close sheet on link click
                            >
                                <UserRoundSearchIcon className="h-5 w-5" />
                                Customer
                            </Link>
                        )} */}
                        {auth.user && auth.user.role === "superadmin" && (
                            <Link
                                href={route("stock-ins.index")}
                                className={`flex items-center gap-4 rounded-xl px-3 py-2 hover:text-gray-100 hover:bg-orange-300 ${isActiveLink(
                                    "/stock-ins"
                                )}`}
                                onClick={() => setIsSheetOpen(false)} // Close sheet on link click
                            >
                                <PackagePlus className="h-5 w-5" />
                                Stock In
                            </Link>
                        )}
                        <Link
                            href={route("stock-outs.index")}
                            className={`flex items-center gap-4 rounded-xl px-3 py-2 hover:text-gray-100 hover:bg-orange-300 ${isActiveLink(
                                "/stock-outs"
                            )}`}
                            onClick={() => setIsSheetOpen(false)} // Close sheet on link click
                        >
                            <PackageMinus className="h-5 w-5" />
                            Stock Out
                        </Link>
                        {/* <Link
                            href={route("returns.index")}
                            className={`flex items-center gap-4 rounded-xl px-3 py-2 hover:text-gray-100 hover:bg-orange-300 ${isActiveLink(
                                "/returns"
                            )}`}
                            onClick={() => setIsSheetOpen(false)} // Close sheet on link click
                        >
                            <Combine className="h-5 w-5" />
                            Return
                        </Link> */}
                        {auth.user && auth.user.role === "superadmin" && (
                            <Link
                                href={route("users.index")}
                                className={`flex items-center gap-4 rounded-xl px-3 py-2 hover:text-gray-100 hover:bg-orange-300 ${isActiveLink(
                                    "/users"
                                )}`}
                                onClick={() => setIsSheetOpen(false)} // Close sheet on link click
                            >
                                <Users className="h-5 w-5" />
                                Management User
                            </Link>
                        )}
                    </nav>
                </SheetContent>
            </Sheet>

            {/* User Menu or Login */}
            <div className="w-full flex-1"></div>
            {auth.user ? (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="secondary"
                            size="icon"
                            className="rounded-full"
                        >
                            <IconCirclePerson className="h-5 w-5" />
                            <span className="sr-only">Toggle user menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>
                            <div>{auth.user.name}</div>
                            <div className="text-muted-foreground text-sm">
                                {auth.user.email}
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                            <Link href={route("profile.edit")}>
                                <div className="flex items-center justify-between gap-2">
                                    <IconGear className="h-4 w-4" />
                                    <span>Settings</span>
                                </div>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href={route("logout")} method="post">
                                <IconLogout className="mr-2 h-4 w-4" />
                                Logout
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ) : (
                <DropdownMenu>
                    <DropdownMenuTrigger className="group" asChild>
                        <Button variant="secondary">
                            Login
                            <IconChevronDown className="size-4 ml-2 group-data-[state=open]:rotate-180 transition-transform duration-200" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem asChild>
                            <Link href={route("login")}>Login</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={route("register")}>Register</Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </header>
    );
}
