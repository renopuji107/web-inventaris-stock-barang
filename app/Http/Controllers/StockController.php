<?php

namespace App\Http\Controllers;

use App\Http\Resources\CategoryResourceController;
use App\Http\Resources\ProductResourceController;
use App\Http\Resources\StockResource;
use App\Models\Category;
use App\Models\Product;
use App\Models\Stock;
use Illuminate\Http\Request;

class StockController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->input('search');
        $category = $request->input('category');
        $categories = Category::all();
        $products = Product::all();
        $stocks = Stock::with(['product', 'warehouse'])
            ->when(filled($search), function ($query) use ($search) {
                $query->whereHas('product', function ($query) use ($search) {
                    $query->where('name', 'like', '%' . $search . '%');
                });
            })
            ->when(filled($category), function ($query) use ($category) {
                $query->whereHas('product', function ($query) use ($category) {
                    $query->where('category_id', $category);
                });
            })
            ->latest()
            ->paginate(20)
            ->appends($request->only(['search', 'category']));
        // return response()->json(StockResource::collection($stocks));
        return inertia('Stock/Index', [
            'stocks' => StockResource::collection($stocks),
            'categories' => CategoryResourceController::collection($categories),
            'products' => ProductResourceController::collection($products),
        ]);
    }
    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'quantity' => 'required|integer|min:1',
            'stock_type' => 'required|in:in,out',
        ]);

        // Create a new stock record
        Stock::create([
            'product_id' => $request->product_id,
            'warehouse_id' => $request->warehouse_id,
            'quantity' => $request->quantity,
            'stock_type' => $request->stock_type,
        ]);
        return to_route('stocks.index');
    }
    public function update(Request $request, Stock $stock)
    {
        // Validate the request
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'quantity' => 'required|integer|min:1',
            'stock_type' => 'required|in:in,out',
        ]);

        // Update the stock record
        $stock->update([
            'product_id' => $request->product_id,
            'warehouse_id' => $request->warehouse_id,
            'quantity' => $request->quantity,
            'stock_type' => $request->stock_type,
        ]);

        return to_route('stocks.index');
    }
    public function destroy(Stock $stock)
    {
        // Delete the stock record
        $stock->delete();

        return to_route('stocks.index');
    }
}
