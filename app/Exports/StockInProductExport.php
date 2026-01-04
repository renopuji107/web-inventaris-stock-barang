<?php

namespace App\Exports;

use Carbon\Carbon;
use App\Models\StockIn;
use App\Models\Warehouse;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class StockInProductExport implements FromCollection, WithHeadings, WithMapping, WithStyles
{
    protected $startDate;
    protected $endDate;
    protected $search;
    protected $unit;
    protected $warehouse;
    protected $rowNumber = 0;

    public function __construct($search = null, $unit = null, $warehouse = null, $startDate = null, $endDate = null,)
    {
        $this->search = $search;
        $this->warehouse = $warehouse;
        $this->unit = $unit;
        $this->startDate = $startDate ? Carbon::parse($startDate)->startOfDay() : null;
        $this->endDate = $endDate ? Carbon::parse($endDate)->endOfDay() : null;
    }

    /**
     * @return \Illuminate\Support\Collection
     */
    public function collection()
    {
        $query = StockIn::with(['product', 'product.unit', 'warehouse'])
            ->select('date', 'warehouse_id', 'product_id', 'quantity', 'unit', 'purchase_price', 'expired_date', 'department', 'description')
            ->orderBy('date', 'asc');

        // Filter berdasarkan tanggal
        if ($this->startDate) {
            $query->whereDate('date', '>=', $this->startDate);
        }
        if ($this->endDate) {
            $query->whereDate('date', '<=', $this->endDate);
        }

        // Filter berdasarkan search
        if ($this->search) {
            $query->where(function ($q) {
                $q->where('id', 'like', '%' . $this->search . '%')
                    ->orWhereHas('product', function ($userQuery) {
                        $userQuery->where('name', 'like', '%' . $this->search . '%');
                    })->orWhereHas('warehouse', function ($warehouseQuery) {
                        $warehouseQuery->where('name', 'like', '%' . $this->search . '%');
                    });
            });
        }

        // Filter berdasarkan unit 
        if ($this->unit) {
            $query->whereHas('product', function ($q) {
                $q->where('unit_id', $this->unit);
            });
        }

        if ($this->warehouse) {
            $query->whereHas('warehouse', function ($q) {
                $q->where('id', $this->warehouse);
            });
        }

        return $query->get();
    }

    public function headings(): array
    {
        $headerRow = [
            'No',
            'Tanggal',
            'Gudang',
            'Nama Produk',
            'Jumlah',
            'Satuan',
            'Department',
            'Keterangan'
        ];
        if ($this->startDate && $this->endDate) {
            $dateRangeHeader = ['Date Range: ' . $this->startDate->format('d M Y') . ' - ' . $this->endDate->format('d M Y')];
            if ($this->warehouse) {
                $warehouseName = Warehouse::find($this->warehouse)->name ?? 'Warehouse';
                return array_merge([['Stock In - ' . $warehouseName]], [$dateRangeHeader], [$headerRow]);
            }
            return array_merge([$dateRangeHeader], [$headerRow]);
        }
        if ($this->warehouse) {
            $warehouseName = Warehouse::find($this->warehouse)->name ?? 'Warehouse';
            return array_merge([['Stock In - ' . $warehouseName]], [$headerRow]);
        }

        return $headerRow;
    }

    public function map($stockIn): array
    {
        $this->rowNumber++;
        return [
            $this->rowNumber,
            Carbon::parse($stockIn->date)->format('d M Y'),
            $stockIn->warehouse->name ?? '',
            $stockIn->product->name ?? '',
            $stockIn->quantity ?? '',
            $stockIn->product->unit->abbreviation ?? '',
            $stockIn->department ?? '',
            $stockIn->description ?? '',
        ];
    }
    public function styles(Worksheet $sheet)
    {
        // Cek apakah filter warehouse diterapkan
        if ($this->warehouse && $this->startDate && $this->endDate) {
            // Menggabungkan sel A1 sampai H1 untuk judul warehouse
            $sheet->mergeCells('A1:H1');
            $sheet->getStyle('A1')->getAlignment()->setHorizontal('center');
            $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(14);

            // Menggabungkan sel A2 sampai H2 untuk Date Range
            $sheet->mergeCells('A2:H2');
            $sheet->getStyle('A2')->getAlignment()->setHorizontal('center');
            $sheet->getStyle('A2')->getFont()->setBold(true)->setSize(12);
        }
        // Cek jika hanya filter warehouse yang diterapkan
        elseif ($this->warehouse) {
            // Menggabungkan sel A1 sampai H1 untuk judul warehouse
            $sheet->mergeCells('A1:H1');
            $sheet->getStyle('A1')->getAlignment()->setHorizontal('center');
            $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(14);

            // Mengatur style untuk baris kedua A2:H2
            $sheet->getStyle('A2:H2')->getFont()->setBold(true);
            $sheet->getStyle('A2:H2')->getAlignment()->setHorizontal('center');
            $sheet->getStyle('A2:H2')->getBorders()->getAllBorders()->setBorderStyle(Border::BORDER_THIN);
        }
        // Cek jika hanya filter date range yang diterapkan
        elseif ($this->startDate && $this->endDate) {
            // Menggabungkan sel A1 sampai H1 untuk Date Range
            $sheet->mergeCells('A1:H1');
            $sheet->getStyle('A1')->getAlignment()->setHorizontal('center');
            $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(12);
        }

        // Menambah padding dan pengaturan ukuran kolom untuk memastikan tampilan yang baik
        foreach (range('A', 'H') as $columnID) {
            $sheet->getColumnDimension($columnID)->setAutoSize(true);
        }

        // Menambahkan border untuk seluruh data
        $lastRow = $sheet->getHighestRow();
        $sheet->getStyle('A1:H' . $lastRow)
            ->getBorders()
            ->getAllBorders()
            ->setBorderStyle(Border::BORDER_THIN);
    }
}
