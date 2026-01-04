<?php

namespace App\Exports;

use App\Models\Product;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class WarehouseProductExport implements FromCollection, WithHeadings, WithMapping, WithStyles
{
    protected $search;
    protected $warehouse;
    protected $rowNumber = 0;

    public function __construct($search = null, $warehouse = null)
    {
        // Store the parameters in class properties
        $this->search = $search;
        $this->warehouse = $warehouse;
    }

    public function collection()
{
    $productsQuery = Product::with(['stockIn', 'stockOut', 'unit', 'category'])
        ->select(
            'products.id', 
            'products.name', 
            'products.slug', 
            'products.unit_id', 
            'products.warehouse_id', 
            'products.category_id', 
            'products.normal_price', 
            'products.discount', 
            'products.selling_price', 
            'products.total_quantity', 
            'products.created_at'
        )
        ->join('categories', 'products.category_id', '=', 'categories.id') // Join categories table
        ->where('products.warehouse_id', $this->warehouse->id)
        ->orderBy('categories.name', 'asc'); // Order by category name in ascending order

    // Apply filters if they are provided
    if (filled($this->search)) {
        $productsQuery->where('products.name', 'like', '%' . $this->search . '%');
    }

    // Get the filtered products
    $products = $productsQuery->get();
    $data = collect();

    // Accumulate stockIn and stockOut data for each product
    foreach ($products as $product) {
        $data->push([
            'product_name' => $product->name,
            'category' => $product->category->name,
            'unit' => $product->unit->abbreviation,
            'total_quantity' => $product->total_quantity ?? 0,
            'stock_in' => $product->stockIn->sum('quantity') ?? 0,
            'stock_out' => $product->stockOut->sum('quantity_out') ?? 0,
        ]);
    }

    return $data;
}


    public function map($item): array
    {
        $this->rowNumber++;
        return [
            $this->rowNumber,
            $item['product_name'],
            $item['category'],
            $item['unit'],
            $item['total_quantity'],
            $item['stock_in'],
            $item['stock_out'],
        ];
    }

    public function headings(): array
    {
        // Title row with warehouse name
        $titleRow = [
            'Stock ' . $this->warehouse->name
        ];

        // Headers for the data columns
        $headerRow = [
            'No',
            'Nama Produk',
            'Kategori',
            'Satuan',
            'Stok Tersedia',
            'Stok Masuk',
            'Stok Keluar',
        ];

        return array_merge([$titleRow], [$headerRow]);
    }

    // Apply styles (center the title and make it bold)
    public function styles(Worksheet $sheet)
    {
        // Get the title row and merge across the columns (A1:G1)
        $sheet->mergeCells('A1:G1');  // Merge cells for the title
        $sheet->getStyle('A1')->getAlignment()->setHorizontal('center');  // Center the title
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(14);
        // Optionally, make the title bold and set a larger font size
        $sheet->getStyle('A2:G2')->getFont()->setBold(true);

        foreach (range('A', 'G') as $columnID) {
            $sheet->getColumnDimension($columnID)->setAutoSize(true);
        }
    }
}
