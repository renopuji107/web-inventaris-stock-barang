<?php

namespace App\Http\Controllers;

use App\Http\Resources\unitResourceController;
use App\Models\Unit;
use Illuminate\Http\Request;

class UnitController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $units = Unit::query()
            ->select('id', 'name', 'abbreviation', 'created_at');
        if ($request->has('search')) {
            $search = $request->input('search');
            $units->where(function ($query) use ($search) {
                $query->where('name', 'like', '%' . $search . '%');
            });
        }
        $units = $units->latest()->paginate(10);
        return inertia('Unit/Index', [
            'units' => unitResourceController::collection($units),
        ]);
    }
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'abbreviation' => 'required|string',
        ]);

        Unit::create([
            'name' => $request->name,
            'abbreviation' => $request->abbreviation,
        ]);
        return to_route('units.index');
    }

    public function update(Request $request, Unit $unit)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'abbreviation' => 'required|string',
        ]);
        $unit->update([
            'name' => $request->name,
            'abbreviation' => $request->abbreviation,
        ]);
        return to_route('units.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Unit $unit)
    {
        $unit->delete();
        return to_route('units.index');
    }
}
