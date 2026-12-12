<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreMaterialRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255', 'unique:materials,name'],
            'category' => ['required', 'string', 'in:Fabrics (Tela),Sewing Supplies,Sewing Equipment,Printing Materials,Printing Equipment,Packaging Materials,Other Accessories,Other'],
            'sku' => ['nullable', 'string', 'max:100', 'unique:materials,sku'],
            'unit' => ['required', 'string', 'max:40'],
            'stock_quantity' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'minimum_stock' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'maximum_stock' => ['nullable', 'numeric', 'min:0', 'gte:minimum_stock', 'max:99999999.99'],
            'average_daily_usage' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'lead_time_days' => ['required', 'integer', 'min:0', 'max:3650'],
            'safety_stock' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'supplier' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
