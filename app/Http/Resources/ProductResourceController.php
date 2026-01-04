<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResourceController extends JsonResource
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
            'name' => $this->name,
            'slug' => $this->slug,
            'image' => Storage::url($this->image),
            'normal_price' => $this->normal_price,
            'category' => $this->when($this->category, new CategoryResourceController($this->category)),
            'warehouse' => $this->when($this->warehouse, new WarehouseResourceController($this->warehouse)),
            'unit' => $this->when($this->unit, new unitResourceController($this->unit)),
            'discount' => $this->discount,
            'selling_price' => $this->selling_price,
            'total_quantity' => $this->total_quantity,
            'quantity_stock_in' => $this->stockIn->sum('quantity') ?? 0,
            'quantity_stock_out' => $this->stockOut->sum('quantity_out') ?? 0,
            'created_at' => $this->created_at->format('d F Y '),
        ];
    }
}
