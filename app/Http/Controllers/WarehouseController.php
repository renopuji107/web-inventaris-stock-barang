<?php

namespace App\Http\Controllers;

use App\Exports\WarehouseProductExport;
use App\Http\Resources\CategoryResourceController;
use App\Http\Resources\ProductResourceController;
use App\Http\Resources\unitResourceController;
use App\Http\Resources\WarehouseResourceController;
use App\Models\Category;
use App\Models\Product;
use App\Models\Unit;
use App\Models\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Maatwebsite\Excel\Facades\Excel;

class WarehouseController extends Controller
{
    public function index(Request $request)
    {
        $warehouses = Warehouse::query()
            ->select('id', 'name', 'slug', 'address', 'created_at');
        if ($request->has('search')) {
            $search = $request->input('search');
            $warehouses->where(function ($query) use ($search) {
                $query->where('name', 'like', '%' . $search . '%');
            });
        }
        $warehouses = $warehouses->latest()->paginate(10);
        return inertia('Warehouse/Index', [
            'warehouses' => WarehouseResourceController::collection($warehouses)
        ]);
    }
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        Warehouse::create([
            'name' => $request->name,
            'slug' => strtolower(str_replace(' ', '-', $request->name)) . '-' . substr(str_shuffle('abcde'), 0, 6),
            'address' => $request->address,
        ]);
        return to_route('warehouses.index');
    }
    public function update(Request $request, Warehouse $warehouse)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);
        $warehouse->update([
            'name' => $request->name,
            'slug' => strtolower(str_replace(' ', '-', $request->name)) . '-' . substr(str_shuffle('abcde'), 0, 6),
            'address' => $request->address,
        ]);
        return to_route('warehouses.index');
    }
    public function destroy(Warehouse $warehouse)
    {
        $warehouse->delete();
        return to_route('warehouses.index');
    }
    public function product(Request $request, $slug)
    {
        // $warehouse = Warehouse::where('slug', $slug)->with('products')->firstOrFail();
        $warehouse = Warehouse::where('slug', $slug)->with('products.category', 'products.unit', 'products.stockIn', 'products.stockOut')->firstOrFail();

        $warehouses = Warehouse::all();
        $categories = Category::all();
        $units = Unit::all();
        $searchTerm = $request->input('search', '');

        $products = Product::with(['category', 'unit', 'stockIn', 'stockOut'])
            ->where('warehouse_id', $warehouse->id)
            ->when($searchTerm, function ($query, $searchTerm) {
                $query->where('products.name', 'like', '%' . $searchTerm . '%');
            })
            ->latest()
            ->paginate(15);
        // ->get();
        // return response()->json($students);
        return inertia('Warehouse/Product', [
            'warehouse' =>  $warehouse,
            'products' => ProductResourceController::collection($products),
            'searchTerm' => $searchTerm,
            'warehouses' => WarehouseResourceController::collection($warehouses),
            'categories' => CategoryResourceController::collection($categories),
            'units' => unitResourceController::collection($units),
        ]);
    }
    public function addProduct(Request $request, Warehouse $warehouse)
    {
        $request->validate([
            'unit_id' => 'required|exists:units,id',
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:2048'],
            'normal_price' => 'nullable|integer',
            'selling_price' => 'nullable|integer',
            'total_quantity' => 'nullable|integer',
        ]);
        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('images', 'public');
        }
        $product = $warehouse->products()->create([
            'name' => $request->name,
            'category_id' => $request->category_id,
            // 'warehouse_id' => $request->warehouse_id,
            'slug' => strtolower(str_replace(' ', '-', $request->name)) . '-' . substr(str_shuffle('abcde'), 0, 6),
            'image' => $imagePath,
            'normal_price' => $request->normal_price,
            'discount' => $request->discount,
            'unit_id' => $request->unit_id,
            'selling_price' => $request->selling_price,
            'total_quantity' => $request->total_quantity,
        ]);


        return to_route('warehouse.product', $warehouse->slug)->with('success', 'Product added successfully');
    }
    public function updateProduct(Request $request, Warehouse $warehouse, $slug)
    {
        $request->validate([
            'unit_id' => 'required|exists:units,id',
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'normal_price' => 'nullable|integer',
            'selling_price' => 'nullable|integer',
            'total_quantity' => 'required|integer',
        ]);
        $product = Product::where('slug', $slug)->firstOrFail();
        $imagePath = $product->image;

        if ($request->hasFile('image')) {
            if ($product->image) {
                Storage::delete($product->image);
            }
            // Store the new image
            $imagePath = $request->file('image')->store('images', 'public');
        } else {
            $imagePath = $product->image;
        }

        $product->update([
            'name' => $request->name,
            'image' => $imagePath,
            'slug' => strtolower(str_replace(' ', '-', $request->name)) . '-' . substr(str_shuffle('abcde'), 0, 6),
            'unit_id' => $request->unit_id,
            'discount' => $request->discount ?? 0,
            'selling_price' => $request->selling_price,
            'total_quantity' => $request->total_quantity,
        ]);

        return to_route('warehouse.product', $warehouse->slug)->with('success', 'Product updated successfully');
    }
    public function deleteProduct(Warehouse $warehouse, Product $product)
    {
        $product->delete();
        return to_route('warehouse.product', $warehouse->slug)->with('success', 'Product deleted successfully');
    }
    public function exportProduct(Request $request, $warehouseId)
    {
        $search = $request->input('search');
        $warehouse = Warehouse::findOrFail($warehouseId);
        // dd($warehouse);

        return Excel::download(new WarehouseProductExport($search, $warehouse), 'WarehouseProduct.xlsx');
    }
}
