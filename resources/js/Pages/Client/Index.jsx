import { Link, router, useForm } from "@inertiajs/react";
import React, { useState } from "react";
import { Head } from "@inertiajs/react";
import {
    Table,
    TableBody,
    TableHeader,
    TableRow,
    TableHead,
    TableCell,
} from "@/Components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/Components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import { Button } from "@/Components/ui/button";
import { Label } from "@/Components/ui/label";
import { Input } from "@/Components/ui/input";
import { IconDownload } from "@irsyadadl/paranoid";
import {
    MoreHorizontal,
    PlusCircle,
    PenBox,
    Trash2,
    FolderUp,
} from "lucide-react";
import { useToast } from "@/Components/ui/use-toast";
import { AdminLayout } from "@/Layouts/AdminLayout";
import {
    Card,
    CardTitle,
    CardHeader,
    CardDescription,
    CardContent,
    CardFooter,
} from "@/Components/ui/card";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/Components/ui/pagination";
import { Textarea } from "@/Components/ui/textarea"

export default function Index(props) {
    const { data: clients, meta, links } = props.clients;
    const { toast } = useToast();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [currentClient, setcurrentClient] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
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
        slug: "",
        address: "",
        phone_number: "",
    });

    const openAddDialog = () => {
        setcurrentClient(null);
        setData({
            name: "",
            slug: "",
            address: "",
            phone_number: "",
        });
        setIsAddDialogOpen(true);
    };

    const closeAddDialog = () => {
        setIsAddDialogOpen(false);
        setcurrentClient(null);
    };
    const openEditDialog = (clients) => {
        setcurrentClient(clients);
        setData({
            name: clients.name,
            slug: clients.slug,
            address: clients.address,
            phone_number: clients.phone_number,
            _method: "put",
        });
        setIsDialogOpen(true);
    };

    const closeDialog = () => {
        setIsDialogOpen(false);
        setcurrentClient(null);
    };

    const openDeleteDialog = (clients) => {
        setcurrentClient(clients);
        setIsDeleteDialogOpen(true);
    };

    const closeDeleteDialog = () => {
        setIsDeleteDialogOpen(false);
        setcurrentClient(null);
    };
    const handleSearch = (event) => {
        setSearchTerm(event.target.value);
        fetchFilteredData(event.target.value);
    };
    const fetchFilteredData = (search) => {
        router.get(
            route("clients.index"),
            { search },
            {
                preserveState: true,
                replace: true,
            }
        );
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        if (currentClient) {
            post(route("clients.update", currentClient.slug), {
                onSuccess: () => {
                    toast({
                        description: "Client updated successfully",
                        className: "bg-orange-500 text-white",
                    });
                    closeDialog();
                },
                onError: (errors) => {
                    console.log("Errors:", errors);
                },
            });
        }
    };

    const handleDelete = () => {
        if (currentClient) {
            destroy(route("clients.destroy", currentClient.slug), {
                onSuccess: () => {
                    toast({
                        description: "Clients deleted successfully",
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

    const storeHandler = (e) => {
        e.preventDefault();
        post(route("clients.store"), {
            data: data,
            onSuccess: () => {
                toast({
                    description: "Client added successfully",
                    className: "bg-orange-500 text-white",
                });
                closeAddDialog();
            },
            onError: (errors) => {
                console.log("Errors:", errors);
            },
        });
    };

    // const onChange = (e) => {
    //     setData(e.target.name, e.target.value);
    // };

    const onChange = (e) => {
        const { name, value } = e.target;

        // Perbarui data form untuk field yang sedang diubah
        setData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    return (
        <>
            <Head title="Customer" />
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div className="ml-auto flex items-center gap-2">
                    <Button
                        onClick={openAddDialog}
                        className="h-10 gap-1 bg-amber-800 hover:bg-amber-900 text-white text-lg font-semibold rounded-lg shadow-lg shadow-amber-700"
                    >
                        <PlusCircle className="h-5 w-5" /> CREATE
                    </Button>
                </div>
                <Card x-chunk="dashboard-06-chunk-0" className="shadow-2xl">
                    <CardHeader>
                        <CardTitle>Customer</CardTitle>
                        <CardDescription>List of all Customers</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex justify-between gap-2 mb-4">
                            <div className="w-1/4">
                                <Input
                                    type="text"
                                    value={searchTerm}
                                    onChange={handleSearch}
                                    placeholder="Search..."
                                    className="px-3 py-1 w-full border border-gray-300 rounded-lg"
                                />
                            </div>
                            <a href={route("clients.export")}>
                                <Button className="gap-1 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg shadow-md">
                                    <FolderUp className="h-5 w-5" /> EXPORT
                                </Button>
                            </a>
                        </div>
                        <Table>
                            <TableHeader className="bg-slate-200">
                                <TableRow>
                                    <TableHead>#</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Address</TableHead>
                                    <TableHead>Phone Number</TableHead>
                                    <TableHead>Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {clients.length ? (
                                    clients.map((client, index) => (
                                        <TableRow key={index}>
                                            <TableCell>{index + 1}</TableCell>
                                            <TableCell>{client.name}</TableCell>
                                            <TableCell>
                                                {client.address}
                                            </TableCell>
                                            <TableCell>
                                                {client.phone_number}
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
                                                                    client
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
                                                                    client
                                                                )
                                                            }
                                                            as="button"
                                                        >
                                                            <div className="flex items-center justify-between gap-2 text-red-500 hover:text-red-600">
                                                                Delete
                                                                <Trash2 className="h-4 w-4" />
                                                            </div>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan="5">
                                            Client Not Found
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                    <CardFooter>
                        <div className="text-xs text-muted-foreground">
                            Showing{" "}
                            <strong>
                                {meta.from}-{meta.to}
                            </strong>{" "}
                            of <strong>{meta.total}</strong> Client
                        </div>
                        <Pagination>
                            <PaginationContent>
                                <PaginationItem>
                                    <PaginationPrevious
                                        href={links.prev}
                                        disabled={!links.prev}
                                    />
                                </PaginationItem>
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
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                    <Button style={{ display: "none" }}>Open Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Create Customer</DialogTitle>
                        <DialogDescription>
                            Create the Customer.
                        </DialogDescription>
                    </DialogHeader>
                    <Card x-chunk="dashboard-06-chunk-0" className="shadow-md">
                        <CardContent>
                            <form onSubmit={storeHandler}>
                                <div className="mb-2">
                                    <Label>Customer Name</Label>
                                    <Input
                                        type="name"
                                        name="name"
                                        value={data.name}
                                        autoComplete="name"
                                        autoFocus
                                        onChange={onChange}
                                    />
                                    {errors.name && (
                                        <div className="text-red-600">
                                            {errors.name}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Address</Label>
                                    <Textarea
                                        type="address"
                                        name="address"
                                        value={data.address}
                                        autoComplete="address"
                                        onChange={onChange}
                                    />
                                    {errors.address && (
                                        <div className="text-red-600">
                                            {errors.address}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Phone Number</Label>
                                    <Input
                                        type="number"
                                        name="phone_number"
                                        value={data.phone_number}
                                        autoComplete="phone_number"
                                        onChange={onChange}
                                    />
                                    {errors.phone_number && (
                                        <div className="text-red-600">
                                            {errors.phone_number}
                                        </div>
                                    )}
                                </div>
                                <div className="mt-4">
                                    <Button
                                        type="submit"
                                        className="bg-indigo-600 hover:bg-indigo-700"
                                    >
                                        Save
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </DialogContent>
            </Dialog>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                    <Button style={{ display: "none" }}>Open Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Customer</DialogTitle>
                        <DialogDescription>
                            Update the details of the Customer.
                        </DialogDescription>
                    </DialogHeader>
                    <Card x-chunk="dashboard-06-chunk-0" className="shadow-md">
                        <CardContent>
                            <form
                                onSubmit={handleUpdate}
                                encType="multipart/form-data"
                            >
                                <div className="mb-2">
                                    <Label>Customer Name</Label>
                                    <Input
                                        type="text"
                                        name="name"
                                        value={data.name}
                                        autoComplete="name"
                                        autoFocus
                                        onChange={onChange}
                                    />
                                    {errors.name && (
                                        <div className="text-red-600">
                                            {errors.name}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Address</Label>
                                    <Textarea
                                        type="text"
                                        name="address"
                                        value={data.address}
                                        autoComplete="address"
                                        onChange={onChange}
                                    />
                                    {errors.address && (
                                        <div className="text-red-600">
                                            {errors.address}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Phone Number</Label>
                                    <Input
                                        type="number"
                                        name="phone_number"
                                        value={data.phone_number}
                                        onChange={onChange}
                                    />
                                    {errors.phone_number && (
                                        <div className="text-red-600">
                                            {errors.phone_number}
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        type="submit"
                                        className="btn bg-blue-500 hover:bg-blue-600"
                                    >
                                        Update
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={closeDialog}
                                        className="btn btn-secondary"
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </DialogContent>
            </Dialog>

            <Dialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
            >
                <DialogTrigger asChild>
                    <Button style={{ display: "none" }}>
                        Open Delete Dialog
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Deletion</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this Client ? This
                            action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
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
                            className="bg-blue-500 hover:bg-blue-600"
                            onClick={closeDeleteDialog}
                        >
                            Cancel
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
Index.layout = (page) => <AdminLayout children={page} />;
