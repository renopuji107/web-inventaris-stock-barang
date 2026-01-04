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
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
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
    Plus,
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

export default function Index({ products, categories, ...props }) {
    const { data: stocks, meta, links } = props.stocks;
    const productSlug = products[0]?.slug;
    const { toast } = useToast();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const filters = props.filters || {};
    const [startDate, setStartDate] = useState(filters.start_date || "");
    const [endDate, setEndDate] = useState(filters.end_date || "");
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [currentStockIn, setcurrentStockIn] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [category, setcategory] = useState("");
    const {
        data,
        setData,
        post,
        put,
        delete: destroy,
        errors,
        processing,
    } = useForm({
        date: "",
        name: "",
        stocks: [
            {
                // date: "",
                product_id: "",
                category: "",
                purchase_price: "",
                quantity: "",
                expired_date: "",
                // name: "",
                description: "",
            },
        ],
    });

    const addNewStock = () => {
        setData("stocks", [
            ...data.stocks,
            {
                // date: "",
                product_id: "",
                category: "",
                purchase_price: "",
                quantity: "",
                expired_date: "",
                // name: "",
                description: "",
            },
        ]);
    };

    const openAddDialog = () => {
        setcurrentStockIn(null);
        setData({
            date: "",
            name: "",
            stocks: [
                {
                    // Ensure 'stocks' is initialized here
                    // date: "",
                    product_id: "",
                    category: "",
                    purchase_price: "",
                    quantity: "",
                    expired_date: "",
                    // name: "",
                    description: "",
                },
            ],
        });
        setIsAddDialogOpen(true);
    };

    const closeAddDialog = () => {
        setIsAddDialogOpen(false);
        setcurrentStockIn(null);
    };
    const removeStock = (index) => {
        if (data.stocks && data.stocks.length > index) {
            const updatedStocks = [...data.stocks];
            updatedStocks.splice(index, 1);
            setData("stocks", updatedStocks);
        }
    };

    const openEditDialog = (stock) => {
        setcurrentStockIn(stock);
        const formattedDate = new Date(stock?.date).toISOString().split("T")[0];
        const formattedExpiredDate = new Date(stock?.expired_date || "")
            .toISOString()
            .split("T")[0];
        setData({
            stocks: [
                {
                    date: formattedDate,
                    product_id: stock?.product?.id?.toString() || "",
                    quantity: stock?.quantity || "",
                    category: stock?.category || "",
                    purchase_price: stock?.purchase_price || "",
                    expired_date: formattedExpiredDate,
                    name: stock?.name || "",
                    description: stock?.description || "",
                },
            ],
            _method: "put",
        });

        setIsDialogOpen(true);
    };

    const closeDialog = () => {
        setIsDialogOpen(false);
        setcurrentStockIn(null);
    };

    const openDeleteDialog = (stock) => {
        setcurrentStockIn(stock);
        setIsDeleteDialogOpen(true);
    };

    const closeDeleteDialog = () => {
        setIsDeleteDialogOpen(false);
        setcurrentStockIn(null);
    };
    const handleSearch = (event) => {
        const value = event.target.value;
        setSearchTerm(value);
        fetchFilteredData(value, startDate, endDate);
    };
    const fetchFilteredData = (search = "", category = "", page = 1) => {
        router.get(
            route("stock-ins.index"),
            {
                search,
                category,
                start_date: startDate,
                end_date: endDate,
                page,
            },
            {
                preserveState: true,
                replace: true,
            }
        );
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        if (currentStockIn) {
            post(route("stock-ins.update", currentStockIn.id), {
                data: {
                    stock: data.stocks,
                },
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
        if (currentStockIn) {
            destroy(route("stock-ins.destroy", currentStockIn.id), {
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
        post(route("stock-ins.store"), {
            data: {
                stock_entries: data.stocks,
            },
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

    const handleInputChange = (index, e) => {
        const { name, value } = e.target || {}; // Periksa apakah e.target ada

        if (!name) return; // Cegah jika `name` tidak ada

        setData((prevData) => ({
            ...prevData,
            stocks: prevData.stocks.map((stock, idx) =>
                idx === index ? { ...stock, [name]: value } : stock
            ),
        }));
    };

    const onChange = (e) => {
        const { name, value } = e.target;

        setData((prevData) => ({
            ...prevData,
            stocks: [
                {
                    ...prevData.stocks[0],
                    [name]: value,
                },
            ],
        }));
    };
    const handleDateChange = () => {
        if (new Date(endDate) < new Date(startDate)) {
            toast({
                description: "End date cannot be earlier than start date.",
                className: "bg-red-500 text-white",
            });
            return;
        }
        fetchFilteredData(searchTerm, category, startDate, endDate);
    };
    const handleCategoryFilter = (value) => {
        setcategory(value);
        fetchFilteredData(searchTerm, value, startDate, endDate);
    };
    const handleReset = () => {
        setSearchTerm("");
        setcategory("");
        setStartDate("");
        setEndDate("");

        router.get(
            route("stock-ins.index"),
            {},
            {
                preserveState: false,
                replace: true,
            }
        );
    };

    function formatToIDR(amount) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0, // Menghilangkan desimal
            maximumFractionDigits: 0, // Menghilangkan desimal
        }).format(amount);
    }
    const onChangeRoot = (e) => {
        const { name, value } = e.target;
        setData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    return (
        <>
            <Head title="Stock In" />
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div className="ml-auto flex items-center gap-2">
                    <Button
                        onClick={openAddDialog}
                        className="h-10 gap-1 bg-amber-600 hover:bg-amber-700 text-white text-lg font-semibold rounded-lg shadow-lg shadow-amber-600"
                    >
                        <PlusCircle className="h-5 w-5" /> CREATE
                    </Button>
                </div>
                <Card x-chunk="dashboard-06-chunk-0" className="shadow-2xl">
                    <CardHeader>
                        <CardTitle>Stock In</CardTitle>
                        <CardDescription>List of all Stock In</CardDescription>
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
                                    value={category}
                                    onValueChange={handleCategoryFilter}
                                >
                                    <SelectTrigger className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700">
                                        <SelectValue placeholder="All Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>Category</SelectLabel>
                                            {categories.data.map((Category) => (
                                                <SelectItem
                                                    key={Category.id}
                                                    value={Category.id.toString()}
                                                >
                                                    {Category.name}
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
                                href={route("stock-ins.export", {
                                    search: searchTerm,
                                    category: category,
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
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>category</TableHead>
                                    {/* <TableHead>Price</TableHead> */}
                                    <TableHead>Expired Date</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stocks.length ? (
                                    stocks.map((stockIn, index) => (
                                        <TableRow key={index}>
                                            <TableCell>{index + 1}</TableCell>
                                            <TableCell>
                                                {stockIn.date}
                                            </TableCell>
                                            <TableCell>
                                                {stockIn.product.name}
                                            </TableCell>
                                            <TableCell>
                                                {stockIn.quantity}
                                            </TableCell>
                                            <TableCell>
                                                {stockIn.product.category.name}
                                            </TableCell>
                                            {/* <TableCell>
                                                {formatToIDR(
                                                    stockIn.purchase_price
                                                )}
                                            </TableCell> */}
                                            <TableCell>
                                                {stockIn.expired_date}
                                            </TableCell>
                                            <TableCell>
                                                {stockIn.description}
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
                                                                    stockIn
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
                                                                    stockIn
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
                            of <strong>{meta.total}</strong> Product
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
                        maxHeight: "85vh",
                        overflowY: "auto",
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>Create Stock In</DialogTitle>
                        <DialogDescription>Create the Stock.</DialogDescription>
                    </DialogHeader>
                    <Card x-chunk="dashboard-06-chunk-0" className="shadow-md">
                        <CardContent
                            style={{ maxHeight: "80vh", overflowY: "auto" }}
                        >
                            <form onSubmit={storeHandler}>
                                <div className="mb-2">
                                    <Label>Date</Label>
                                    <Input
                                        name="date"
                                        type="date"
                                        value={data.date}
                                        onChange={onChangeRoot}
                                    />
                                </div>
                                <div className="mb-2">
                                    <Label>Name</Label>
                                    <Input
                                        type="text"
                                        name="name"
                                        value={data.name}
                                        autoComplete="name"
                                        onChange={onChangeRoot}
                                    />
                                </div>

                                {data.stocks.map((stock, index) => (
                                    <div key={index}>
                                        {/* <div className="mb-2">
                                            <Label htmlFor={`date-${index}`}>
                                                Date
                                            </Label>
                                            <Input
                                                id={`date-${index}`}
                                                name="date"
                                                type="date"
                                                value={stock.date}
                                                onChange={(e) =>
                                                    handleInputChange(index, e)
                                                }
                                            />
                                        </div> */}

                                        <div className="mb-2">
                                            <Label>Product</Label>
                                            <Select
                                                name="product_id"
                                                value={data.product_id}
                                                onValueChange={(value) => {
                                                    const updatedStocks = [
                                                        ...data.stocks,
                                                    ];
                                                    updatedStocks[
                                                        index
                                                    ].product_id = value;
                                                    setData(
                                                        "stocks",
                                                        updatedStocks
                                                    );
                                                }}
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Select a Product" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectLabel>
                                                            Product
                                                        </SelectLabel>
                                                        {products.data.map(
                                                            (product) => (
                                                                <SelectItem
                                                                    key={
                                                                        product.id
                                                                    }
                                                                    value={product.id.toString()}
                                                                >
                                                                    {
                                                                        product.name
                                                                    }{" "}
                                                                    -{" "}
                                                                    {
                                                                        product
                                                                            .category
                                                                            ?.abbreviation
                                                                    }
                                                                </SelectItem>
                                                            )
                                                        )}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* <div className="mb-2">
                                            <Label>category</Label>
                                            <Select
                                                name="category"
                                                value={data.category}
                                                onValueChange={(value) => {
                                                    // Cari category berdasarkan ID yang dipilih
                                                    const selectedcategory =
                                                        categorys.find(
                                                            (category) =>
                                                                category.id.toString() ===
                                                                value
                                                        );
                                                    if (selectedcategory) {
                                                        const updatedStocks = [
                                                            ...data.stocks,
                                                        ];
                                                        updatedStocks[
                                                            index
                                                        ].category =
                                                            selectedcategory.name;
                                                        setData(
                                                            "stocks",
                                                            updatedStocks
                                                        );
                                                    }
                                                }}
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Select a category" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectLabel>
                                                            category
                                                        </SelectLabel>
                                                        {categorys.map((category) => (
                                                            <SelectItem
                                                                key={category.id}
                                                                value={category.id.toString()}
                                                            >
                                                                {category.name}{" "}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div> */}

                                        {/* <div className="mb-2">
                                            <Label>Harga </Label>
                                            <Input
                                                type="number"
                                                name="purchase_price"
                                                value={stock.purchase_price}
                                                autoComplete="purchase_price"
                                                onChange={(e) =>
                                                    handleInputChange(index, e)
                                                }
                                                min="0"
                                            />
                                        </div> */}

                                        <div className="mb-2">
                                            <Label>Quantity</Label>
                                            <Input
                                                type="number"
                                                name="quantity"
                                                value={stock.quantity}
                                                autoComplete="quantity"
                                                onChange={(e) =>
                                                    handleInputChange(index, e)
                                                }
                                                min="0"
                                            />
                                        </div>

                                        <div className="mb-2">
                                            <Label
                                                htmlFor={`expired_date-${index}`}
                                            >
                                                Expired Date
                                            </Label>
                                            <Input
                                                id={`expired_date-${index}`}
                                                name="expired_date"
                                                type="date"
                                                value={stock.expired_date}
                                                onChange={(e) =>
                                                    handleInputChange(index, e)
                                                }
                                            />
                                        </div>

                                        {/* <div className="mb-2">
                                            <Label>Name</Label>
                                            <Input
                                                type="text"
                                                name="name"
                                                value={stock.name}
                                                autoComplete="name"
                                                onChange={(e) =>
                                                    handleInputChange(index, e)
                                                }
                                            />
                                        </div> */}

                                        <div className="mb-2">
                                            <Label>Description</Label>
                                            <Textarea
                                                name="description"
                                                value={stock.description}
                                                autoComplete="description"
                                                onChange={(e) =>
                                                    handleInputChange(index, e)
                                                }
                                            />
                                        </div>
                                        <div className="mt-2">
                                            <Button
                                                type="button"
                                                className="bg-red-600 hover:bg-red-700"
                                                onClick={() =>
                                                    removeStock(index)
                                                }
                                            >
                                                <Trash2 className="w-5 h-5" />
                                                {/* Remove */}
                                            </Button>
                                        </div>
                                    </div>
                                ))}

                                <div className="mt-4 flex justify-end">
                                    <Button
                                        type="button"
                                        className="bg-orange-600 hover:bg-orange-700"
                                        onClick={addNewStock}
                                    >
                                        <Plus className="w-5 h-5" />
                                        {/* Add */}
                                    </Button>
                                </div>

                                <div className="mt-4">
                                    <Button
                                        type="submit"
                                        className="w-full bg-indigo-600 hover:bg-indigo-700"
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
                                    <Label>Date</Label>
                                    <Input
                                        type="date"
                                        name="date"
                                        // value={data.date}
                                        value={data.stocks[0]?.date || ""}
                                        onChange={onChange}
                                    />
                                    {errors.date && (
                                        <div className="text-red-600">
                                            {errors.date}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Product</Label>
                                    <Select
                                        name="product_id"
                                        // value={data.product_id}
                                        onValueChange={(value) => {
                                            const updatedStocks = [
                                                ...data.stocks,
                                            ];
                                            updatedStocks[0] = {
                                                ...updatedStocks[0],
                                                product_id: value,
                                            };
                                            setData("stocks", updatedStocks);
                                        }}
                                        defaultValue={
                                            data.stocks[0]?.product_id?.toString() ||
                                            ""
                                        }
                                        // defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a Product" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Product
                                                </SelectLabel>
                                                {products.data.map((product) => (
                                                    <SelectItem
                                                        key={product.id}
                                                        value={product.id.toString()}
                                                    >
                                                        {product.name} -{" "}
                                                        {
                                                            product.category
                                                                ?.abbreviation
                                                        }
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
                                    <Label>Quantity</Label>
                                    <Input
                                        type="number"
                                        name="quantity"
                                        value={data.stocks[0]?.quantity || ""}
                                        // value={data.quantity}
                                        autoComplete="quantity"
                                        onChange={onChange}
                                        min="0"
                                    />
                                    {errors.quantity && (
                                        <div className="text-red-600">
                                            {errors.quantity}
                                        </div>
                                    )}
                                </div>

                                {/* <div className="mb-2">
                                    <Label>category</Label>
                                    <Select
                                        name="category"
                                        value={
                                            categorys
                                                .find(
                                                    (category) =>
                                                        category.name ===
                                                        data.stocks[0]?.category
                                                )
                                                ?.id.toString() || ""
                                        }
                                        onValueChange={(value) => {
                                            const selectedcategory = categorys.find(
                                                (category) =>
                                                    category.id.toString() === value
                                            );
                                            if (selectedcategory) {
                                                const updatedStocks = [
                                                    ...data.stocks,
                                                ];
                                                updatedStocks[0] = {
                                                    ...updatedStocks[0],
                                                    category: selectedcategory.name, // Simpan nama category setelah memilih
                                                };
                                                setData(
                                                    "stocks",
                                                    updatedStocks
                                                );
                                            }
                                        }}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>category</SelectLabel>
                                                {categorys.map((category) => (
                                                    <SelectItem
                                                        key={category.id}
                                                        value={category.id.toString()}
                                                    >
                                                        {category.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.category && (
                                        <div className="text-red-600">
                                            {errors.category}
                                        </div>
                                    )}
                                </div> */}

                                {/* <div className="mb-2">
                                    <Label>Harga</Label>
                                    <Input
                                        type="number"
                                        name="purchase_price"
                                        // value={data.purchase_price}
                                        value={
                                            data.stocks[0]?.purchase_price || ""
                                        }
                                        autoComplete="purchase_price"
                                        onChange={onChange}
                                        min="0"
                                    />
                                    {errors.purchase_price && (
                                        <div className="text-red-600">
                                            {errors.purchase_price}
                                        </div>
                                    )}
                                </div> */}
                                <div className="mb-2">
                                    <Label>Expired Date</Label>
                                    <Input
                                        type="date"
                                        name="expired_date"
                                        // value={data.expired_date}
                                        value={
                                            data.stocks[0]?.expired_date || ""
                                        }
                                        onChange={onChange}
                                    />
                                    {errors.expired_date && (
                                        <div className="text-red-600">
                                            {errors.expired_date}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Name</Label>
                                    <Input
                                        type="text"
                                        name="name"
                                        // value={data.name}
                                        value={data.stocks[0]?.name || ""}
                                        onChange={onChange}
                                    />
                                    {errors.name && (
                                        <div className="text-red-600">
                                            {errors.name}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Description</Label>
                                    <Textarea
                                        type="text"
                                        name="description"
                                        // value={data.description}
                                        value={
                                            data.stocks[0]?.description || ""
                                        }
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
Index.layout = (page) => <AdminLayout children={page} />;
