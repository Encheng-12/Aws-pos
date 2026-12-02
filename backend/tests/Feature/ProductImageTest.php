<?php

use App\Models\Category;
use App\Models\Product;
use Database\Seeders\ProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('a product image can be uploaded, replaced, and removed', function () {
    Storage::fake('public');
    $category = Category::create(['name' => 'Drinks']);
    $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC');

    $response = $this->postJson('/api/products', [
        'cid' => $category->id,
        'name' => 'Tea',
        'cost_price' => 1,
        'selling_price' => 2,
        'stock_quantity' => 1,
        'status' => 'active',
        'image' => UploadedFile::fake()->createWithContent('tea.png', $png),
    ]);

    $response->assertCreated();
    $product = Product::findOrFail($response->json('id'));
    $firstImage = $product->image;
    Storage::disk('public')->assertExists($firstImage);
    $response->assertJsonPath('image_url', Storage::disk('public')->url($firstImage));

    $this->post('/api/products/'.$product->id, [
        '_method' => 'PUT',
        'image' => UploadedFile::fake()->createWithContent('tea-updated.png', $png),
    ])->assertOk();

    $product->refresh();
    $secondImage = $product->image;
    expect($secondImage)->not->toBe($firstImage);
    Storage::disk('public')->assertMissing($firstImage);
    Storage::disk('public')->assertExists($secondImage);

    $this->postJson('/api/products/'.$product->id, [
        '_method' => 'PUT',
        'remove_image' => true,
    ])->assertOk();

    expect($product->fresh()->image)->toBeNull();
    Storage::disk('public')->assertMissing($secondImage);
});

test('remote product image URLs are returned directly', function () {
    $imageUrl = 'https://pub-3d5ba42c1b924a779353b2be199ea288.r2.dev/images/waterbottle.png';
    $product = new Product(['image' => $imageUrl]);

    expect($product->image_url)->toBe($imageUrl);
});

test('product seeder assigns remote image URLs without duplicating products', function () {
    $seeder = new ProductSeeder;
    $seeder->run();

    $product = Product::where('barcode', '8901234567011')->firstOrFail();
    expect($product->image_url)->toBe('https://pub-3d5ba42c1b924a779353b2be199ea288.r2.dev/images/waterbottle.png');

    $seeder->run();

    expect(Product::count())->toBe(12);
    expect(Category::count())->toBe(10);
});
