<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StockOut extends Model
{
    use HasFactory;
    protected $fillable = ['date', 'name', 'warehouse_id', 'product_id', 'date', 'unit', 'quantity_out', 'price', 'total_price'];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }
    // public function client()
    // {
    //     return $this->belongsTo(Client::class);
    // }
}
