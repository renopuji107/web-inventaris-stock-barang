<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StockIn extends Model
{
    use HasFactory;
    protected $fillable = ['date', 'product_id', 'warehouse_id', 'quantity', 'unit', 'purchase_price', 'expired_date', 'department', 'description'];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }
    public function isExpired()
    {
        return $this->expired_date && $this->expired_date < now();
    }
}
