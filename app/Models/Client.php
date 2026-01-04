<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Client extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'slug',
        'phone_number',
        'address',
    ];
    public function getRouteKeyName()
    {
        return 'slug';
    }
    public function stockOut()
    {
        return $this->hasMany(StockOut::class);
    }
    public function stockReturns()
    {
        return $this->hasMany(ReturnProduct::class);
    }
}
