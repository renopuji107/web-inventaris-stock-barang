<?php

use App\Http\Controllers\CategoryController;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\StockInController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\HomePageController;
use App\Http\Controllers\StockOutController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ReturnProductController;
use App\Http\Controllers\StockController;
use App\Http\Controllers\UnitController;
use App\Http\Controllers\WarehouseController;
use App\Http\Resources\StockResource;

Route::middleware(['auth', 'role:superadmin|admin'])->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');
    Route::resource('clients', ClientController::class);
    Route::get('/export-client', [ClientController::class, 'export'])->name('clients.export');
    Route::resource('units', UnitController::class);
    Route::resource('categories', CategoryController::class);
    Route::resource('warehouses', WarehouseController::class);
    Route::get('warehouse/{slug}/products', [WarehouseController::class, 'product'])->name('warehouse.product');
    Route::post('warehouse/{warehouse}/products', [WarehouseController::class, 'addProduct'])->name('warehouse.addProduct');
    Route::put('warehouse/{warehouse}/products/{product}', [WarehouseController::class, 'updateProduct'])->name('warehouse.updateProduct');
    Route::delete('/warehouse/{warehouse}/products/{product}', [WarehouseController::class, 'deleteProduct'])->name('warehouse.deleteProduct');
    Route::get('warehouse/{warehouse}/export-product', [WarehouseController::class, 'exportProduct'])->name('warehouse.exportProduct');
    Route::resource('products', ProductController::class);
    Route::resource('stocks', StockController::class);
    Route::resource('stock-outs', StockOutController::class);
    Route::get('/export-stock', [StockOutController::class, 'export'])->name('stock-outs.export');
    Route::resource('stock-ins', StockInController::class);
    Route::get('/export-stock-ins', [StockInController::class, 'export'])->name('stock-ins.export');
    Route::resource('returns', ReturnProductController::class);
    Route::get('/export-return', [ReturnProductController::class, 'export'])->name('returns.export');
    Route::post('/products/{product:slug}/stock-in', [ProductController::class, 'stockIn'])->name('products.stock-in');
    Route::get('/export-product', [ProductController::class, 'export'])->name('products.export');
    Route::resource('users', CustomerController::class);
});
Route::middleware('auth')->group(function () {
    Route::get('/', HomePageController::class)->name('home');
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__ . '/auth.php';
