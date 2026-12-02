<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Product;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->input('search');

        $sort_By = $request->input('sort_by', 'barcode'); // Default column to sort by
        $sort_Direction = $request->input('sort_direction', 'desc'); // Default direction
        $perPage = $request->input('per_page',12); // Default items per page

        // Ensure direction is valid
        $sort_Direction = strtolower($sort_Direction) === 'asc' ? 'asc' : 'desc';

        $product = Product::with('categories')->when($search, function($query, $search) {
            return $query->where('name', 'LIKE', "%{$search}%");        
        })->orderBy($sort_By, $sort_Direction)->paginate($perPage);

    return $product;
}

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validate = $request->validate([
            'cid'=>'required|exists:categories,id',
            'name'=>'required|string|max:255',
            'barcode'=>'nullable|string|max:255',
            'image'=>'nullable|image|mimes:jpeg,png,webp|max:5120',
            'cost_price'=>'required|decimal:0,2|min:1',
            'selling_price'=>'required|decimal:0,2|min:1',
            'stock_quantity'=>'required|integer|min:1',
            'status'=>'nullable|string|max:255'
        ]);

        $image = $validate['image'] ?? null;
        unset($validate['image']);
        $imagePath = $image?->store('products', 'public');
        if ($image && $imagePath === false) {
            throw new \RuntimeException('Failed to store product image.');
        }
        $validate['image'] = $imagePath;

        try {
            $product = Product::create($validate);
        } catch (\Throwable $error) {
            if ($imagePath) {
                Storage::disk('public')->delete($imagePath);
            }
            throw $error;
        }
        return $product;


    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $product = Product::with('categories')->findOrFail($id);
        return $product;

    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validate = $request->validate([
            'cid'=>'sometimes|exists:categories,id',
            'category_id'=>'sometimes|exists:categories,id',
            'name'=>'sometimes|string|max:255',
            'barcode'=>'sometimes|string|max:255',
            'image'=>'sometimes|image|mimes:jpeg,png,webp|max:5120',
            'remove_image'=>'sometimes|boolean',
            'cost_price'=>'sometimes|decimal:0,2|min:1',
            'selling_price'=>'sometimes|decimal:0,2|min:1',
            'stock_quantity'=>'sometimes|integer|min:1',
            'status'=>'sometimes|string|max:255'
        ]);

        $product = Product::findOrFail($id);
        if (isset($validate['category_id']) && !isset($validate['cid'])) {
            $validate['cid'] = $validate['category_id'];
        }
        unset($validate['category_id']);

        $oldImage = $product->image;
        $newImage = null;
        if (isset($validate['image'])) {
            $newImage = $validate['image']->store('products', 'public');
            if ($newImage === false) {
                throw new \RuntimeException('Failed to store product image.');
            }
            $validate['image'] = $newImage;
        } elseif (($validate['remove_image'] ?? false) && $oldImage) {
            $validate['image'] = null;
        }
        unset($validate['remove_image']);

        try {
            $product->update($validate);
        } catch (\Throwable $error) {
            if ($newImage) {
                Storage::disk('public')->delete($newImage);
            }
            throw $error;
        }

        if ($oldImage && !Product::isRemoteImage($oldImage) && ($newImage || array_key_exists('image', $validate))) {
            Storage::disk('public')->delete($oldImage);
        }

        return $product;

    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $product = Product::findOrFail($id);
        $image = $product->image;
        $product->delete();
        if ($image && !Product::isRemoteImage($image)) {
            Storage::disk('public')->delete($image);
        }
        return "Data delete successfully!";

    }
}
