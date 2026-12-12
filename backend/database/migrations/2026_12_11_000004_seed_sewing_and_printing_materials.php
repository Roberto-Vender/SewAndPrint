<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /** @var array<string, array<string, string>> */
    private array $catalog = [
        'Fabrics (Tela)' => [
            'Jersey Fabric' => 'meters', 'Cotton' => 'meters', 'Polyester' => 'meters',
            'Spandex / Lycra' => 'meters', 'Fleece' => 'meters', 'Denim' => 'meters',
            'Rib Knit' => 'meters', 'Canvas' => 'meters',
        ],
        'Sewing Supplies' => [
            'Sewing Thread' => 'spools', 'Machine Needles' => 'pcs', 'Elastic Bands' => 'meters',
            'Zippers' => 'pcs', 'Buttons' => 'pcs', 'Fabric Lining' => 'meters', 'Velcro' => 'meters',
            'Interfacing' => 'meters', 'Lace' => 'meters', 'Ribbons' => 'meters', 'Snaps' => 'pcs',
            'Fabric Labels' => 'pcs', 'Bias Tape' => 'meters', 'Overlock Thread' => 'spools',
        ],
        'Sewing Equipment' => [
            'Sewing Machine' => 'pcs', 'Overlock Machine' => 'pcs', 'Fabric Scissors' => 'pcs',
            'Measuring Tape' => 'pcs', "Tailor's Chalk" => 'pcs', 'Ruler' => 'pcs',
            'Cutting Mat' => 'pcs', 'Iron' => 'pcs',
        ],
        'Printing Materials' => [
            'Plastisol Ink' => 'bottles', 'Water-Based Ink' => 'bottles', 'Sublimation Ink' => 'bottles',
            'DTF Ink' => 'bottles', 'Heat Transfer Vinyl (HTV)' => 'rolls', 'Sublimation Paper' => 'sheets',
            'Transfer Film (DTF Film)' => 'rolls', 'Screen Printing Emulsion' => 'bottles',
            'Screen Printing Mesh' => 'meters', 'Screen Printing Squeegee' => 'pcs',
            'Heat Transfer Paper' => 'sheets',
        ],
        'Printing Equipment' => [
            'Sublimation Printer' => 'pcs', 'DTF Printer' => 'pcs', 'Heat Press Machine' => 'pcs',
            'Screen Printing Machine' => 'pcs', 'Vinyl Cutter' => 'pcs', 'Ink Mixing Tools' => 'sets',
        ],
        'Packaging Materials' => [
            'Plastic Packaging Bags' => 'pcs', 'Garment Bags' => 'pcs', 'Product Tags' => 'pcs',
            'Stickers' => 'pcs', 'Packing Tape' => 'rolls', 'Shipping Pouches' => 'pcs',
            'Carton Boxes' => 'pcs',
        ],
        'Other Accessories' => [
            'Jersey Number Prints' => 'pcs', 'Jersey Name Prints' => 'pcs', 'Team Logos' => 'pcs',
            'Embroidery Patches' => 'pcs', 'Drawstrings' => 'meters', 'Neck Labels' => 'pcs',
            'Size Labels' => 'pcs', 'Care Labels' => 'pcs',
        ],
    ];

    public function up(): void
    {
        $now = now();

        foreach ($this->catalog as $category => $materials) {
            foreach ($materials as $name => $unit) {
                $existing = DB::table('materials')->where('name', $name)->first();

                if ($existing) {
                    if ($existing->category === null) {
                        DB::table('materials')->where('id', $existing->id)->update([
                            'category' => $category,
                            'updated_at' => $now,
                        ]);
                    }

                    continue;
                }

                DB::table('materials')->insert([
                    'name' => $name,
                    'category' => $category,
                    'unit' => $unit,
                    'stock_quantity' => 0,
                    'minimum_stock' => 0,
                    'maximum_stock' => null,
                    'average_daily_usage' => 0,
                    'lead_time_days' => 0,
                    'safety_stock' => 0,
                    'supplier' => null,
                    'notes' => null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        $names = collect($this->catalog)->flatMap(fn (array $items) => array_keys($items));

        DB::table('materials')->whereIn('name', $names)->where('stock_quantity', 0)
            ->whereNotExists(function ($query): void {
                $query->select(DB::raw(1))->from('stock_movements')
                    ->whereColumn('stock_movements.material_id', 'materials.id');
            })
            ->whereNotExists(function ($query): void {
                $query->select(DB::raw(1))->from('material_order')
                    ->whereColumn('material_order.material_id', 'materials.id');
            })
            ->delete();
    }
};
