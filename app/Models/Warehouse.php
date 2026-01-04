<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Warehouse extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'slug',
        'address'
    ];
    public function getRouteKeyName()
    {
        return 'slug';
    }
    public function stocks()
    {
        return $this->hasMany(Stock::class);
    }
    public function stockIns()
    {
        return $this->hasMany(StockIn::class);
    }
    public function stockOuts()
    {
        return $this->hasMany(StockOut::class);
    }
    public function products()
    {
        return $this->hasMany(Product::class);
    }
}
