<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOrderRequest extends FormRequest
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
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_phone' => ['nullable', 'string', 'max:40'],
            'order_type' => ['required', Rule::in(['sew_and_print', 'print_only'])],
            'product_name' => ['required', 'string', 'max:255'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'jersey_specs' => ['nullable', 'array', 'max:100'],
            'jersey_specs.*.neck_style' => ['required', Rule::in(['V-neck', 'Turtle neck', 'Round neck', 'Other'])],
            'jersey_specs.*.sizes' => ['required', 'array'],
            'jersey_specs.*.sizes.*.quantity' => ['required', 'integer', 'min:0', 'max:100000'],
            'jersey_specs.*.sizes.*.numbers' => ['nullable', 'string', 'max:500'],
            'design_notes' => ['nullable', 'string', 'max:5000'],
            'material_requirements' => ['nullable', 'array', 'max:20'],
            'material_requirements.*.material_id' => ['required', 'integer', 'distinct', 'exists:materials,id'],
            'material_requirements.*.quantity_required' => ['required', 'numeric', 'gt:0', 'max:99999999.99'],
            'down_payment' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'total_price' => ['required', 'numeric', 'min:0', 'max:99999999.99', 'gte:down_payment'],
            'deposit_received_at' => [Rule::requiredIf(fn (): bool => (float) $this->input('down_payment', 0) > 0), 'nullable', 'date'],
            'promised_at' => ['required', 'date', 'after_or_equal:today'],
        ];
    }
}
