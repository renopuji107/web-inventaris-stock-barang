<?php

namespace App\Http\Controllers;

use App\Http\Resources\CategoryResourceController;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $categories = Category::query()
            ->select('id', 'name', 'slug', 'created_at');
        if ($request->has('search')) {
            $search = $request->input('search');
            $categories->where(function ($query) use ($search) {
                $query->where('name', 'like', '%' . $search . '%');
            });
        }
        $categories = $categories->latest()->paginate(10);
        return inertia('Category/Index', [
            'categories' => CategoryResourceController::collection($categories)
        ]);
    }
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        Category::create([
            'name' => $request->name,
            'slug' => strtolower(preg_replace('/[\/\s]+/', '-', $request->name)) . '-' . substr(str_shuffle('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 6),

        ]);
        return to_route('categories.index');
    }
    public function update(Request $request, Category $category)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);
        $category->update([
            'name' => $request->name,
            'slug' => strtolower(preg_replace('/[\/\s]+/', '-', $request->name)) . '-' . substr(str_shuffle('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 6),


        ]);
        return to_route('categories.index');
    }
    public function destroy(Category $warehouse)
    {
        $warehouse->delete();
        return to_route('categories.index');
    }
}
