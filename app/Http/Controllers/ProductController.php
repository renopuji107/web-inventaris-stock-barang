<?php

namespace App\Http\Controllers;

use App\Models\Unit;
use Inertia\Inertia;
use App\Models\Product;
use App\Models\StockIn;
use App\Models\StockOut;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Models\ReturnProduct;
use App\Exports\ProductsExport;
use App\Http\Resources\CategoryResourceController;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Resources\ReturnResource;
use Illuminate\Support\Facades\Storage;
use App\Http\Resources\unitResourceController;
use App\Http\Resources\ProductResourceController;
use App\Http\Resources\StockInResourceController;
use App\Http\Resources\StockOutResourceController;
use App\Http\Resources\WarehouseResourceController;
use App\Models\Category;
use App\Models\Warehouse;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->input('search');
        $category = $request->input('category');
        $warehouse = $request->input('warehouse');
        $categories = Category::all();
        $warehouses = Warehouse::all();
        $units = Unit::all();
        $products = Product::with(['stockIn', 'stockOut','warehouse'])
            ->select('id', 'name', 'slug', 'image', 'unit_id','warehouse_id','category_id','normal_price', 'discount', 'selling_price', 'total_quantity', 'created_at')
            ->when(filled($search), function ($query) use ($search) {
                $query->where('name', 'like', '%' . $search . '%');
            })
            ->when(filled($warehouse), function ($query) use ($warehouse) {
                $query->where('warehouse_id', $warehouse);
            })
            ->when(filled($category), function ($query) use ($category) {
                $query->where('category_id', $category);
            });
        // $products = $products->latest()->paginate(20)->appends($request->only(['search', 'unit']));
        $products = $products->latest()->paginate(15)->appends($request->only(['search','category','unit']));
        // $products = $products->latest()->paginate(10);
        $stockIns = StockIn::latest()->paginate(10);
        $stockOuts = StockOut::latest()->paginate(10);
        $returnProducts = ReturnProduct::latest()->paginate(10);
        // return response()->json(ProductResourceController::collection($products));
        return inertia('Product/Index', [
            'products' => ProductResourceController::collection($products),
            'stock_ins' => StockInResourceController::collection($stockIns),
            'stock_outs' => StockOutResourceController::collection($stockOuts),
            'returnProducts' => ReturnResource::collection($returnProducts),
            'categories' => CategoryResourceController::collection($categories),
            'warehouses' => WarehouseResourceController::collection($warehouses),
            'units' => unitResourceController::collection($units),
        ]);
    }


    public function store(Request $request)
    {
        $request->validate([
            'unit_id' => 'required|exists:units,id',
            'category_id' => 'required|exists:categories,id',
            'warehouse_id' => 'required|exists:warehouses,id',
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

        Product::create([
            'name' => $request->name,
            'category_id' => $request->category_id,
            'warehouse_id' => $request->warehouse_id,
            'slug' => strtolower(str_replace(' ', '-', $request->name)) . '-' . substr(str_shuffle('abcde'), 0, 6),
            'image' => $imagePath,
            'normal_price' => $request->normal_price,
            'discount' => $request->discount,
            'unit_id' => $request->unit_id,
            'selling_price' => $request->selling_price,
            'total_quantity' => $request->total_quantity,
        ]);
        return to_route('products.index');
    }

    public function update(Request $request, $slug)
    {
        $request->validate([
            'unit_id' => 'required|exists:units,id',
            'category_id' => 'required|exists:categories,id',
            'warehouse_id' => 'required|exists:warehouses,id',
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

        // Update the product details
        $product->name = $request->name;
        $product->image = $imagePath;
        $product->normal_price = $request->normal_price;
        $product->warehouse_id = $request->warehouse_id;
        $product->unit_id = $request->unit_id;
        $product->discount = $request->discount ?? 0;
        $product->selling_price = $request->selling_price;
        $product->total_quantity = $request->total_quantity;
        $product->slug = strtolower(str_replace(' ', '-', $request->name)) . '-' . substr(str_shuffle('abcde'), 0, 6);
        $product->save();
        return to_route('products.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Product $product)
    {
        $product->delete();
        return to_route('products.index');
    }

    public function export(Request $request)
    {
        $search = $request->input('search');
        $category = $request->input('category');
        $warehouse = $request->input('warehouse');

        return Excel::download(new ProductsExport($search, $category, $warehouse), 'products.xlsx');
    }

    public function stockInIndex(Product $product)
    {
        $products = Product::get();
        $stockIns = StockIn::where('product_id', $product->id)->latest()->paginate(15);
        // return response()->json(StockInResourceController::collection($stockIns));
        return inertia('Product/StockIndex', [
            'products' => ProductResourceController::collection($products),
            'stockIns' => StockInResourceController::collection($stockIns),
        ]);
    }
    public function stockIn(Request $request, Product $product)
    {
        // Validasi data yang diterima
        $validatedData = $request->validate([
            'date' => 'required|date',
            'quantity' => 'required|integer|min:1',
            'unit' => 'required',
            'expired_date' => 'nullable|date',
            'name' => 'required',
            'description' => 'nullable',
            'product_id' => 'required|exists:products,id',  // Memastikan product_id ada dan valid
        ]);
        // dd($validatedData);
        try {
            // Membuat entry stock-in untuk produk
            $stockIn = $product->stockIns()->create([
                'date' => $validatedData['date'],
                'quantity' => $validatedData['quantity'],
                'unit' => $validatedData['unit'],
                'expired_date' => $validatedData['expired_date'],
                'name' => $validatedData['name'],
                'description' => $validatedData['description'],
                'product_id' => $product->id,  // Menyimpan product_id dengan benar
            ]);

            // Menambahkan jumlah produk ke total_quantity
            $product->increment('total_quantity', $validatedData['quantity']);

            // Mengarahkan ke halaman daftar produk dengan pesan sukses
            return redirect()->route('products.index')->with('success', 'Stok berhasil ditambahkan!');
        } catch (\Exception $e) {
            // Menangani error dan mengembalikan pesan kesalahan
            return back()->withErrors(['message' => 'Gagal merekam stok.'])->withInput();
        }
    }
}
