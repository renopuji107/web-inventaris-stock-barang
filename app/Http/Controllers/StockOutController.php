<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use App\Models\Unit;
use App\Models\Client;
use App\Models\Product;
use App\Models\StockIn;
use App\Models\StockOut;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\StockOutProductExport;
use App\Http\Resources\StockOutResourceController;
use App\Models\Warehouse;

class StockOutController extends Controller
{
    public function index(Request $request)
    {
        $searchTerm = $request->input('search');
        $unit = $request->input('unit');
        $warehouse = $request->input('warehouse');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        $units = Unit::get();
        $warehouses = Warehouse::get();
        $products = Product::with('unit')->get();
        $stocks = StockOut::query()
            ->select('stock_outs.id', 'stock_outs.product_id', 'stock_outs.warehouse_id', 'stock_outs.name', 'stock_outs.date', 'stock_outs.unit', 'stock_outs.quantity_out', 'stock_outs.price', 'stock_outs.total_price', 'stock_outs.created_at')
            ->join('products', 'products.id', '=', 'stock_outs.product_id')
            ->with('warehouse')
            ->when($searchTerm, function ($query, $searchTerm) {
                $query->where('products.name', 'like', '%' . $searchTerm . '%');
            })
            ->when($startDate, function ($query, $startDate) {
                $query->whereDate('stock_outs.date', '>=', $startDate);
            })
            ->when($endDate, function ($query, $endDate) {
                $query->whereDate('stock_outs.date', '<=', $endDate);
            })->when($unit, function ($query, $unit) { // Filter berdasarkan unit
                $query->where('products.unit_id', $unit);
            })->when($warehouse, function ($query, $warehouse) { // Filter berdasarkan unit
                $query->where('stock_outs.warehouse_id', $warehouse);
            })
            ->latest()
            ->paginate(20)
            ->appends([
                'search' => $searchTerm,
                'unit' => $unit,
                'warehouse' => $warehouse,
                'start_date' => $startDate,
                'end_date' => $endDate,
            ]);

        // return response()->json(StockOutResourceController::collection($stocks));
        return inertia('Product/StockOut', [
            'stocks' => StockOutResourceController::collection($stocks),
            'products' => $products,
            'units' => $units,
            'warehouses' => $warehouses,
        ]);
    }
    public function store(Request $request)
    {
        $request->validate([
            // 'client_id' => 'required|exists:clients,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'name' => 'required|string',
            'date' => 'required|date',
            'stocks' => 'required|array',
            'stocks.*.product_id' => 'required|exists:products,id',
            'stocks.*.quantity_out' => 'required|integer|min:1',
            'stocks.*.price' => 'nullable|numeric|min:0',
            'stocks.*.unit' => 'nullable|string|max:255',
            'stocks.*.total_price' => 'nullable|numeric|min:0',
        ]);

        DB::beginTransaction();

        try {
            foreach ($request->stocks as $stockData) {
                // Hitung total harga jika belum disediakan
                $totalPrice = $stockData['total_price'] ?? $stockData['quantity_out'] * $stockData['price'];

                // Buat entri stok keluar
                $stockOut = StockOut::create([
                    // 'product_id' => $stockData['product_id'],
                    'warehouse_id' => $request->warehouse_id,
                    'name' => $request->name,
                    'product_id' => $stockData['product_id'],
                    'date' => $request->date,
                    'quantity_out' => $stockData['quantity_out'],
                    'unit' => $stockData['unit'],
                    'price' => $stockData['price'],
                    'total_price' => $totalPrice,
                ]);

                // Cari produk terkait
                // $product = Product::findOrFail($stockData['product_id']);
                $product = Product::where('id', $stockData['product_id'])
                ->where('warehouse_id', $request->warehouse_id)
                ->firstOrFail();

                // Pastikan stok cukup
               
                if ($product->total_quantity < $stockData['quantity_out']) {
                    throw new \Exception("Stok tidak mencukupi untuk produk: {$product->name}");
                }

                // Kurangi stok produk
              
                $product->total_quantity -= $stockData['quantity_out'];
                $product->save();
            }

            DB::commit();

            return to_route('stock-outs.index')->with('success', 'Stock out created successfully.');
        } catch (\Exception $e) {
            DB::rollBack();

            return back()->withErrors(['error' => $e->getMessage()]);
        }
    }

    public function update(Request $request, StockOut $stockOut)
    {
        $validated = $request->validate([
            'stocks.*.name' => 'required|string',
            'stocks.*.warehouse_id' => 'required|exists:warehouses,id',
            'stocks' => 'required|array',
            'stocks.*.product_id' => 'required|exists:products,id',
            'stocks.*.quantity_out' => 'required|integer|min:1',
            'stocks.*.date' => 'required|date',
            'stocks.*.price' => 'nullable|numeric|min:0',
            'stocks.*.unit' => 'nullable|string|max:255',
            'stocks.*.total_price' => 'nullable|numeric|min:0',
        ]);

        try {
            DB::beginTransaction();

            // Ambil data lama
            $oldProductId = $stockOut->product_id;
            $oldQuantity = $stockOut->quantity_out;

            foreach ($validated['stocks'] as $stock) {
                $product = Product::findOrFail($stock['product_id']);
                $totalPrice = $stock['quantity_out'] * ($stock['price'] ?? 0);

                // Perbarui data StockOut
                $stockOut->update([
                    'product_id' => $stock['product_id'],
                    'warehouse_id' => $stock['warehouse_id'],
                    'name' => $stock['name'],
                    'quantity_out' => $stock['quantity_out'],
                    'date' => Carbon::parse($stock['date'])->format('Y-m-d'),
                    'unit' => $stock['unit'],
                    'price' => $stock['price'],
                    'total_price' => $totalPrice,
                ]);

                // Kelola stok berdasarkan perubahan
                if ($oldProductId != $stock['product_id']) {
                    // Tambahkan stok ke produk lama
                    Product::findOrFail($oldProductId)->increment('total_quantity', $oldQuantity);

                    // Kurangi stok dari produk baru
                    $product->decrement('total_quantity', $stock['quantity_out']);
                } else {
                    // Hitung selisih kuantitas untuk produk yang sama
                    $quantityDifference = $stock['quantity_out'] - $oldQuantity;
                    if ($quantityDifference != 0) {
                        $product->decrement('total_quantity', $quantityDifference);
                    }
                }
            }

            DB::commit();

            return redirect()->route('stock-outs.index')->with('success', 'Data stok berhasil diperbarui!');
        } catch (\Exception $e) {
            DB::rollBack();

            return back()->withErrors(['message' => 'Gagal memperbarui stok. Error: ' . $e->getMessage()])
                ->withInput();
        }
    }


    public function destroy(StockOut $stockOut)
    {
        $productId = $stockOut->product_id;
        $quantity = $stockOut->quantity_out;

        try {
            // Delete the stock out record
            $stockOut->delete();

            // Update stock based on the changes
            $product = Product::findOrFail($productId);
            $product->increment('total_quantity', $quantity);

            return redirect()->route('stock-outs.index')->with('success', 'Data stok berhasil dihapus!');
        } catch (\Exception $e) {
            return back()->withErrors(['message' => 'Gagal menghapus stok. Error: ' . $e->getMessage()])->withInput();
        }
    }
    public function export(Request $request)
    {
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');
        $search = $request->input('search');
        $unit = $request->input('unit');
        $warehouse = $request->input('warehouse');
        return Excel::download(new StockOutProductExport($startDate, $endDate, $search, $unit, $warehouse), 'stockOut.xlsx');
    }
}
