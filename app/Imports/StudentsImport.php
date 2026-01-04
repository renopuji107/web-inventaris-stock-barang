<?php

namespace App\Imports;

use App\Models\Grade;
use App\Models\Student;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class StudentsImport implements ToModel, WithHeadingRow
{
    /**
     * @param array $row
     *
     * @return \Illuminate\Database\Eloquent\Model|null
     */
    public function model(array $row)
    {
       $grade = Grade::where('name', $row['grade'])->first();
        return new Student([
            'name' => $row['name'],
            'slug' => strtolower(str_replace(' ', '-', $row['name'])),
            'nisn' => $row['nisn'],
            'grade_id' => $grade ? $grade->id : null,
            'total_point' => $row['total_point'],
            // 'qrcode_path' => $row['qrcode_path'] ?? null,
        ]);
    }
}
