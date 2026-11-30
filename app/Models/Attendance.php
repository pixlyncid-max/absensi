<?php

namespace App\Models;

use Database\Factories\AttendanceFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    /** @use HasFactory<AttendanceFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'seminar_id',
        'email',
        'full_name',
        'address',
        'institution',
        'phone',
        'attended_at',
        'ip_address',
        'user_agent',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'attended_at' => 'datetime',
        ];
    }

    /**
     * Normalisasi email ke huruf kecil tanpa spasi agar aturan unik per seminar konsisten.
     *
     * @return Attribute<?string, ?string>
     */
    protected function email(): Attribute
    {
        return Attribute::make(
            set: static function (?string $value): ?string {
                if ($value === null) {
                    return null;
                }

                $trimmed = mb_strtolower(trim($value));

                return $trimmed === '' ? null : $trimmed;
            },
        );
    }

    /**
     * @return BelongsTo<Seminar, $this>
     */
    public function seminar(): BelongsTo
    {
        return $this->belongsTo(Seminar::class);
    }
}
