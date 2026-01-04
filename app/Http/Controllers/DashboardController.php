<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Product;
use App\Models\StockIn;
use App\Models\StockOut;
use App\Models\Transaction;
use App\Models\DailyProduct;
use Illuminate\Http\Request;
use App\Models\ReturnProduct;
use Illuminate\Support\Facades\DB;
use App\Http\Resources\UserResource;
use App\Models\Category;
use App\Models\Warehouse;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request)
    {
        if (Auth::check()) {
          if(!Auth::user()->getRoleNames()->intersect(['admin', 'superadmin'])->isNotEmpty()){
            return redirect()->route('home');
          }
            $users = User::query()
                ->select('id', 'name', 'email', 'password', 'role', 'created_at')
                ->latest()
                ->paginate(10);

            $stockComparison = DB::table('stock_ins')
                ->select(DB::raw('YEAR(date) as year'), DB::raw('MONTH(date) as month'), DB::raw('SUM(quantity) as stock_in'))
                ->groupBy(DB::raw('YEAR(date), MONTH(date)'))
                ->get()
                ->map(function ($stock) {
                    // Menghitung jumlah stock out per bulan yang sama
                    $stockOut = DB::table('stock_outs')
                        ->whereYear('date', $stock->year)
                        ->whereMonth('date', $stock->month)
                        ->sum('quantity_out');

                    return [
                        'year' => $stock->year,
                        'month' => $stock->month,
                        'stock_in' => $stock->stock_in,
                        'stock_out' => $stockOut,
                    ];
                });

            $returnsLastMonth = ReturnProduct::select('product_id',  DB::raw('SUM(quantity) as total_quantity'))
                ->where('created_at', '>=', now()->subDays(30)) // Filter data selama 30 hari terakhir
                ->groupBy('product_id')
                ->with('product:id,name')
                ->get()
                ->map(function ($return) {
                    return [
                        'product_name' => $return->product->name ?? 'Unknown',
                        'total_returns' => $return->total_quantity,
                    ];
                });
            $totalProductsToday = Product::count();
            $totalStockIn = StockIn::count();
            $totalStockOut = StockOut::count();
            $totalWarehouse = Warehouse::count();
            return inertia('Dashboard', [
                'users' => UserResource::collection($users),
                'totalProducts' => $totalProductsToday,
                'totalStockIn' => $totalStockIn,
                'totalStockOut' => $totalStockOut,
                'totalWarehouse' => $totalWarehouse,
                'stockComparison' => $stockComparison,
                'returnsLastMonth' => $returnsLastMonth,
            ]);
        } else {
            return redirect()->route('login');
        }
    }
}
