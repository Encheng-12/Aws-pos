<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    private const IMAGE_BASE_URL = 'https://pub-3d5ba42c1b924a779353b2be199ea288.r2.dev/images';

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call(CategorySeeder::class);

        $categoryIds = Category::query()
            ->whereIn('name', [
                'Beverages',
                'Snacks & Confectionery',
                'Bakery & Pastries',
                'Dairy & Eggs',
                'Fresh Produce',
                'Frozen Foods',
                'Pantry Staples',
                'Personal Care',
                'Household Essentials',
                'Prepared Meals',
            ])
            ->pluck('id', 'name');

        $products = [
            ['category' => 'Beverages', 'name' => 'Bottled Water', 'image_file' => 'waterbottle.png', 'barcode' => '8901234567011', 'cost_price' => 1, 'selling_price' => 2, 'stock_quantity' => 97],
            ['category' => 'Beverages', 'name' => 'Orange Juice', 'image_file' => 'orangejuice.png', 'barcode' => '8901234567028', 'cost_price' => 2, 'selling_price' => 3, 'stock_quantity' => 78],
            ['category' => 'Snacks & Confectionery', 'name' => 'Potato Chips', 'image_file' => 'potatochip.png', 'barcode' => '8901234567035', 'cost_price' => 2, 'selling_price' => 3, 'stock_quantity' => 86],
            ['category' => 'Snacks & Confectionery', 'name' => 'Chocolate Bar', 'image_file' => 'chocolatbar.png', 'barcode' => '8901234567042', 'cost_price' => 1, 'selling_price' => 2, 'stock_quantity' => 99],
            ['category' => 'Bakery & Pastries', 'name' => 'Sandwich Bread', 'image_file' => 'bread.png', 'barcode' => '8901234567059', 'cost_price' => 2, 'selling_price' => 4, 'stock_quantity' => 59],
            ['category' => 'Dairy & Eggs', 'name' => 'Whole Milk', 'image_file' => 'milk.png', 'barcode' => '8901234567066', 'cost_price' => 2, 'selling_price' => 5, 'stock_quantity' => 70],
            ['category' => 'Fresh Produce', 'name' => 'Fresh Apples', 'image_file' => 'freshapple.png', 'barcode' => '8901234567073', 'cost_price' => 1, 'selling_price' => 2, 'stock_quantity' => 118],
            ['category' => 'Frozen Foods', 'name' => 'Frozen Pizza', 'image_file' => 'frozenpizza.png', 'barcode' => '8901234567080', 'cost_price' => 4, 'selling_price' => 7, 'stock_quantity' => 30],
            ['category' => 'Pantry Staples', 'name' => 'Pasta', 'image_file' => 'pasta.png', 'barcode' => '8901234567097', 'cost_price' => 1, 'selling_price' => 2, 'stock_quantity' => 38],
            ['category' => 'Personal Care', 'name' => 'Shampoo', 'image_file' => 'shampoo.png', 'barcode' => '8901234567103', 'cost_price' => 3, 'selling_price' => 5, 'stock_quantity' => 47],
            ['category' => 'Household Essentials', 'name' => 'Laundry Detergent', 'image_file' => 'landary.png', 'barcode' => '8901234567110', 'cost_price' => 5, 'selling_price' => 9, 'stock_quantity' => 40],
            ['category' => 'Prepared Meals', 'name' => 'Chicken Salad', 'image_file' => 'chickensalad.png', 'barcode' => '8901234567127', 'cost_price' => 4, 'selling_price' => 7, 'stock_quantity' => 30],
        ];

        foreach ($products as $product) {
            $categoryName = $product['category'];
            $imageFile = $product['image_file'];
            unset($product['category']);
            unset($product['image_file']);

            Product::updateOrCreate(
                ['barcode' => $product['barcode']],
                [
                    ...$product,
                    'image' => self::IMAGE_BASE_URL.'/'.$imageFile,
                    'cid' => $categoryIds->get($categoryName)
                        ?? Category::where('name', $categoryName)->firstOrFail()->id,
                    'status' => 'active',
                ]
            );
        }
    }
}
