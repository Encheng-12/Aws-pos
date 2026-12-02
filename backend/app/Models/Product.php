<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Product extends Model
{
    protected $fillable = ['id', 'cid', 'name', 'barcode', 'image', 'cost_price', 'selling_price', 'stock_quantity', 'status'];
    protected $appends = ['image_url'];

    public static function isRemoteImage(?string $image): bool
    {
        return $image !== null
            && filter_var($image, FILTER_VALIDATE_URL) !== false
            && in_array(parse_url($image, PHP_URL_SCHEME), ['http', 'https'], true);
    }

    public function getImageUrlAttribute(): ?string
    {
        if (self::isRemoteImage($this->image)) {
            return $this->image;
        }

        return $this->image ? Storage::disk('public')->url($this->image) : null;
    }

    public function categories():BelongsTo{
        return $this->belongsTo(Category::class,'cid','id');
    }
    public function stock_movements():HasMany{
        return $this->hasMany(Stockmovement::class);
    }
    public function order_products():HasMany{
        return $this->hasMany(Order_Product::class);
    }
}
