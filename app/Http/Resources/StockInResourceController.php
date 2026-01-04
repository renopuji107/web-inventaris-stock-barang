<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StockInResourceController extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'date' => Carbon::parse($this->date)->format('Y-m-d'),
            // 'date' => Carbon::parse($this->date)->format('d F Y'),
            'product' => $this->when($this->product, new ProductResourceController($this->product)),
            'warehouse' => $this->when($this->warehouse, new WarehouseResourceController($this->warehouse)),
            'quantity' => $this->quantity,
            'unit' => $this->unit,
            'expired_date' => Carbon::parse($this->expired_date)->format('Y-m-d'),
            // 'expired_date' => Carbon::parse($this->expired_date)->format('d F Y'),
            'purchase_price' => $this->purchase_price,
            'department' => $this->department,
            'description' => $this->description,
            'created_at' => Carbon::parse($this->created_at)->format('d F Y'),
        ];
    }
}
