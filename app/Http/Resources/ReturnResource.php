<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReturnResource extends JsonResource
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
            'product' => $this->when($this->product, new ProductResourceController($this->product)),
            'client' => $this->when($this->client, new ClientResourceController($this->client)),
            'quantity' => $this->quantity,
            'dateFormat' => Carbon::parse($this->return_date)->format('d F Y'),
            'return_date' => Carbon::parse($this->return_date)->format('Y-m-d'),
            'reason' => $this->reason ?? "-",
            'description' => $this->description ?? "-",
            'created_at' => Carbon::parse($this->created_at)->format('d F Y'),
        ];
    }
}
