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
import { Badge } from "@/Components/ui/badge";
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
import {
    MoreHorizontal,
    PlusCircle,
    PenBox,
    Trash2,
    UsersIcon,
    Import,
    FolderUp,
    ImageOff,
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
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/Components/ui/pagination";

export default function Product({ warehouse, ...props }) {
    // const { products = [] } = warehouse || {};
    const { data: products, meta, links } = props.products;
    const { data: warehouses } = props.warehouses;
    const { data: categories } = props.categories;
    const { data: units } = props.units;
    const [currentProduct, setcurrentProduct] = useState(null);
    const [currentWarehouse, setcurrentWarehouse] = useState(warehouse);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    const { toast } = useToast();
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
        image: "",
        warehouse_id: "",
        category_id: "",
        unit_id: "",
        normal_price: "",
        discount: "",
        selling_price: "",
        total_quantity: "",
    });

    // Fungsi untuk menghitung total stock_in
    const calculateStockIn = (stockIn) => {
        return stockIn.reduce(
            (total, stock) => total + (stock.quantity || 0),
            0
        );
    };

    // Fungsi untuk menghitung total stock_out
    const calculateStockOut = (stockOut) => {
        return stockOut.reduce(
            (total, stock) => total + (stock.quantity_out || 0),
            0
        );
    };

    const openAddDialog = () => {
        setcurrentProduct(null);
        setData({
            name: "",
            slug: "",
            image: "",
            // warehouse_id: "",
            category_id: "",
            unit_id: "",
            normal_price: "",
            discount: "",
            selling_price: "",
            total_quantity: "",
        });
        setIsAddDialogOpen(true);
    };
    const closeAddDialog = () => {
        setIsAddDialogOpen(false);
        setcurrentProduct(null);
    };
    const openEditDialog = (product) => {
        setcurrentProduct(product);
        setData({
            name: product.name,
            slug: product.slug,
            image: product.image,
            category_id: product.category ? product.category.id.toString() : "",
            warehouse_id: product.warehouse
                ? product.warehouse.id.toString()
                : "",
            unit_id: product.unit ? product.unit.id.toString() : "",
            normal_price: product.normal_price,
            discount: product.discount,
            selling_price: product.selling_price,
            total_quantity: product.total_quantity,
            _method: "put",
        });
        setIsDialogOpen(true);
    };
    const closeDialog = () => {
        setIsDialogOpen(false);
        setcurrentProduct(null);
    };
    const openDeleteDialog = (product) => {
        setcurrentProduct(product);
        setIsDeleteDialogOpen(true);
    };

    const closeDeleteDialog = () => {
        setIsDeleteDialogOpen(false);
        setcurrentProduct(null);
    };
    const storeHandler = (e) => {
        e.preventDefault();
        post(route("warehouse.addProduct", { warehouse }), {
            data: data,
            onSuccess: () => {
                toast({
                    description: "Product added successfully",
                    className: "bg-amber-800 text-white",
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
    const handleUpdate = (e) => {
        e.preventDefault();
        if (currentProduct) {
            post(
                route("warehouse.updateProduct", {
                    warehouse: currentWarehouse.slug,
                    product: currentProduct.slug,
                }),
                {
                    data: data,
                    onSuccess: () => {
                        toast({
                            description: "Product updated successfully",
                            className: "bg-amber-800 text-white",
                        });
                        closeDialog();
                    },
                    onError: (errors) => {
                        console.log("Errors:", errors);
                    },
                }
            );
        }
    };
    const handleDelete = () => {
        if (currentProduct) {
            destroy(
                route("warehouse.deleteProduct", {
                    warehouse: currentWarehouse.slug,
                    product: currentProduct.slug,
                }),
                {
                    onSuccess: () => {
                        toast({
                            description: "Product deleted successfully",
                            className: "bg-amber-800 text-white",
                        });
                        closeDeleteDialog();
                    },
                    onError: (errors) => {
                        console.log("Errors:", errors);
                    },
                }
            );
        }
    };
    const filteredProducts = products.filter((product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleBack = () => {
        router.get(route("warehouses.index"));
    };

    return (
        <>
            <Head title="Gudang" />
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div className="ml-auto flex items-center gap-2">
                    <Button
                        onClick={openAddDialog}
                        className="h-10 gap-1 bg-amber-700 hover:bg-amber-800 text-white text-lg roundedn-lg font-semibold"
                    >
                        <PlusCircle className="h-5 w-5" /> TAMBAH
                    </Button>
                </div>
                <Card x-chunk="dashboard-06-chunk-0" className="shadow-2xl">
                    <CardHeader>
                        <CardTitle>{warehouse.name}</CardTitle>
                        <CardDescription>
                            Daftar semua produk {warehouse.name}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex justify-between">
                            <div className="w-1/4 mb-4">
                                <Input
                                    type="text"
                                    value={searchTerm}
                                    onChange={handleSearchChange}
                                    placeholder="Search..."
                                    className="px-3 py-1 w-full border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div className="flex justify-between gap-2">
                                <a
                                    href={route("warehouse.exportProduct", {
                                        warehouse,
                                        search: searchTerm,
                                    })}
                                >
                                    <Button className="gap-1 bg-cyan-700 hover:bg-cyan-800 text-white font-bold rounded-lg">
                                        <FolderUp className="h-5 w-5" /> EXPORT
                                    </Button>
                                </a>
                            </div>
                        </div>
                        <Table>
                            <TableHeader className="bg-red-50">
                                <TableRow>
                                    <TableHead>#</TableHead>
                                    <TableHead>Nama</TableHead>
                                    <TableHead>Gambar</TableHead>
                                    <TableHead>Kategori</TableHead>
                                    <TableHead>Satuan</TableHead>
                                    <TableHead>Stok Tersedia</TableHead>
                                    <TableHead>Stok Masuk</TableHead>
                                    <TableHead>Stok Keluar</TableHead>
                                    <TableHead>Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredProducts.length ? (
                                    filteredProducts.map((product, index) => (
                                        <TableRow key={index}>
                                            <TableCell>{index + 1}</TableCell>
                                            <TableCell>
                                                {product.name}
                                            </TableCell>
                                            <TableCell>
                                                {product.image &&
                                                product.image !==
                                                    "/storage/" ? (
                                                    <img
                                                        src={product.image}
                                                        alt={`${product.name} Image`}
                                                        className="h-10 w-10 rounded-md"
                                                    />
                                                ) : (
                                                    <img
                                                        src="/assets/default.png"
                                                        alt="Default Image"
                                                        className="h-10 w-10 rounded-md"
                                                    />
                                                )}
                                            </TableCell>

                                            <TableCell>
                                                {product.category?.name}
                                            </TableCell>
                                            <TableCell>
                                                {product.unit?.abbreviation}
                                            </TableCell>
                                            <TableCell>
                                                {product.total_quantity ===
                                                0 ? (
                                                    <Badge className="bg-red-500 hover:bg-red-600">
                                                        Habis
                                                    </Badge>
                                                ) : (
                                                    product.total_quantity
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {product.quantity_stock_in}
                                            </TableCell>
                                            <TableCell>
                                                {product.quantity_stock_out}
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
                                                                    product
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
                                                                    product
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
                                            Product Not Found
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
                    <Button
                        onClick={handleBack}
                        variant="outline"
                        className="m-4"
                    >
                        Back
                    </Button>
                </Card>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                    <Button style={{ display: "none" }}>Open Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Produk</DialogTitle>
                        <DialogDescription>
                            Tambah data produk
                        </DialogDescription>
                    </DialogHeader>
                    <Card x-chunk="dashboard-06-chunk-0" className="shadow-md">
                        <CardContent>
                            <form onSubmit={storeHandler}>
                                <div className="mb-2">
                                    <input
                                        id="image"
                                        name="image"
                                        className="mt-1"
                                        type="file"
                                        onChange={(e) =>
                                            setData("image", e.target.files[0])
                                        }
                                    />
                                </div>
                                {/* <div className="mb-2">
                                    <Label>Warehouse</Label>
                                    <Select
                                        name="warehouse_id"
                                        value={data.warehouse_id}
                                        onValueChange={(value) =>
                                            setData("warehouse_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a Warehouse" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Warehouse
                                                </SelectLabel>
                                                {warehouses.map((warehouse) => (
                                                    <SelectItem
                                                        key={warehouse.id}
                                                        value={warehouse.id.toString()}
                                                    >
                                                        {warehouse.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.warehouse_id && (
                                        <div className="text-red-600">
                                            {errors.warehouse_id}
                                        </div>
                                    )}
                                </div> */}
                                <div className="mb-2">
                                    <Label>Nama Produk</Label>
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
                                    <Label>Kategori</Label>
                                    <Select
                                        name="category_id"
                                        value={data.category_id}
                                        onValueChange={(value) =>
                                            setData("category_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Pilih Kategori" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Kategori
                                                </SelectLabel>
                                                {categories.map((category) => (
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
                                    {errors.category_id && (
                                        <div className="text-red-600">
                                            {errors.category_id}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Satuan</Label>
                                    <Select
                                        name="unit_id"
                                        value={data.unit_id}
                                        onValueChange={(value) =>
                                            setData("unit_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Pilih Satuan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Satuan
                                                </SelectLabel>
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
                                    {errors.unit_id && (
                                        <div className="text-red-600">
                                            {errors.unit_id}
                                        </div>
                                    )}
                                </div>

                                <div className="mb-2">
                                    <Label>Stok Awal</Label>
                                    <Input
                                        type="number"
                                        name="total_quantity"
                                        value={data.total_quantity}
                                        autoComplete="total_quantity"
                                        onChange={onChange}
                                    />
                                    {errors.total_quantity && (
                                        <div className="text-red-600">
                                            {errors.total_quantity}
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
                        <DialogTitle>Edit Produk</DialogTitle>
                        <DialogDescription>
                            Perbarui rincian Produk.
                        </DialogDescription>
                    </DialogHeader>
                    <Card x-chunk="dashboard-06-chunk-0" className="shadow-md">
                        <CardContent>
                            <form
                                onSubmit={handleUpdate}
                                encType="multipart/form-data"
                            >
                                <div className="mb-2">
                                    <input
                                        id="image"
                                        name="image"
                                        className="mt-1"
                                        type="file"
                                        onChange={(e) =>
                                            setData("image", e.target.files[0])
                                        }
                                    />
                                </div>
                                {/* <div className="mb-2">
                                    <Label>Warehouse</Label>
                                    <Select
                                        name="warehouse_id"
                                        value={data.warehouse_id}
                                        onValueChange={(value) =>
                                            setData("warehouse_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a Warehouse" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Warehouse
                                                </SelectLabel>
                                                {warehouses.map((warehouse) => (
                                                    <SelectItem
                                                        key={warehouse.id}
                                                        value={warehouse.id.toString()}
                                                    >
                                                        {warehouse.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.warehouse_id && (
                                        <div className="text-red-600">
                                            {errors.warehouse_id}
                                        </div>
                                    )}
                                </div> */}
                                <div className="mb-2">
                                    <Label>Nama Produk</Label>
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
                                    <Label>Kategori</Label>
                                    <Select
                                        name="category_id"
                                        value={data.category_id}
                                        onValueChange={(value) =>
                                            setData("category_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Pilih Kategori" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Kategori
                                                </SelectLabel>
                                                {categories.map((category) => (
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
                                    {errors.category_id && (
                                        <div className="text-red-600">
                                            {errors.category_id}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Satuan</Label>
                                    <Select
                                        name="unit_id"
                                        value={data.unit_id}
                                        onValueChange={(value) =>
                                            setData("unit_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Pilih Satuan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Satuan
                                                </SelectLabel>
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
                                    {errors.unit_id && (
                                        <div className="text-red-600">
                                            {errors.unit_id}
                                        </div>
                                    )}
                                </div>

                                <div className="mb-2">
                                    <Label>Stok Awal</Label>
                                    <Input
                                        type="number"
                                        name="total_quantity"
                                        value={data.total_quantity}
                                        onChange={onChange}
                                    />
                                    {errors.total_quantity && (
                                        <div className="text-red-600">
                                            {errors.total_quantity}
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
Product.layout = (page) => <AdminLayout children={page} />;
