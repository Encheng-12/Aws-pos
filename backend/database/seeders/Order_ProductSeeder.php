<?php

namespace Database\Seeders;

use App\Models\Order_Product;
use App\Models\Product;
use Illuminate\Database\Seeder;

class Order_ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $orderProducts = [
            ['order_id' => 1, 'product_barcode' => '8901234567011', 'quantity' => 2, 'unit_price' => 2, 'discount' => 0, 'amount' => 4],
            ['order_id' => 2, 'product_barcode' => '8901234567035', 'quantity' => 3, 'unit_price' => 3, 'discount' => 0, 'amount' => 9],
            ['order_id' => 3, 'product_barcode' => '8901234567059', 'quantity' => 1, 'unit_price' => 4, 'discount' => 0, 'amount' => 4],
            ['order_id' => 4, 'product_barcode' => '8901234567097', 'quantity' => 2, 'unit_price' => 2, 'discount' => 0, 'amount' => 4],
            ['order_id' => 5, 'product_barcode' => '8901234567028', 'quantity' => 2, 'unit_price' => 3, 'discount' => 0, 'amount' => 6],
            ['order_id' => 6, 'product_barcode' => '8901234567103', 'quantity' => 3, 'unit_price' => 5, 'discount' => 0, 'amount' => 15],
            ['order_id' => 7, 'product_barcode' => '8901234567042', 'quantity' => 1, 'unit_price' => 2, 'discount' => 0, 'amount' => 2],
            ['order_id' => 8, 'product_barcode' => '8901234567035', 'quantity' => 1, 'unit_price' => 3, 'discount' => 0, 'amount' => 3],
            ['order_id' => 9, 'product_barcode' => '8901234567073', 'quantity' => 2, 'unit_price' => 2, 'discount' => 0, 'amount' => 4],
            ['order_id' => 10, 'product_barcode' => '8901234567011', 'quantity' => 1, 'unit_price' => 2, 'discount' => 0, 'amount' => 2],
        ];

        foreach ($orderProducts as $orderProduct) {
            $product = Product::where('barcode', $orderProduct['product_barcode'])->firstOrFail();
            unset($orderProduct['product_barcode']);

            Order_Product::updateOrCreate(
                ['order_id' => $orderProduct['order_id'], 'product_id' => $product->id],
                $orderProduct
            );
        }
    }
}
