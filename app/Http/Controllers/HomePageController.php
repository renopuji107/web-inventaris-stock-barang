<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Resources\UserResource;
use Illuminate\Support\Facades\Auth;

class HomePageController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke()
    {
        if (!Auth::check()) {
            return redirect()->route('login');
        }
        $currentUser = Auth::user();
        if ($currentUser->hasRole(['admin', 'superadmin'])) {
            return redirect()->route('dashboard');
        }
        $users = User::query()
            ->select('id', 'name', 'email', 'password', 'role', 'created_at')
            ->latest()
            ->paginate(10);
        // return response()->json(UserResource::collection($currentUser));
        return inertia('Dashboard', [
            'users' => UserResource::collection($users),
        ]);
    }
}
