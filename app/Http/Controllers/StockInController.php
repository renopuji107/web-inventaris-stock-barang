<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use App\Models\Unit;
use App\Models\Product;
use App\Models\StockIn;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\StockInProductExport;
use App\Http\Resources\StockInResourceController;
use App\Models\Warehouse;
use Illuminate\Support\Facades\DB;



class StockInController extends Controller
{
    public function index(Request $request)
    {
        $searchTerm = $request->input('search');
        $unit = $request->input('unit');
        $warehouse = $request->input('warehouse');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        $products = Product::with('unit')->get();
        $units = Unit::get();
        $warehouses = Warehouse::get();
        $stocks = StockIn::query()
            ->select('stock_ins.id', 'stock_ins.product_id', 'stock_ins.warehouse_id', 'stock_ins.date', 'stock_ins.quantity', 'stock_ins.unit', 'stock_ins.purchase_price', 'stock_ins.expired_date', 'stock_ins.department', 'stock_ins.description', 'stock_ins.created_at')
            ->join('products', 'products.id', '=', 'stock_ins.product_id')
            // ->join('warehouses', 'warehouses.id', '=', 'stock_ins.warehouse_id')
            ->with('warehouse')
            ->when($searchTerm, function ($query, $searchTerm) {
                $query->where('products.name', 'like', '%' . $searchTerm . '%');
                    // ->orWhere('warehouse.name', 'like', '%' . $searchTerm . '%');
            })
            ->when($startDate, function ($query, $startDate) {
                $query->whereDate('stock_ins.date', '>=', $startDate);
            })
            ->when($endDate, function ($query, $endDate) {
                $query->whereDate('stock_ins.date', '<=', $endDate);
            })->when($unit, function ($query, $unit) { // Filter berdasarkan unit
                $query->where('products.unit_id', $unit);
            })->when($warehouse, function ($query, $warehouse) { // Filter berdasarkan unit
                $query->where('stock_ins.warehouse_id', $warehouse);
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

        // return response()->json(StockInResourceController::collection($stocks));
        return inertia('Product/StockIndex', [
            'stocks' => StockInResourceController::collection($stocks),
            'products' => $products,
            'units' => $units,
            'warehouses' => $warehouses,
        ]);
    }

    public function store(Request $request)
    {
        // Validasi data yang diterima untuk multiple produk
        $request->validate([
            'date' => 'required|date',
            // 'department' => 'nullable|string',
            'warehouse_id' => 'required|exists:warehouses,id',
            'stocks' => 'required|array',
            'stocks.*.product_id' => 'required|exists:products,id',
            'stocks.*.quantity' => 'required|integer|min:1',
            'stocks.*.unit' => 'nullable',
            'stocks.*.department' => 'nullable|string',
            'stocks.*.purchase_price' => 'nullable|numeric|min:0',
            // 'stocks.*.expired_date' => 'nullable|date',
            // 'stocks.*.name' => 'nullable|string',
            'stocks.*.description' => 'nullable|string',
        ]);

        try {
            // Loop untuk menyimpan setiap entry stock-in
            foreach ($request->stocks as $entry) {
                // Membuat entry stock-in untuk produk
                $stockIn = StockIn::create([
                    'date' => $request->date,
                    'warehouse_id' => $request->warehouse_id,
                    // 'department' => $request->department,
                    'department' => $entry['department'],
                    'product_id' => $entry['product_id'],
                    // 'date' => $entry['date'],
                    'quantity' => $entry['quantity'],
                    'unit' => $entry['unit'],
                    'purchase_price' => $entry['purchase_price'],
                    'description' => $entry['description'],
                ]);

                // Menambahkan jumlah produk ke total_quantity
                $product = Product::findOrFail($entry['product_id']);
                $product->increment('total_quantity', $entry['quantity']);
            };
            // Mengarahkan ke halaman daftar produk dengan pesan sukses
            return redirect()->route('stock-ins.index')->with('success', 'Stok berhasil ditambahkan!');
        } catch (\Exception $e) {
            // Menangani error dan mengembalikan pesan kesalahan
            return back()->withErrors(['message' => 'Gagal merekam stok.'])->withInput();
        }
    }


    public function update(Request $request, StockIn $stockIn)
    {
        // Start a database transaction
        DB::beginTransaction();

        try {
            // Validate input
            $request->validate([
                'stocks' => 'required|array',
                'stocks.*.product_id' => 'required|exists:products,id',
                'stocks.*.warehouse_id' => 'required|exists:warehouses,id',
                'stocks.*.quantity' => 'required|integer|min:1',
                'stocks.*.unit' => 'nullable',
                'stocks.*.date' => 'required|date',
                'stocks.*.purchase_price' => 'nullable|numeric|min:0',
                'stocks.*.department' => 'nullable|string',
                'stocks.*.description' => 'nullable|string',
            ]);

            // Ambil data lama untuk stok
            $oldProductId = $stockIn->product_id;
            $oldQuantity = $stockIn->quantity;

            // Loop untuk memperbarui setiap stok dalam array 'stocks'
            foreach ($request->stocks as $index => $stockData) {
                // Convert 'date' dan 'expired_date' ke format yang benar menggunakan Carbon
                $date = Carbon::parse($stockData['date'])->format('Y-m-d');

                // Perbarui data StockIn
                $stockIn->update([
                    'product_id' => $stockData['product_id'],
                    'warehouse_id' => $stockData['warehouse_id'],
                    'date' => $date,
                    'quantity' => $stockData['quantity'],
                    'unit' => $stockData['unit'],
                    'purchase_price' => $stockData['purchase_price'],
                    'department' => $stockData['department'],
                    'description' => $stockData['description'],
                ]);

                // Perbarui stok produk (jika perlu)
                if ($oldProductId != $stockData['product_id']) {
                    // Kurangi stok pada produk lama
                    $oldProduct = Product::findOrFail($oldProductId);
                    $oldProduct->decrement('total_quantity', $oldQuantity);

                    // Tambahkan stok pada produk baru
                    $newProduct = Product::findOrFail($stockData['product_id']);
                    $newProduct->increment('total_quantity', $stockData['quantity']);
                } else {
                    // Perbarui stok berdasarkan selisih quantity
                    $quantityDifference = $stockData['quantity'] - $oldQuantity;
                    $product = Product::findOrFail($stockData['product_id']);
                    $product->increment('total_quantity', $quantityDifference);
                }
            }

            // Commit the transaction
            DB::commit();

            return redirect()->route('stock-ins.index')->with('success', 'Data stok berhasil diperbarui!');
        } catch (\Exception $e) {
            // Rollback the transaction if any error occurs
            DB::rollBack();
            return back()->withErrors(['message' => 'Gagal memperbarui stok. Error: ' . $e->getMessage()])->withInput();
        }
    }


    public function destroy(StockIn $stockIn)
    {
        try {
            // Ambil informasi produk sebelum menghapus stock-in
            $productId = $stockIn->product_id;
            $quantity = $stockIn->quantity;

            // Hapus data StockIn
            $stockIn->delete();

            // Kurangi stok pada produk terkait setelah penghapusan
            $product = Product::findOrFail($productId);
            $product->decrement('total_quantity', $quantity);
            return redirect()->route('stock-ins.index')->with('success', 'Data stok berhasil dihapus!');
        } catch (\Exception $e) {
            // Menangani error dan mengembalikan pesan kesalahan
            return back()->withErrors(['message' => 'Gagal menghapus stok. Error: ' . $e->getMessage()]);
        }
    }
    public function export(Request $request)
    {
        $search = $request->input('search');
        $unit = $request->input('unit');
        $warehouse = $request->input('warehouse');
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');

        return Excel::download(new StockInProductExport($search, $unit, $warehouse, $startDate, $endDate), 'stockIn.xlsx');
    }
}
