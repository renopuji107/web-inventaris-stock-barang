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
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import {
    MoreHorizontal,
    PlusCircle,
    PenBox,
    Trash2,
    FolderUp,
    RefreshCcw,
    ListRestart,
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
import { Textarea } from "@/Components/ui/textarea";
import DateInput from "@/Components/DateInput";

export default function Return({ clients, units,products, ...props }) {
    const { data: returnProducts, meta, links } = props.returnProducts;
    const { toast } = useToast();
    const filters = props.filters || {};
    const [startDate, setStartDate] = useState(filters.start_date || "");
    const [endDate, setEndDate] = useState(filters.end_date || "");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [currentReturnProduct, setcurrentReturnProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [unit, setUnit] = useState("");
    const {
        data,
        setData,
        post,
        put,
        delete: destroy,
        errors,
        processing,
    } = useForm({
        product_id: "",
        client_id: "",
        quantity: "",
        reason: "",
        return_date: "",
        description: "",
    });

    const openAddDialog = () => {
        setcurrentReturnProduct(null);
        setData({
            product_id: "",
            client_id: "",
            quantity: "",
            reason: "",
            return_date: "",
            description: "",
        });
        setIsAddDialogOpen(true);
    };

    const closeAddDialog = () => {
        setIsAddDialogOpen(false);
        setcurrentReturnProduct(null);
    };
    const openEditDialog = (returnProduct) => {
        setcurrentReturnProduct(returnProduct);
        const formattedDate = new Date(returnProduct.return_date)
            .toISOString()
            .split("T")[0];
        setData({
            product_id: returnProduct.product
                ? returnProduct.product.id.toString()
                : "",
            client_id: returnProduct.client
                ? returnProduct.client.id.toString()
                : "",
            return_date: formattedDate,
            quantity: returnProduct.quantity,
            reason: returnProduct.reason,
            description: returnProduct.description,
            _method: "put",
        });
        setIsDialogOpen(true);
    };
    const closeDialog = () => {
        setIsDialogOpen(false);
        setcurrentReturnProduct(null);
    };

    const openDeleteDialog = (returnProduct) => {
        setcurrentReturnProduct(returnProduct);
        setIsDeleteDialogOpen(true);
    };

    const closeDeleteDialog = () => {
        setIsDeleteDialogOpen(false);
        setcurrentReturnProduct(null);
    };
    const handleSearch = (event) => {
        const value = event.target.value;
        setSearchTerm(value);
        fetchFilteredData(value, unit,startDate, endDate);
    };
    const fetchFilteredData = (search = "", unit = "",page = 1) => {
        router.get(
            route("returns.index"),
            { search, unit, start_date: startDate, end_date: endDate, page },
            {
                preserveState: true,
                replace: true,
            }
        );
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        if (currentReturnProduct) {
            post(route("returns.update", currentReturnProduct.id), {
                onSuccess: () => {
                    toast({
                        description: "Stock updated successfully",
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
        if (currentReturnProduct) {
            destroy(route("returns.destroy", currentReturnProduct.id), {
                onSuccess: () => {
                    toast({
                        description: "Stock deleted successfully",
                        className: "bg-orange-500 text-white",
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
        post(route("returns.store"), {
            data: data,
            onSuccess: () => {
                toast({
                    description: "Stock added successfully",
                    className: "bg-orange-500 text-white",
                });
                closeAddDialog();
            },
            onError: (errors) => {
                console.log("Errors:", errors);
            },
        });
    };

    const onChange = (e) => {
        setData(e.target.name, e.target.value);
    };
    const handleDateChange = () => {
        if (new Date(endDate) < new Date(startDate)) {
            toast({
                description: "End date cannot be earlier than start date.",
                className: "bg-red-500 text-white",
            });
            return;
        }
        fetchFilteredData(searchTerm, unit,startDate, endDate);
    };
    const handleUnitFilter = (value) => {
        setUnit(value);
        fetchFilteredData(searchTerm, value,startDate, endDate );
    };
    const handleReset = () => {
        setSearchTerm("");
        setUnit("");
        setStartDate("");
        setEndDate("");

        router.get(
            route("returns.index"),
            {},
            {
                preserveState: false,
                replace: true,
            }
        );
    };

    return (
        <>
            <Head title="Return" />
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
                        <CardTitle>Stock Return</CardTitle>
                        <CardDescription>List of all return</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col md:flex-row flex-wrap gap-4 mb-4">
                            <div className="w-full md:w-1/4">
                                <label
                                    htmlFor="search"
                                    className="block text-sm font-medium text-gray-700 mb-1"
                                >
                                    Search
                                </label>
                                <Input
                                    type="text"
                                    value={searchTerm}
                                    onChange={handleSearch}
                                    placeholder="Search..."
                                    className="px-3 py-1 w-full border border-gray-300 rounded-lg"
                                />
                            </div>
                            <DateInput
                                id="start-date"
                                value={startDate}
                                onChange={(value) => setStartDate(value)}
                                label="Start Date"
                            />
                            <DateInput
                                id="end-date"
                                value={endDate}
                                onChange={(value) => setEndDate(value)}
                                label="End Date"
                            />
                            <div className="flex flex-col md:flex-row gap-2 md:items-end">
                                <Button
                                    onClick={handleDateChange}
                                    className="bg-sky-600 hover:bg-sky-700 font-semibold rounded-lg py-2 px-4"
                                >
                                    Apply Filter
                                </Button>
                                <Button
                                    onClick={handleReset}
                                    className="bg-gray-500 hover:bg-gray-600 font-semibold rounded-lg"
                                >
                                    <RefreshCcw className="mr-2 h-4 w-4" />
                                    Reset
                                </Button>
                            </div>
                            <div className="w-1/2 flex items-center gap-2">
                                <Select
                                value={unit}
                                onValueChange={handleUnitFilter}
                                >
                                    <SelectTrigger className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700">
                                        <SelectValue placeholder="All Unit" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>Unit</SelectLabel>
                                            {units.map((unit) => (
                                                <SelectItem
                                                    key={unit.id}
                                                    value={unit.id.toString()}
                                                >
                                                    {unit.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <Button
                                    className="gap-1"
                                    variant="destructive"
                                    onClick={handleReset}
                                >
                                    <ListRestart className="h-5 w-5" />
                                </Button>
                            </div>
                            <a
                                href={route("returns.export", {
                                    search: setSearchTerm,
                                    unit: unit,
                                    start_date: startDate,
                                    end_date: endDate,
                                })}
                            >
                                <Button className="gap-1 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg shadow-md">
                                    <FolderUp className="h-5 w-5" /> EXPORT
                                </Button>
                            </a>
                        </div>
                        <Table>
                            <TableHeader className="bg-slate-200">
                                <TableRow>
                                    <TableHead>#</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Product Name</TableHead>
                                    <TableHead>Unit (Satuan)</TableHead>
                                    <TableHead>Customer Name</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>Reason</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {returnProducts.length ? (
                                    returnProducts.map(
                                        (returnProduct, index) => (
                                            <TableRow key={index}>
                                                <TableCell>
                                                    {index + 1}
                                                </TableCell>
                                                <TableCell>
                                                    {returnProduct.dateFormat}
                                                </TableCell>
                                                <TableCell>
                                                    {returnProduct.product.name}
                                                </TableCell>
                                                <TableCell>
                                                    {returnProduct.product.unit?.abbreviation}
                                                </TableCell>
                                                <TableCell>
                                                    {returnProduct.client.name}
                                                </TableCell>
                                                <TableCell>
                                                    {returnProduct.quantity}
                                                </TableCell>
                                                <TableCell>
                                                    {returnProduct.reason}
                                                </TableCell>
                                                <TableCell>
                                                    {returnProduct.description}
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
                                                                        returnProduct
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
                                                                        returnProduct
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
                                        )
                                    )
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan="5">
                                            Stock Not Found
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
                            of <strong>{meta.total}</strong> Stock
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
                <DialogContent
                    style={{
                        maxHeight: "90vh",
                        overflowY: "auto",
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>Create Return Product</DialogTitle>
                        <DialogDescription>
                            Create the Product.
                        </DialogDescription>
                    </DialogHeader>
                    <Card x-chunk="dashboard-06-chunk-0" className="shadow-md">
                        <CardContent
                            style={{ maxHeight: "85vh", overflowY: "auto" }}
                        >
                            <form onSubmit={storeHandler}>
                                <div className="mb-2">
                                    <Label>Product</Label>
                                    <Select
                                        name="product_id"
                                        value={data.product_id}
                                        onValueChange={(value) =>
                                            setData("product_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a Product" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Product
                                                </SelectLabel>
                                                {products.map((product) => (
                                                    <SelectItem
                                                        key={product.id}
                                                        value={product.id.toString()}
                                                    >
                                                        {product.name} - {product.unit?.abbreviation}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.product_id && (
                                        <div className="text-red-600">
                                            {errors.product_id}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Customer</Label>
                                    <Select
                                        name="client_id"
                                        value={data.client_id}
                                        onValueChange={(value) =>
                                            setData("client_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a Customer" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Customer
                                                </SelectLabel>
                                                {clients.map((client) => (
                                                    <SelectItem
                                                        key={client.id}
                                                        value={client.id.toString()}
                                                    >
                                                        {client.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.client_id && (
                                        <div className="text-red-600">
                                            {errors.client_id}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Date</Label>
                                    <Input
                                        type="date"
                                        name="return_date"
                                        value={data.return_date}
                                        autoComplete="return_date"
                                        onChange={onChange}
                                    />
                                    {errors.return_date && (
                                        <div className="text-red-600">
                                            {errors.return_date}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Quantity</Label>
                                    <Input
                                        type="number"
                                        name="quantity"
                                        value={data.quantity}
                                        min="0"
                                        autoComplete="quantity"
                                        onChange={onChange}
                                    />
                                    {errors.quantity && (
                                        <div className="text-red-600">
                                            {errors.quantity}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Reason</Label>
                                    <Textarea
                                        type="text"
                                        name="reason"
                                        value={data.reason}
                                        autoComplete="reason"
                                        onChange={onChange}
                                    />
                                    {errors.reason && (
                                        <div className="text-red-600">
                                            {errors.reason}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Description</Label>
                                    <Textarea
                                        type="text"
                                        name="description"
                                        value={data.description}
                                        autoComplete="description"
                                        onChange={onChange}
                                    />
                                    {errors.description && (
                                        <div className="text-red-600">
                                            {errors.description}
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
                <DialogContent
                    style={{
                        maxHeight: "90vh",
                        overflowY: "auto",
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>Edit Stock</DialogTitle>
                        <DialogDescription>
                            Update the details of the Stock.
                        </DialogDescription>
                    </DialogHeader>
                    <Card x-chunk="dashboard-06-chunk-0" className="shadow-md">
                        <CardContent
                            style={{ maxHeight: "85vh", overflowY: "auto" }}
                        >
                            <form
                                onSubmit={handleUpdate}
                                encType="multipart/form-data"
                            >
                                <div className="mb-2">
                                    <Label>Product</Label>
                                    <Select
                                        name="product_id"
                                        value={data.product_id}
                                        onValueChange={(value) =>
                                            setData("product_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a Product" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Product
                                                </SelectLabel>
                                                {products.map((product) => (
                                                    <SelectItem
                                                        key={product.id}
                                                        value={product.id.toString()}
                                                    >
                                                        {product.name} - {product.unit?.abbreviation}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.product_id && (
                                        <div className="text-red-600">
                                            {errors.product_id}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Customer</Label>
                                    <Select
                                        name="client_id"
                                        value={data.client_id}
                                        onValueChange={(value) =>
                                            setData("client_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a Customer" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Customer
                                                </SelectLabel>
                                                {clients.map((client) => (
                                                    <SelectItem
                                                        key={client.id}
                                                        value={client.id.toString()}
                                                    >
                                                        {client.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.client_id && (
                                        <div className="text-red-600">
                                            {errors.client_id}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Date</Label>
                                    <Input
                                        type="date"
                                        name="return_date"
                                        value={data.return_date}
                                        onChange={onChange}
                                    />
                                    {errors.return_date && (
                                        <div className="text-red-600">
                                            {errors.return_date}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Quantity</Label>
                                    <Input
                                        type="number"
                                        name="quantity"
                                        min="0"
                                        value={data.quantity}
                                        onChange={onChange}
                                    />
                                    {errors.quantity && (
                                        <div className="text-red-600">
                                            {errors.quantity}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Reason</Label>
                                    <Textarea
                                        type="text"
                                        name="reason"
                                        value={data.reason}
                                        onChange={onChange}
                                    />
                                    {errors.reason && (
                                        <div className="text-red-600">
                                            {errors.reason}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Description</Label>
                                    <Textarea
                                        type="text"
                                        name="description"
                                        value={data.description}
                                        onChange={onChange}
                                    />
                                    {errors.description && (
                                        <div className="text-red-600">
                                            {errors.description}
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
                            Are you sure you want to delete this Product ? This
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
Return.layout = (page) => <AdminLayout children={page} />;
