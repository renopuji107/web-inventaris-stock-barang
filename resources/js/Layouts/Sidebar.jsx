import React from "react";
import { Link, usePage } from "@inertiajs/react";
import { IconHome5, IconToolbox, IconBagHeart } from "@irsyadadl/paranoid";
import ApplicationLogo from "@/Components/ApplicationLogo";
import {
    Boxes,
    Combine,
    Layers,
    Package,
    PackageMinus,
    PackagePlus,
    UserRoundPen,
    Users,
    Warehouse,
} from "lucide-react";

export default function Sidebar() {
    const { url } = usePage();
    const { auth } = usePage().props;
    const isActiveLink = (link) => {
        return url.startsWith(link) ? "bg-amber-800 text-white" : "";
    };
    return (
        <nav className="hidden border-r bg-stone-200 md:block w-64 ">
            {" "}
            {/* Menambahkan kelas w-64 */}
            <div className="flex h-full max-h-screen flex-col gap-2 ">
                <div className="flex h-14 items-center px-4 lg:h-[60px] lg:px-6">
                    <Link
                        href="/dashboard"
                        className="flex items-center gap-2 text-white font-semibold"
                    >
                        {/* <span className="text-2xl font-extrabold tracking-tight text-amber-900 drop-shadow-lg font-poppins">
                            Baking Empire
                        </span> */}
                        <ApplicationLogo />
                    </Link>
                </div>

                {/* Navigation Links */}
                <div className="flex-1">
                    <nav className="grid items-start px-2 m text-sm font-medium lg:px-4">
                        <div>
                            <Link
                                href={route("dashboard")}
                                className={`flex items-center gap-3 mb-1 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-100 hover:bg-amber-900 ${isActiveLink(
                                    "/dashboard"
                                )}`}
                            >
                                <IconHome5 className="h-5 w-5" />
                                <span className="font-semibold">Dashboard</span>
                            </Link>
                        </div>
                        
                            <div>
                                <Link
                                    href="/units"
                                    className={`flex items-center gap-3 mb-1 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-100 hover:bg-amber-900 ${isActiveLink(
                                        "/units"
                                    )}`}
                                >
                                    <Boxes className="h-5 w-5" />
                                    <span className="font-semibold">Satuan</span>
                                </Link>
                            </div>
                       
                        <div>
                            <Link
                                href="/warehouses"
                                className={`flex items-center gap-3 mb-1 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-100 hover:bg-amber-900 ${isActiveLink(
                                    "/warehouses"
                                )}`}
                            >
                                <Warehouse className="h-5 w-5" />
                                <span className="font-semibold">Gudang</span>
                            </Link>
                        </div>
                        <div>
                            <Link
                                href="/categories"
                                className={`flex items-center gap-3 mb-1 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-100 hover:bg-amber-900 ${isActiveLink(
                                    "/categories"
                                )}`}
                            >
                                <Layers className="h-5 w-5" />
                                <span className="font-semibold">Kategori</span>
                            </Link>
                        </div>
                        {/* {auth.user.role === "superadmin" && ( */}
                            <div>
                                <Link
                                    href="/products"
                                    className={`flex items-center gap-3 mb-1 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-100 hover:bg-amber-900 ${isActiveLink(
                                        "/products"
                                    )}`}
                                >
                                    <Package className="h-5 w-5" />
                                    <span className="font-semibold">
                                        Produk
                                    </span>
                                </Link>
                            </div>
                        {/* )} */}
                        {/* {auth.user.role === "superadmin" && (
                            <div>
                                <Link
                                    href="/clients"
                                    className={`flex items-center gap-3 mb-1 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-100 hover:bg-amber-900 ${isActiveLink(
                                        "/clients"
                                    )}`}
                                >
                                    <Users className="h-5 w-5" />
                                    <span className="font-semibold">
                                        Customer
                                    </span>
                                </Link>
                            </div>
                        )} */}
                      
                            <div>
                                <Link
                                    href="/stock-ins"
                                    className={`flex items-center gap-3 mb-1 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-100 hover:bg-amber-900 ${isActiveLink(
                                        "/stock-ins"
                                    )}`}
                                >
                                    <PackagePlus className="h-5 w-5" />
                                    <span className="font-semibold">
                                        Stok Masuk
                                    </span>
                                </Link>
                            </div>
                      
                        <div>
                            <Link
                                href="/stock-outs"
                                className={`flex items-center gap-3 mb-1 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-100 hover:bg-amber-900 ${isActiveLink(
                                    "/stock-outs"
                                )}`}
                            >
                                <PackageMinus className="h-5 w-5" />
                                <span className="font-semibold">Stok Keluar</span>
                            </Link>
                        </div>
                        {/* <div>
                            <Link
                                href="/returns"
                                className={`flex items-center gap-3 mb-1 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-100 hover:bg-amber-900 ${isActiveLink(
                                    "/returns"
                                )}`}
                            >
                                <Combine className="h-5 w-5" />
                                <span className="font-semibold">Return</span>
                            </Link>
                        </div> */}
                        {auth.user.role === "superadmin" && (
                            <Link
                                href={route("users.index")}
                                className={`flex items-center gap-3 mb-1 rounded-lg px-3 py-2 text-gray-900 transition-all hover:text-gray-100 hover:bg-amber-900 ${isActiveLink(
                                    "/users"
                                )}`}
                            >
                                <UserRoundPen className="h-5 w-5" />
                                <span className="font-semibold">
                                    Management User
                                </span>
                            </Link>
                        )}
                    </nav>
                </div>
            </div>
        </nav>
    );
}
