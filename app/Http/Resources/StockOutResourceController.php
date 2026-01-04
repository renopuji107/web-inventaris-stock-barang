<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StockOutResourceController extends JsonResource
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
            'warehouse' => $this->when($this->warehouse, new WarehouseResourceController($this->warehouse)),
            'product' => $this->when($this->product, new ProductResourceController($this->product)),
            // 'client' => $this->when($this->client, new ClientResourceController($this->client)),
            'name' => $this->name,
            'quantity_out' => $this->quantity_out,
            'dateFormat' => Carbon::parse($this->date)->format('d F Y'),
            'date' => Carbon::parse($this->date)->format('Y-m-d'),
            'unit' => $this->unit,
            'price' => $this->price,
            'total_price' => $this->total_price,
            'created_at' => Carbon::parse($this->created_at)->format('d F Y'),
        ];
    }
}
