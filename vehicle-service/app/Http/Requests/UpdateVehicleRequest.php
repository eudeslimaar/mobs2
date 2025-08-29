<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Models\Vehicle;

class UpdateVehicleRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        /** @var \App\Models\Vehicle|int|string|null $routeParam */
        $routeParam = $this->route('vehicle');
        $id = $routeParam instanceof Vehicle ? $routeParam->id : $routeParam;

        return [
            'plate' => [
                'sometimes','string','max:10',
                Rule::unique('vehicles', 'plate')->ignore($id),
            ],
            'model'        => ['sometimes','string','max:100'],
            'manufacturer' => ['sometimes','string','max:100'],
            'year'         => ['sometimes','integer','between:1900,2100'],
        ];
    }
}
