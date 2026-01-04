<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'slug',
        'image',
        'normal_price',
        'discount',
        'category_id',
        'unit_id',
        'warehouse_id',
        'selling_price',
        'total_quantity',
    ];

    public function getRouteKeyName()
    {
        return 'slug';
    }

    public function stockIn()
    {
        return $this->hasMany(StockIn::class, 'product_id');
    }
    public function stockOut()
    {
        return $this->hasMany(StockOut::class);
    }
    public function returnStock()
    {
        return $this->hasMany(ReturnProduct::class);
    }
    public function unit()
    {
        return $this->belongsTo(Unit::class);
    }
    public function category()
    {
        return $this->belongsTo(Category::class);
    }
    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }
}
