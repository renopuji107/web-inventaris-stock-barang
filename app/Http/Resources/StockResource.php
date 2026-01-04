<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StockResource extends JsonResource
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
            'product' => new ProductResourceController($this->whenLoaded('product')), // Menampilkan data produk
            'warehouse' => new WarehouseResourceController($this->whenLoaded('warehouse')), // Menampilkan data gudang
            'quantity' => $this->quantity,
            'stock_type' => $this->stock_type,
        ];
    }
}
