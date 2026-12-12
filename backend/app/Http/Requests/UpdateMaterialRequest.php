<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMaterialRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:255', Rule::unique('materials', 'name')->ignore($this->route('material'))],
            'category' => ['sometimes', 'required', 'string', 'in:Fabrics (Tela),Sewing Supplies,Sewing Equipment,Printing Materials,Printing Equipment,Packaging Materials,Other Accessories,Other'],
            'sku' => ['sometimes', 'nullable', 'string', 'max:100', Rule::unique('materials', 'sku')->ignore($this->route('material'))],
            'unit' => ['sometimes', 'required', 'string', 'max:40'],
            'minimum_stock' => ['sometimes', 'required', 'numeric', 'min:0', 'max:99999999.99'],
            'maximum_stock' => ['sometimes', 'nullable', 'numeric', 'min:0', 'gte:minimum_stock', 'max:99999999.99'],
            'average_daily_usage' => ['sometimes', 'required', 'numeric', 'min:0', 'max:99999999.99'],
            'lead_time_days' => ['sometimes', 'required', 'integer', 'min:0', 'max:3650'],
            'safety_stock' => ['sometimes', 'required', 'numeric', 'min:0', 'max:99999999.99'],
            'supplier' => ['sometimes', 'nullable', 'string', 'max:255'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ];
    }
}
