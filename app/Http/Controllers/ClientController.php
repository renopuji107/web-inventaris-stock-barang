<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\Request;
use App\Exports\ClientExport;
use Maatwebsite\Excel\Facades\Excel;
use App\Http\Resources\ClientResourceController;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        $clients = Client::query()
            ->select('id', 'name', 'slug', 'address', 'phone_number', 'created_at');
        if ($request->has('search')) {
            $search = $request->input('search');
            $clients->where(function ($query) use ($search) {
                $query->where('name', 'like', '%' . $search . '%');
            });
        }
        $clients = $clients->latest()->paginate(10);
        // return response()->json(ProductResourceController::collection($clients));
        return inertia('Client/Index', [
            'clients' => ClientResourceController::collection($clients),
        ]);
    }
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string',
            'phone_number' => 'required|string|regex:/^\+?[0-9]{7,15}$/',
        ]);

        Client::create([
            'name' => $request->name,
            'slug' => strtolower(str_replace(' ', '-', $request->name)),
            'address' => $request->address,
            'phone_number' => $request->phone_number,
        ]);
        return to_route('clients.index');
    }
    public function update(Request $request, $slug)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string',
            'phone_number' => 'required|string|regex:/^\+?[0-9]{7,15}$/',
        ]);
        $client = Client::where('slug', $slug)->firstOrFail();

        // Update the client details
        $client->name = $request->name;
        $client->slug = strtolower(str_replace(' ', '-', $request->name));
        $client->address = $request->address;
        $client->phone_number = $request->phone_number;
        $client->save();
        return to_route('clients.index');
    }
    public function destroy(Client $client)
    {
        $client->delete();
        return to_route('clients.index');
    }

    public function export()
    {
        return Excel::download(new ClientExport, 'customer.xlsx');
    }
}
