import {
    Card,
    CardContent,
    CardTitle,
    CardHeader,
    CardFooter,
} from "@/Components/ui/card";
import { AdminLayout } from "@/Layouts/AdminLayout";
import { Head, Link } from "@inertiajs/react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    Pie,
    PieChart,
    Cell,
} from "recharts";
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from "@/Components/ui/chart";
import { TrendingUp } from "lucide-react";
export default function Dashboard({
    auth,
    totalProducts,
    totalStockIn,
    totalStockOut,
    totalWarehouse,
    totalRevenue,
    stockComparison,
    returnsLastMonth,
    ...props
}) {
    const { data: users, meta, links } = props.users;
    function formatRupiah(amount) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    }

    const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];
    function getTodayDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }
    const todayDate = getTodayDate();

    // const chartData = stockComparison.map((item) => ({
    //     month: monthNames[item.month - 1],
    //     stockIn: item.stock_in,
    //     stockOut: item.stock_out,
    // }));
    const chartData = Array.isArray(stockComparison)
        ? stockComparison.map((item) => ({
              month: monthNames[item.month - 1],
              stockIn: item.stock_in,
              stockOut: item.stock_out,
          }))
        : [];
    const chartConfig = {
        stockIn: {
            label: "Stok Masuk",
            color: "#2563eb",
        },
        stockOut: {
            label: "Stok Keluar",
            color: "#FF0000",
        },
    };
    const pieChartData = Array.isArray(returnsLastMonth)
        ? returnsLastMonth.map((item) => ({
              name: item.product_name,
              value: Number(item.total_returns),
          }))
        : [];
    // const pieChartData = returnsLastMonth.map((item) => ({
    //     name: item.product_name,
    //     value: Number(item.total_returns),
    // }));
    const COLORS = [
        "#0088FE",
        "#00C49F",
        "#FFBB28",
        "#FF8042",
        "#AF19FF",
        "#FF1919",
    ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-6 p-6 lg:p-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    <p className="text-black font-semibold">
                        Welcome back, {auth.user.name}!
                    </p>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <Card className="shadow-2xl rounded-2xl shadow-slate-400">
                        <CardHeader>
                            <CardTitle>Products</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Link
                                href={`/products`}
                                className="block bg-red-200 hover:bg-red-300 p-6 rounded-2xl shadow-md text-center"
                            >
                                <div className="text-xl font-semibold text-stone-700 mb-2">
                                    {totalProducts}{" "}
                                </div>
                                <div className="text-gray-600">
                                    Total Products
                                </div>
                            </Link>
                        </CardContent>
                    </Card>
                    <Card className="shadow-2xl rounded-2xl shadow-slate-400">
                        <CardHeader>
                            <CardTitle>Total Stock In</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Link
                                href={`/stock-ins`}
                                className="block bg-red-200 hover:bg-red-300 p-6 rounded-2xl shadow-md text-center"
                            >
                                <div className="text-xl font-semibold text-stone-700 mb-2">
                                    {totalStockIn}
                                </div>
                                <div className="text-gray-600">
                                    Total StockIn
                                </div>
                            </Link>
                        </CardContent>
                    </Card>
                    <Card className="shadow-2xl rounded-2xl shadow-slate-400">
                        <CardHeader>
                            <CardTitle>Total StockOut</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Link
                                href="/stock-outs"
                                className="block bg-cyan-200 hover:bg-cyan-300 p-6 rounded-2xl shadow-md text-center"
                            >
                                <div className="text-xl font-semibold text-gray-900 mb-2">
                                    {totalStockOut}
                                </div>
                                <div className="text-gray-900">
                                    Total Stock
                                </div>
                            </Link>
                        </CardContent>
                    </Card>
                    <Card className="shadow-2xl rounded-2xl shadow-slate-400">
                        <CardHeader>
                            <CardTitle>Total Warehouse</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Link
                                href="/warehouses"
                                className="block bg-cyan-200 hover:bg-cyan-300 p-6 rounded-2xl shadow-md text-center"
                            >
                                <div className="text-xl font-semibold text-gray-900 mb-2">
                                    {totalWarehouse}
                                </div>
                                <div className="text-gray-900">
                                    Total Warehouse
                                </div>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <Card className="shadow-2xl rounded-2xl shadow-slate-400">
                        <CardHeader>
                            <CardTitle>Stock Comparison</CardTitle>
                        </CardHeader>
                        <CardContent className="w-full">
                            <ChartContainer
                                config={chartConfig}
                                className="min-h-[200px] w-full"
                            >
                                <BarChart
                                    accessibilityLayer
                                    data={chartData}
                                    barSize={40}
                                >
                                    <CartesianGrid vertical={false} />
                                    <XAxis
                                        dataKey="month"
                                        tickLine={false}
                                        tickMargin={10}
                                        padding={{ left: 30, right: 30 }}
                                        axisLine={false}
                                        tickFormatter={(value) =>
                                            value.slice(0, 3)
                                        } // Month-year format
                                    />
                                    <ChartTooltip
                                        content={<ChartTooltipContent />}
                                    />
                                    <ChartLegend
                                        content={<ChartLegendContent />}
                                    />
                                    <Bar
                                        dataKey="stockIn"
                                        fill="var(--color-stockIn)"
                                        radius={4}
                                    />
                                    <Bar
                                        dataKey="stockOut"
                                        fill="var(--color-stockOut)"
                                        radius={4}
                                    />
                                </BarChart>
                            </ChartContainer>
                        </CardContent>
                        <CardFooter className="flex-col items-start gap-2 text-sm">
                            <div className="flex gap-2 font-medium leading-none">
                                Trending up this month{" "}
                                <TrendingUp className="h-4 w-4" />
                            </div>
                            <div className="leading-none text-muted-foreground">
                                Showing total stockIn and stockOut for the last
                                1 years
                            </div>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </>
    );
}
Dashboard.layout = (page) => <AdminLayout>{page}</AdminLayout>;
