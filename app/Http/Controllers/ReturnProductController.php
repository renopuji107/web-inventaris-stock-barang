<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Product;
use Illuminate\Http\Request;
use App\Models\ReturnProduct;
use Illuminate\Support\Facades\Log;
use App\Exports\ReturnProductExport;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Resources\ReturnResource;
use App\Models\Unit;

class ReturnProductController extends Controller
{
    public function index(Request $request)
    {
        $searchTerm = $request->input('search');
        $unit = $request->input('unit');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        $units = Unit::get();
        $clients = Client::get();
        $products = Product::with('unit')->get();
        $returns = ReturnProduct::query()
            ->select('return_products.id', 'return_products.product_id', 'return_products.client_id', 'return_products.quantity', 'return_products.reason', 'return_products.return_date', 'return_products.description', 'return_products.created_at')
            ->join('products', 'products.id', '=', 'return_products.product_id')
            ->join('clients', 'clients.id', '=', 'return_products.client_id')
            ->when($searchTerm, function ($query, $searchTerm) {
                $query->where('products.name', 'like', '%' . $searchTerm . '%');
                $query->orwhere('clients.name', 'like', '%' . $searchTerm . '%');
            })
            ->when($startDate, function ($query, $startDate) {
                $query->whereDate('return_products.return_date', '>=', $startDate);
            })
            ->when($endDate, function ($query, $endDate) {
                $query->whereDate('return_products.return_date', '<=', $endDate);
            })->when($unit, function ($query, $unit) { // Filter berdasarkan unit
                $query->where('products.unit_id', $unit);
            })
            ->latest()
            ->paginate(20)
            ->appends([
                'search' => $searchTerm,
                'unit' => $unit,
                'start_date' => $startDate,
                'end_date' => $endDate,
            ]);
        // return response()->json(ReturnResource::collection($returns));
        return inertia('Product/Return', [
            'returnProducts' => ReturnResource::collection($returns),
            'products' => $products,
            'clients' => $clients,
            'units' => $units,
        ]);
    }
    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'client_id' => 'required|exists:clients,id',
            'quantity' => 'required|integer|min:1',
            'return_date' => 'required|date',
            'reason' => 'nullable',
            'description' => 'nullable',
        ]);
        ReturnProduct::create([
            'product_id' => $request->product_id,
            'client_id' => $request->client_id,
            'return_date' => $request->return_date,
            'quantity' => $request->quantity,
            'reason' => $request->reason,
            'description' => $request->description,
        ]);
        return to_route('returns.index');
    }

    public function update(Request $request, ReturnProduct $return)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'client_id' => 'required|exists:clients,id',
            'quantity' => 'required|integer|min:1',
            'return_date' => 'required|date',
            'reason' => 'nullable',
            'description' => 'nullable',
        ]);

        $return->update([
            'product_id' => $request->product_id,
            'client_id' => $request->client_id,
            'return_date' => $request->return_date,
            'quantity' => $request->quantity,
            'reason' => $request->reason,
            'description' => $request->description,
        ]);
        return to_route('returns.index')->with('success', 'Return product updated successfully.');
    }
    public function destroy(ReturnProduct $return)
    {
        $return->delete();
        return to_route('returns.index');
    }
    public function export(Request $request)
    {
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');
        $search = $request->input('search');
        $unit = $request->input('unit');
        return Excel::download(new ReturnProductExport($startDate, $endDate, $search, $unit), 'returnsProduct.xlsx');
    }
}
