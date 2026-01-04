<?php

namespace App\Imports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Illuminate\Support\Facades\Validator;


class StudentsGradeImport implements ToCollection, WithHeadingRow
{
    protected $grade;


    public function __construct($grade)
    {
        $this->grade = $grade;
    }
    /**
     * @param Collection $collection
     */
    public function collection(Collection $collection)
    {
        foreach ($collection as $row) {
            $validator = Validator::make($row->toArray(), [
                'name' => 'required|string|max:255',
                'nisn' => 'required|unique:students',
                'total_point' => 'required|integer',
            ]);

            if ($validator->fails()) {
                // Handle validation errors (log, skip, or collect errors)
                continue;
            }

            $this->grade->students()->create([
                'name' => $row['name'],
                'nisn' => $row['nisn'],
                'slug' => strtolower(str_replace(' ', '-', $row['name'])),
                'total_point' => $row['total_point'],
            ]);
        }
    }
}
