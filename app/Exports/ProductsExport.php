<?php

namespace App\Exports;

use App\Models\Product;
use App\Models\Warehouse;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class ProductsExport implements FromCollection, WithHeadings, WithMapping, WithStyles
{
    protected $search;
    protected $category;
    protected $warehouse;
    protected $rowNumber = 0;

    public function __construct($search = null, $category = null, $warehouse = null)
    {
        // Store the parameters in class properties
        $this->search = $search;
        $this->category = $category;
        $this->warehouse = $warehouse;
    }

    public function collection()
    {
        // Building the query based on the filters
        $productsQuery = Product::with(['stockIn', 'stockOut', 'unit', 'category', 'warehouse'])
            ->select('id', 'name', 'slug', 'unit_id', 'warehouse_id', 'category_id', 'normal_price', 'discount', 'selling_price', 'total_quantity', 'created_at')
            ->orderBy('name', 'asc');

        // Apply filters if they are provided
        if (filled($this->search)) {
            $productsQuery->where('name', 'like', '%' . $this->search . '%');
        }

        if (filled($this->category)) {
            $productsQuery->where('category_id', $this->category);
        }

        if (filled($this->warehouse)) {
            $productsQuery->where('warehouse_id', $this->warehouse);
        }

        // Get the filtered products
        $products = $productsQuery->get();
        $data = collect();
        // Accumulate stockIn and stockOut data for each product
        foreach ($products as $product) {
            $data->push([
                'product_name' => $product->name,
                'category' => $product->category->name,
                'warehouse' => $product->warehouse->name,
                'unit' => $product->unit->abbreviation,
                'total_quantity' => $product->total_quantity,
                'stock_in' => $product->stockIn->sum('quantity'),
                'stock_out' => $product->stockOut->sum('quantity_out'),
            ]);
        }

        return $data;
    }

    public function map($item): array
    {
        $this->rowNumber++;
        return [
            $this->rowNumber,
            $item['product_name'], // Product Name
            $item['category'],      // Category
            $item['warehouse'],     // Warehouse
            $item['unit'],          // Unit
            $item['total_quantity'],      // Stock 
            $item['stock_in'],      // Stock In
            $item['stock_out'],     // Stock Out
        ];
    }

    public function headings(): array
    {
        $headerRow = [
            'No',
            'Nama Produk',
            'Kategori',
            'Gudang',
            'Satuan',
            'Stok Tersedia',
            'Stok Masuk',
            'Stok Keluar',
        ];
        if ($this->warehouse) {
            $warehouseName = Warehouse::find($this->warehouse)->name ?? 'Warehouse';
            return array_merge([['Stock - ' . $warehouseName]], [$headerRow]);
        }

        return $headerRow;
    }
    public function styles(Worksheet $sheet)
    {
        // Jika filter warehouse diterapkan, ubah style judul
        if ($this->warehouse) {
            // Menggabungkan sel A1 sampai H1 untuk judul
            $sheet->mergeCells('A1:H1');
            $sheet->getStyle('A1')->getAlignment()->setHorizontal('center');
            $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(14);

            $sheet->getStyle('A2:H2')->getFont()->setBold(true);
            $sheet->getStyle('A2:H2')->getAlignment()->setHorizontal('center');
            $sheet->getStyle('A2:H2')->getBorders()->getAllBorders()->setBorderStyle(Border::BORDER_THIN);
        }

        // Menambah padding dan pengaturan ukuran kolom untuk memastikan tampilan yang baik
        foreach (range('A', 'H') as $columnID) {
            $sheet->getColumnDimension($columnID)->setAutoSize(true);
        }
        $lastRow = $sheet->getHighestRow();
        $sheet->getStyle('A1:H' . $lastRow)
            ->getBorders()
            ->getAllBorders()
            ->setBorderStyle(Border::BORDER_THIN);
    }
}
