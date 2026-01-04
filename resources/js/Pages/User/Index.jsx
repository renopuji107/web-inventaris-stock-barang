import { AdminLayout } from "@/Layouts/AdminLayout";
import React from "react";
import { Head, router, useForm } from "@inertiajs/react";
import { Button } from "@/Components/ui/button";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import { MoreHorizontal, PenBox, PlusCircle, Trash2 } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/ui/table";

import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/Components/ui/card";
import { Badge } from "@/Components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/Components/ui/pagination";
import { useState } from "react";
import {
    Description,
    Dialog,
    DialogPanel,
    DialogTitle,
} from "@headlessui/react";
import { useToast } from "@/Components/ui/use-toast";
import { Label } from "@/Components/ui/label";
import { Input } from "@/Components/ui/input";

export default function Index({ search, ...props }) {
    const { data: users, meta, links } = props.users;
    const { toast } = useToast();
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedRole, setSelectedRole] = useState("");
    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        router.get(
            route("users.index"),
            { search: e.target.value },
            { preserveState: true }
        );
    };
    const {
        data,
        setData,
        post,
        put,
        delete: destroy,
        errors,
        processing,
    } = useForm({
        name: "",
        email: "",
        role: "",
        password: "",
    });

    const roles = [
        { value: "admin", label: "Admin" },
        { value: "superadmin", label: "Superadmin" },
    ];
    const openCreateDialog = () => {
        setData({
            name: "",
            email: "",
            role: "",
            password: "",
        });
        setSelectedRole("");
        setIsCreateDialogOpen(true);
    };

    const closeCreateDialog = () => {
        setIsCreateDialogOpen(false);
    };
    const handleCreate = (e) => {
        e.preventDefault();
        post("/users", {
            onSuccess: () => {
                toast({
                    description: "User created successfully",
                    className: "bg-green-500 text-white",
                });
                closeCreateDialog();
            },
            onError: (errors) => {
                console.error("Errors:", errors);
            },
        });
    };

    const openEditDialog = (user) => {
        setCurrentUser(user);
        setData({
            name: user.name,
            email: user.email,
            role: user.role,
            password: "",
            _method: "put",
        });
        setSelectedRole(user.role);
        setIsEditDialogOpen(true);
    };
    const closeEditDialog = () => {
        setIsEditDialogOpen(false);
        setCurrentUser(null);
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        put(`/users/${currentUser.id}`, {
            onSuccess: () => {
                toast({
                    description: "User updated successfully",
                    className: "bg-green-500 text-white",
                });
                closeEditDialog();
            },
            onError: (errors) => {
                console.error("Errors:", errors);
            },
        });
    };
    const openDeleteDialog = (user) => {
        setCurrentUser(user);
        setIsDeleteDialogOpen(true);
    };

    const closeDeleteDialog = () => {
        setIsDeleteDialogOpen(false);
        setCurrentUser(null);
    };
    const handleDelete = () => {
        if (currentUser) {
            destroy(route("users.destroy", { id: currentUser.id }), {
                onSuccess: () => {
                    toast({
                        description: "User deleted successfully",
                        className: "bg-sky-500 text-white",
                    });
                    closeDeleteDialog();
                },
                onError: (errors) => {
                    console.log("Errors:", errors);
                },
            });
        }
    };
    return (
        <>
            <Head title="User" />
            <div className="min-h-screen rounded-md">
                <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                    <div className="ml-auto flex items-center gap-2">
                        <Button
                            onClick={openCreateDialog}
                            className="h-10 gap-1 bg-amber-800 hover:bg-amber-900 text-white text-lg font-semibold rounded-lg shadow-lg shadow-orange-700"
                        >
                            <PlusCircle className="h-5 w-5" /> TAMBAH
                        </Button>
                    </div>

                    <Card x-chunk="dashboard-06-chunk-0" className="shadow-2xl">
                        <CardHeader>
                            <CardTitle>User</CardTitle>
                            <CardDescription>Daftar Semua data User</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="w-full md:w-1/4 mb-4">
                                <Input
                                    type="text"
                                    value={searchQuery}
                                    onChange={handleSearchChange}
                                    placeholder="Search..."
                                    className="px-3 py-2 border rounded-md focus:outline-none focus:ring focus:border-blue-300"
                                />
                            </div>
                            <Table>
                                 <TableHeader className="bg-red-50">
                                    <TableRow>
                                        <TableHead>#</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead className="hidden md:table-cell">
                                            Created at
                                        </TableHead>
                                        <TableHead>
                                            <span className="sr-only">
                                                Actions
                                            </span>
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {users.map((user, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="font-medium">
                                                {index + 1}
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {user.name}
                                            </TableCell>

                                            <TableCell className="md:table-cell">
                                                {user.email}
                                            </TableCell>
                                            <TableCell className="md:table-cell">
                                                {user.roles}
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">
                                                {user.created_at}
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            aria-haspopup="true"
                                                            size="icon"
                                                            variant="ghost"
                                                        >
                                                            <MoreHorizontal className="h-4 w-4" />
                                                            <span className="sr-only">
                                                                Toggle menu
                                                            </span>
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>
                                                            Actions
                                                        </DropdownMenuLabel>
                                                        <DropdownMenuItem
                                                            onSelect={() =>
                                                                openEditDialog(
                                                                    user
                                                                )
                                                            }
                                                            as="button"
                                                        >
                                                            <div className="flex items-center justify-between gap-2 text-sky-500 hover:text-sky-600">
                                                                Edit
                                                                <PenBox className="h-4 w-4" />
                                                            </div>
                                                        </DropdownMenuItem>

                                                        <DropdownMenuItem
                                                            onSelect={() =>
                                                                openDeleteDialog(
                                                                    user
                                                                )
                                                            }
                                                            as="button"
                                                        >
                                                            <div className="flex items-center justify-between gap-2 text-red-500 hover:text-red-600">
                                                                {" "}
                                                                Delete
                                                                <div>
                                                                    <Trash2 className="h-4 w-4" />
                                                                </div>
                                                            </div>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                        <CardFooter>
                            <div className="text-xs text-muted-foreground">
                                Showing{" "}
                                <strong>
                                    {meta.from}-{meta.to}
                                </strong>{" "}
                                of <strong>{meta.total}</strong> User
                            </div>
                            <Pagination>
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            href={links.prev}
                                            disabled={!links.prev}
                                        />
                                    </PaginationItem>
                                    {/* Add pagination ellipsis if there are more pages */}
                                    {meta.current_page > 1 && (
                                        <PaginationItem>
                                            <PaginationLink href={links.first}>
                                                &laquo;
                                            </PaginationLink>
                                        </PaginationItem>
                                    )}
                                    {meta.current_page > 2 && (
                                        <PaginationItem>
                                            <PaginationEllipsis />
                                        </PaginationItem>
                                    )}
                                    {meta.current_page > 1 && (
                                        <PaginationItem>
                                            <PaginationLink href={links.prev}>
                                                {meta.current_page - 1}
                                            </PaginationLink>
                                        </PaginationItem>
                                    )}
                                    <PaginationItem>
                                        <PaginationLink href={links.self}>
                                            {meta.current_page}
                                        </PaginationLink>
                                    </PaginationItem>
                                    {meta.current_page < meta.last_page && (
                                        <PaginationItem>
                                            <PaginationLink href={links.next}>
                                                {meta.current_page + 1}
                                            </PaginationLink>
                                        </PaginationItem>
                                    )}
                                    {/* Add pagination ellipsis if there are more pages */}
                                    {meta.current_page < meta.last_page - 1 && (
                                        <PaginationItem>
                                            <PaginationEllipsis />
                                        </PaginationItem>
                                    )}
                                    {meta.current_page < meta.last_page && (
                                        <PaginationItem>
                                            <PaginationLink href={links.last}>
                                                &raquo;
                                            </PaginationLink>
                                        </PaginationItem>
                                    )}
                                    <PaginationItem>
                                        <PaginationNext
                                            href={links.next}
                                            disabled={!links.next}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        </CardFooter>
                    </Card>

                    <Dialog
                        open={isCreateDialogOpen}
                        onClose={() => setIsCreateDialogOpen(false)}
                        as="div"
                        className="relative z-10"
                    >
                        <div
                            className="fixed inset-0 bg-black/30"
                            aria-hidden="true"
                        />
                        <div className="fixed inset-0 flex items-center justify-center p-4 backdrop-blur-sm">
                            <DialogPanel
                                className="space-y-4 border bg-white p-12 rounded-lg shadow-lg"
                                style={{ maxWidth: "80vw", minWidth: "600px" }}
                            >
                                <DialogTitle>Create User</DialogTitle>
                                <Description>Fill this form</Description>
                                <form onSubmit={handleCreate}>
                                    <div className="space-y-4">
                                        <div>
                                            <Label htmlFor="name">Name</Label>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) =>
                                                    setData(
                                                        "name",
                                                        e.target.value
                                                    )
                                                }
                                                required
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="email">Email</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) =>
                                                    setData(
                                                        "email",
                                                        e.target.value
                                                    )
                                                }
                                                required
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="password">
                                                Password
                                            </Label>
                                            <Input
                                                id="password"
                                                type="password"
                                                value={data.password}
                                                onChange={(e) =>
                                                    setData(
                                                        "password",
                                                        e.target.value
                                                    )
                                                }
                                                required
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="role">Role</Label>
                                            <Select
                                                id="role"
                                                value={selectedRole}
                                                onValueChange={(value) => {
                                                    setData("role", value);
                                                    setSelectedRole(value);
                                                }}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select role" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        {roles.map((role) => (
                                                            <SelectItem
                                                                key={role.value}
                                                                value={
                                                                    role.value
                                                                }
                                                            >
                                                                {role.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <CardFooter className="mt-4 flex justify-end">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={closeCreateDialog}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            className="ml-2 bg-sky-500 hover:bg-sky-600"
                                            loading={processing}
                                        >
                                            Create
                                        </Button>
                                    </CardFooter>
                                </form>
                            </DialogPanel>
                        </div>
                    </Dialog>
                    <Dialog
                        open={isEditDialogOpen}
                        onClose={() => setIsEditDialogOpen(false)}
                        as="div"
                        className="relative z-10"
                    >
                        <div
                            className="fixed inset-0 bg-black/30"
                            aria-hidden="true"
                        />
                        <div className="fixed inset-0 flex items-center justify-center p-4 backdrop-blur-sm">
                            <DialogPanel
                                className="space-y-4 border bg-white p-12 rounded-lg shadow-lg"
                                style={{ maxWidth: "80vw", minWidth: "600px" }}
                            >
                                <DialogTitle>Edit User</DialogTitle>
                                <Description>
                                    Update User information.
                                </Description>
                                <form onSubmit={handleUpdate}>
                                    <div className="mb-4">
                                        <Label
                                            htmlFor="name"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Name
                                        </Label>
                                        <Input
                                            id="name"
                                            type="text"
                                            value={data.name}
                                            onChange={(e) =>
                                                setData("name", e.target.value)
                                            }
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                        />
                                        {errors.name && (
                                            <div className="text-red-500 text-sm">
                                                {errors.name}
                                            </div>
                                        )}
                                    </div>
                                    <div className="mb-4">
                                        <Label
                                            htmlFor="email"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Email
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) =>
                                                setData("email", e.target.value)
                                            }
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                        />
                                        {errors.email && (
                                            <div className="text-red-500 text-sm">
                                                {errors.email}
                                            </div>
                                        )}
                                    </div>
                                    <div className="mb-4">
                                        <Label
                                            htmlFor="role"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Role
                                        </Label>
                                        <Select
                                            value={selectedRole}
                                            onValueChange={(value) => {
                                                setSelectedRole(value);
                                                setData("role", value);
                                            }}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    {roles.map((role) => (
                                                        <SelectItem
                                                            key={role.value}
                                                            value={role.value}
                                                        >
                                                            {role.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                        {errors.role && (
                                            <div className="text-red-500 text-sm">
                                                {errors.role}
                                            </div>
                                        )}
                                    </div>
                                    <div className="mb-4">
                                        <Label
                                            htmlFor="password"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Password
                                        </Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={data.password}
                                            onChange={(e) =>
                                                setData(
                                                    "password",
                                                    e.target.value
                                                )
                                            }
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                        />
                                        {errors.password && (
                                            <div className="text-red-500 text-sm">
                                                {errors.password}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="bg-blue-500 hover:bg-blue-600 text-white"
                                        >
                                            Update
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={closeEditDialog}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </form>
                            </DialogPanel>
                        </div>
                    </Dialog>
                    <Dialog
                        open={isDeleteDialogOpen}
                        onClose={() => setIsDeleteDialogOpen(false)}
                        as="div"
                        className="relative z-10"
                    >
                        <div
                            className="fixed inset-0 bg-black/50"
                            aria-hidden="true"
                        />
                        <div className="fixed inset-0 flex items-center justify-center p-4 backdrop-blur-sm">
                            <DialogPanel className="max-w-lg space-y-4 border bg-white p-12 rounded-lg shadow-lg">
                                <DialogTitle as="h3" className="font-bold">
                                    Confirm Deletion
                                </DialogTitle>
                                <Description className="mt-2 mb-4 text-sm">
                                    re you sure you want to delete this data?
                                    This action cannot be undone.
                                </Description>
                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        className="bg-red-500 hover:bg-red-600"
                                        onClick={handleDelete}
                                    >
                                        Delete
                                    </Button>
                                    <Button
                                        type="button"
                                        className="bg-indigo-500 hover:bg-indigo-600"
                                        onClick={closeDeleteDialog}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </DialogPanel>
                        </div>
                    </Dialog>
                </div>
            </div>
        </>
    );
}

Index.layout = (page) => <AdminLayout children={page} />;
