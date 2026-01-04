<?php

namespace App\Exports;

use App\Models\Client;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\FromCollection;

class ClientExport implements FromCollection, WithHeadings
{
    /**
     * @return \Illuminate\Support\Collection
     */
    public function collection()
    {
        return Client::select('name', 'phone_number', 'address')->get();
    }
    public function headings(): array
    {
        return [
            'Name',
            'Phone Number',
            'Address',
        ];
    }
}
