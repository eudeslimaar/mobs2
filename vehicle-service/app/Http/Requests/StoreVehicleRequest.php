<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreVehicleRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'plate'        => ['required','string','max:10','unique:vehicles,plate'],
            'model'        => ['required','string','max:100'],
            'manufacturer' => ['required','string','max:100'],
            'year'         => ['required','integer','between:1900,2100'],
        ];
    }
}
