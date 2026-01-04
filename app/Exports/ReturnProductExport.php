<?php

namespace App\Exports;

use Carbon\Carbon;
use App\Models\ReturnProduct;
use App\Models\Product;
use App\Models\Client;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\FromCollection;

class ReturnProductExport implements FromCollection, WithHeadings, WithMapping
{
    protected $startDate;
    protected $endDate;
    protected $search;
    protected $unit;
    protected $rowNumber = 0;

    public function __construct($startDate = null, $endDate = null, $search = null,  $unit = null)
    {
        $this->startDate = $startDate ? Carbon::parse($startDate)->startOfDay() : null;
        $this->endDate = $endDate ? Carbon::parse($endDate)->endOfDay() : null;
        $this->search = $search;
        $this->unit = $unit;
    }

    /**
     * @return \Illuminate\Support\Collection
     */
    public function collection()
    {
        $query = ReturnProduct::with(['product', 'product.unit', 'client'])
            ->select('return_products.id', 'return_products.product_id', 'return_products.client_id', 'return_products.quantity', 'return_products.reason', 'return_products.return_date', 'return_products.description');

        // Apply the date filters
        if ($this->startDate) {
            $query->whereDate('return_products.return_date', '>=', $this->startDate);
        }
        if ($this->endDate) {
            $query->whereDate('return_products.return_date', '<=', $this->endDate);
        }

        // Apply the search filter
        if ($this->search) {
            $query->where(function ($q) {
                $q->whereHas('product', function ($productQuery) {
                    $productQuery->where('name', 'like', '%' . $this->search . '%');
                })
                ->orWhereHas('client', function ($clientQuery) {
                    $clientQuery->where('name', 'like', '%' . $this->search . '%');
                });
            });
        }

        // Apply the unit filter if the unit parameter is set
        if ($this->unit) {
            $query->whereHas('product', function ($productQuery) {
                $productQuery->where('unit_id', $this->unit); // Filter by unit_id
            });
        }

        // Return the filtered collection
        return $query->get();
    }

    public function headings(): array
    {
        return [
            'No',
            'Product Name',
            'Unit / Satuan',
            'Customer Name',
            'Quantity',
            'Reason',
            'Return Date',
            'Description',
        ];
    }

    public function map($returnProduct): array
    {
        $this->rowNumber++;
        return [
            $this->rowNumber,
            $returnProduct->product->name ?? '-',
            $returnProduct->product->unit->name ?? '-',
            $returnProduct->client->name ?? '-',
            $returnProduct->quantity ?? '-',
            $returnProduct->reason,
            Carbon::parse($returnProduct->return_date)->format('d M Y'),
            $returnProduct->description,
        ];
    }
}
