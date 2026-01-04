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
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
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
import {
    MoreHorizontal,
    PlusCircle,
    PenBox,
    Trash2,
    FolderUp,
    ListRestart,
    Image,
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
import { Badge } from "@/Components/ui/badge";

export default function Index(props) {
    const { data: products, meta, links } = props.products;
    const { data: categories } = props.categories;
    const { data: warehouses } = props.warehouses;
    const { data: units } = props.units;
    const { data: stock_ins } = props.stock_ins;
    const { data: stock_outs } = props.stock_outs;
    // const { data: returnProducts } = props.returnProducts;
    const { toast } = useToast();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [category, setCategory] = useState("");
    const [warehouse, setWarehouse] = useState("");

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

    const calculateSellingPrice = (normal_price, discount) => {
        if (!normal_price || !discount) return "";
        const discountAmount = (normal_price * discount) / 100;
        return normal_price - discountAmount;
    };

    const openAddDialog = () => {
        setCurrentProduct(null);
        setData({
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
        setIsAddDialogOpen(true);
    };

    const closeAddDialog = () => {
        setIsAddDialogOpen(false);
        setCurrentProduct(null);
    };
    const openEditDialog = (products) => {
        setCurrentProduct(products);
        setData({
            name: products.name,
            slug: products.slug,
            image: products.image,
            category_id: products.category
                ? products.category.id.toString()
                : "",
            warehouse_id: products.warehouse
                ? products.warehouse.id.toString()
                : "",
            unit_id: products.unit ? products.unit.id.toString() : "",
            normal_price: products.normal_price,
            discount: products.discount,
            selling_price: products.selling_price,
            total_quantity: products.total_quantity,
            _method: "put",
        });
        setIsDialogOpen(true);
    };

    const closeDialog = () => {
        setIsDialogOpen(false);
        setCurrentProduct(null);
    };

    const openDeleteDialog = (products) => {
        setCurrentProduct(products);
        setIsDeleteDialogOpen(true);
    };

    const closeDeleteDialog = () => {
        setIsDeleteDialogOpen(false);
        setCurrentProduct(null);
    };
    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
        fetchFilteredData(e.target.value);
    };
    const fetchFilteredData = (search = "", category = "", warehouse = "") => {
        if (search.trim() || category || warehouse) {
            router.get(
                route("products.index"),
                { search, category, warehouse },
                {
                    preserveState: true,
                    replace: true,
                }
            );
        }
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        if (currentProduct) {
            post(route("products.update", currentProduct.slug), {
                onSuccess: () => {
                    toast({
                        description: "Product updated successfully",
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
        if (currentProduct) {
            destroy(route("products.destroy", currentProduct.slug), {
                onSuccess: () => {
                    toast({
                        description: "products deleted successfully",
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
        post(route("products.store"), {
            data: data,
            onSuccess: () => {
                toast({
                    description: "Product added successfully",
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
            ...(name === "normal_price" || name === "discount"
                ? {
                      selling_price: calculateSellingPrice(
                          name === "normal_price"
                              ? value
                              : prevData.normal_price,
                          name === "discount" ? value : prevData.discount
                      ),
                  }
                : {}),
        }));
    };

    function formatToIDR(amount) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0, // Menghilangkan desimal
            maximumFractionDigits: 0, // Menghilangkan desimal
        }).format(amount);
    }

    const handleReset = () => {
        setSearchTerm("");
        setCategory("");
        setWarehouse("");
        router.get(
            route("products.index"),
            {},
            {
                preserveState: false,
                replace: true,
            }
        );
    };

    const handleCategoryFilter = (value) => {
        setCategory(value);
        fetchFilteredData(searchTerm, value, warehouse);
    };
    const handleWarehouseFilter = (value) => {
        setWarehouse(value);
        fetchFilteredData(searchTerm, category, value);
    };
    return (
        <>
            <Head title="Product" />
            <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                <div className="ml-auto flex items-center gap-2">
                    <Button
                        onClick={openAddDialog}
                        className="h-10 gap-1 bg-amber-800 hover:bg-amber-900 text-white text-lg font-semibold rounded-lg shadow-lg shadow-amber-700"
                    >
                        <PlusCircle className="h-5 w-5" /> TAMBAH
                    </Button>
                </div>
                <Card x-chunk="dashboard-06-chunk-0" className="shadow-2xl">
                    <CardHeader>
                        <CardTitle>Stok Produk</CardTitle>
                        <CardDescription>Daftar semua Produk</CardDescription>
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
                            <div className="w-1/2 flex items-center gap-2">
                                <Select
                                    value={category}
                                    onValueChange={handleCategoryFilter}
                                >
                                    <SelectTrigger className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700">
                                        <SelectValue placeholder="Pilih Kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>Kategori</SelectLabel>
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
                                <Select
                                    value={warehouse}
                                    onValueChange={handleWarehouseFilter}
                                >
                                    <SelectTrigger className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700">
                                        <SelectValue placeholder="Pilih Gudang" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel>Gudang</SelectLabel>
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
                                <Button
                                    className="gap-1"
                                    variant="destructive"
                                    onClick={handleReset}
                                >
                                    <ListRestart className="h-5 w-5" />
                                </Button>
                            </div>
                            <a
                                href={route("products.export", {
                                    search: searchTerm,
                                    category: category,
                                    warehouse: warehouse,
                                })}
                            >
                                <Button className="gap-1 bg-orange-700 hover:bg-orange-800 text-white font-bold rounded-lg shadow-md">
                                    <FolderUp className="h-5 w-5" /> EXPORT
                                </Button>
                            </a>
                        </div>
                        <Table>
                            <TableHeader className="bg-red-50">
                                <TableRow>
                                    <TableHead>#</TableHead>
                                    <TableHead>Item</TableHead>
                                    <TableHead>Gambar</TableHead>
                                    <TableHead>Gudang</TableHead>
                                    <TableHead>Kategori</TableHead>
                                    <TableHead>Satuan</TableHead>
                                    <TableHead>Stok Tersedia</TableHead>
                                    <TableHead>Stok Masuk</TableHead>
                                    <TableHead>Stok Keluar</TableHead>
                                    <TableHead></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products.length ? (
                                    products.map((product, index) => (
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
                                                {product.warehouse?.name}
                                            </TableCell>
                                            <TableCell>
                                                {product.category?.name}
                                            </TableCell>
                                            <TableCell>
                                                {product.unit?.abbreviation}
                                            </TableCell>

                                            {/* <TableCell>
                                                {formatToIDR(
                                                    product.normal_price
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {product.discount}
                                            </TableCell>
                                            <TableCell>
                                                {formatToIDR(
                                                    product.selling_price
                                                )}
                                            </TableCell> */}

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
                                            Products Not Found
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
                <Card className="shadow-2xl">
                    <CardHeader>
                        <CardTitle>Stok Masuk</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table responsive>
                            <TableHeader className="bg-red-50">
                                <TableRow>
                                    <TableCell>Tanggal</TableCell>
                                    <TableCell>Gudang</TableCell>
                                    <TableCell>Produk</TableCell>
                                    <TableCell>Satuan</TableCell>
                                    <TableCell>Jumlah</TableCell>
                                    <TableCell>Department</TableCell>
                                    <TableCell>Keterangan</TableCell>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stock_ins.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{item.date}</TableCell>
                                        <TableCell>
                                            {item.warehouse.name}
                                        </TableCell>
                                        <TableCell>
                                            {item.product.name}
                                        </TableCell>
                                        <TableCell>
                                            {item.product.unit?.abbreviation}
                                        </TableCell>
                                        <TableCell>{item.quantity}</TableCell>
                                        <TableCell>{item.department}</TableCell>

                                        <TableCell>
                                            {item.description}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                    <CardFooter>
                        <Link
                            href="/stock-ins"
                            className="inline-block bg-slate-500 hover:bg-slate-600  text-white py-2 px-4 rounded-md transition duration-200"
                        >
                            Lihat Detail
                        </Link>
                    </CardFooter>
                </Card>
                <Card className="shadow-2xl">
                    <CardHeader>
                        <CardTitle>Stok keluar</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table responsive>
                            <TableHeader className="bg-red-50">
                                <TableRow>
                                    <TableCell>Tanggal</TableCell>
                                    <TableCell>Gudang</TableCell>
                                    <TableCell>Produk</TableCell>
                                    <TableCell>Satuan</TableCell>
                                    <TableCell>Nama</TableCell>
                                    <TableCell>Jumlah</TableCell>
                                    {/* <TableCell>Price</TableCell> */}
                                    {/* <TableCell>Total Price</TableCell> */}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stock_outs.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{item.dateFormat}</TableCell>
                                        <TableCell>
                                            {item.warehouse.name}
                                        </TableCell>
                                        <TableCell>
                                            {item.product.name}
                                        </TableCell>
                                        <TableCell>
                                            {item.product.unit?.abbreviation}
                                        </TableCell>
                                        <TableCell>{item.name}</TableCell>
                                        <TableCell>
                                            {item.quantity_out}
                                        </TableCell>
                                        {/* <TableCell>
                                            {formatToIDR(item.price)}
                                        </TableCell> */}
                                        {/* <TableCell>
                                            {formatToIDR(item.total_price)}
                                        </TableCell> */}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                    <CardFooter>
                        <Link
                            href="/stock-outs"
                            className="inline-block bg-slate-500 text-white py-2 px-4 rounded-md hover:bg-slate-600 transition duration-200"
                        >
                            Lihat Detail
                        </Link>
                    </CardFooter>
                </Card>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                    <Button style={{ display: "none" }}>Open Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Product</DialogTitle>
                        <DialogDescription>Tambah Produk</DialogDescription>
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
                                <div className="mb-2">
                                    <Label>Gudang</Label>
                                    <Select
                                        name="warehouse_id"
                                        value={data.warehouse_id}
                                        onValueChange={(value) =>
                                            setData("warehouse_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Pilih Gudang" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Gudang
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
                                </div>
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
                        <DialogTitle>Edit Product</DialogTitle>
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
                                <div className="mb-2">
                                    <Label>Gudang</Label>
                                    <Select
                                        name="warehouse_id"
                                        value={data.warehouse_id}
                                        onValueChange={(value) =>
                                            setData("warehouse_id", value)
                                        }
                                        defaultValue={data.value}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Pilih Gudang" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>
                                                    Gudang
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
                                </div>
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

                                {/* <div className="mb-2">
                                    <Label>Normal Price</Label>
                                    <Input
                                        type="number"
                                        name="normal_price"
                                        value={data.normal_price}
                                        onChange={onChange}
                                    />
                                    {errors.normal_price && (
                                        <div className="text-red-600">
                                            {errors.normal_price}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Discount</Label>
                                    <Input
                                        type="number"
                                        name="discount"
                                        value={data.discount}
                                        onChange={onChange}
                                    />
                                    {errors.discount && (
                                        <div className="text-red-600">
                                            {errors.discount}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-2">
                                    <Label>Selling Price</Label>
                                    <Input
                                        type="number"
                                        name="selling_price"
                                        value={data.selling_price}
                                        onChange={onChange}
                                    />
                                    {errors.selling_price && (
                                        <div className="text-red-600">
                                            {errors.selling_price}
                                        </div>
                                    )}
                                </div> */}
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
Index.layout = (page) => <AdminLayout children={page} />;
