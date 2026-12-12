<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStockMovementRequest extends FormRequest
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
            'type' => ['required', Rule::in(['received', 'used'])],
            'quantity' => ['required', 'numeric', 'gt:0', 'max:99999999.99'],
            'order_id' => ['nullable', 'integer', 'exists:orders,id'],
            'note' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
